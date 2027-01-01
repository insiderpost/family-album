// No source credentials. All access to Drive goes through a dedicated read-only account.
const enc = new TextEncoder()
const tokenEndpoint = 'https://oauth2.googleapis.com/token'
const drive = 'https://www.googleapis.com/drive/v3/files'
const cookie = '__Host-moments'
const lifetime = 8 * 3600
const now = () => Math.floor(Date.now()/1000)
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const encode = value => b64(enc.encode(JSON.stringify(value)))
const unpack = s => Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0))
const idPattern = /^[a-zA-Z0-9_-]{10,150}$/
const headers = {
  'Cache-Control':'private, no-store', 'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow',
  'Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
}
function reply(body,status=200,extra={}) {
  return new Response(body,{status,headers:{...headers,...extra}})
}
const deny = () => reply('Нужен вход в альбом',401)
const redirect = location => reply(null,303,{Location:location})
const sessionCookie = (value,ttl) =>
  cookie+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+ttl

async function keyFor(env) {
  const material=enc.encode(JSON.stringify([env.SESSION_SECRET,env.ALBUM_PASSWORD]))
  return crypto.subtle.importKey('raw',material,{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
}
async function signature(env,value) {
  return b64(await crypto.subtle.sign('HMAC',await keyFor(env),enc.encode(value)))
}
async function check(env,value,mac) {
  if(!/^[a-zA-Z0-9_-]{43}$/.test(mac))return false
  return crypto.subtle.verify('HMAC',await keyFor(env),unpack(mac),enc.encode(value))
}
async function isMember(request,env) {
  const item=(request.headers.get('cookie')||'').split(/;\s*/).find(v=>v.startsWith(cookie+'='))
  if(!item)return false
  const [until,nonce,mac,extra]=item.slice(cookie.length+1).split('.')
  if(extra!==undefined||!/^\d{10}$/.test(until)||+until<=now()||!nonce||!mac)return false
  return check(env,'session:'+until+'.'+nonce,mac)
}
async function login(request,env) {
  const key=request.headers.get('cf-connecting-ip')||'local'
  if(!(await env.LOGIN.limit({key})).success||!(await env.TOTAL.limit({key:'album'})).success)
    return reply('Слишком много попыток. Попробуйте через минуту.',429,{'Retry-After':'60'})
  if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')||
     Number(request.headers.get('content-length')||0)>1024)return reply('Неверный запрос',400)
  const input=new URLSearchParams(await request.text()).get('password')
  if(!input||input.length>128||!await check(env,'login:'+input,await signature(env,'login:'+env.ALBUM_PASSWORD)))
    return redirect('/login.html?error=1')
  const body=(now()+lifetime)+'.'+crypto.randomUUID()
  return reply(null,303,{Location:'/','Set-Cookie':sessionCookie(body+'.'+await signature(env,'session:'+body),lifetime)})
}

let token=null, pending=null
async function authorize(env) {
  const sa=JSON.parse(env.DRIVE_READER)
  const raw=unpack(sa.private_key.replace(/-----[^-]+-----|\s/g,''))
  const key=await crypto.subtle.importKey('pkcs8',raw,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign'])
  const payload={iss:sa.client_email,scope:'https://www.googleapis.com/auth/drive.readonly',
    aud:tokenEndpoint,iat:now(),exp:now()+3500}
  const text=encode({alg:'RS256',typ:'JWT'})+'.'+encode(payload)
  const assertion=text+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc.encode(text)))
  const response=await fetch(tokenEndpoint,{method:'POST',body:new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})})
  if(!response.ok)throw Error('Drive authorization')
  const data=await response.json()
  if(!data.access_token)throw Error('Token unavailable')
  token={value:data.access_token,expires:now()+Number(data.expires_in)-90}
}
async function google(env,url) {
  if(!token||token.expires<=now()){
    pending ||= authorize(env).finally(()=>{pending=null})
    await pending
  }
  const result=await fetch(url,{headers:{Authorization:'Bearer '+token.value},redirect:'error'})
  if(result.status===401)token=null
  return result
}
async function catalog(env,url) {
  const query=new URLSearchParams({
    q:"'"+env.DRIVE_FOLDER_ID+"' in parents and trashed=false and mimeType contains 'image/'",
    pageSize:'36',orderBy:'createdTime desc',spaces:'drive',
    fields:'nextPageToken,files(id,version,createdTime,imageMediaMetadata(width,height),mimeType)'
  })
  const cursor=url.searchParams.get('next')
  if(cursor&&cursor.length>4096)return reply('Некорректная страница',400)
  if(cursor)query.set('pageToken',cursor)
  const response=await google(env,drive+'?'+query)
  if(!response.ok)throw Error('List failed')
  const data=await response.json()
  const items=await Promise.all(data.files.filter(f=>idPattern.test(f.id)&&f.mimeType!=='image/svg+xml').map(async f=>{
    const ver=f.version||'0'
    const key=f.id+'.'+ver
    const tag=await signature(env,'item:'+env.DRIVE_FOLDER_ID+':'+key)
    return {key:key+'.'+tag,day:f.createdTime.slice(0,10),w:f.imageMediaMetadata?.width||0,h:f.imageMediaMetadata?.height||0}
  }))
  return reply(JSON.stringify({items,next:data.nextPageToken||''}),200,{'Content-Type':'application/json'})
}
async function image(env,url,ctx,match) {
  const [,size,id,ver,mac]=match
  if(!await check(env,'item:'+env.DRIVE_FOLDER_ID+':'+id+'.'+ver,mac))return deny()
  // The cache key is internal. Unauthenticated requests never reach the cache.
  const storage=new Request(url.origin+'/internal-cache/'+size+'/'+id+'/'+ver+'/'+mac)
  const cached=size==='original'?null:await caches.default.match(storage)
  if(cached)return reply(cached.body,200,{'Content-Type':cached.headers.get('Content-Type')})
  const endpoint=drive+'/'+id
  const meta=await google(env,endpoint+'?fields=parents,trashed,mimeType,thumbnailLink,version,size,sha256Checksum')
  if(!meta.ok)return reply('Нет снимка',404)
  const data=await meta.json()
  if(data.trashed||!data.parents?.includes(env.DRIVE_FOLDER_ID)||String(data.version)!==ver||
      !data.mimeType.startsWith('image/')||data.mimeType==='image/svg+xml')return reply('Нет снимка',404)
  const media=()=>google(env,endpoint+'?alt=media')
  if(size==='original'){
    const raw=await media()
    if(!raw.ok)return reply('Файл недоступен',404)
    const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/avif':'avif' })[data.mimeType]||'bin'
    return reply(raw.body,200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="photo.'+ext+'"'})
  }
  async function preview(){
    if(!data.thumbnailLink)return null
    const thumb=new URL(data.thumbnailLink)
    if(thumb.protocol!=='https:'||!thumb.hostname.endsWith('.googleusercontent.com'))return null
    const r=await google(env,thumb)
    return r.ok&&/^image\/(jpeg|png|webp|avif)$/.test(r.headers.get('content-type')||'')?r:null
  }
  // Optional precomputed files live in a second private folder on the same Drive.
  async function prepared(){
    if(!idPattern.test(env.DRIVE_PREVIEWS_ID||'')||!/^[0-9a-f]{64}$/.test(data.sha256Checksum||''))return null
    const filename=data.sha256Checksum+'-'+size+'.webp'
    const search=new URLSearchParams({q:"'"+env.DRIVE_PREVIEWS_ID+"' in parents and trashed=false and mimeType='image/webp' and name='"+filename+"'",
      fields:'files(id)',pageSize:'1',spaces:'drive'})
    const match=await google(env,drive+'?'+search)
    if(!match.ok)return null
    const candidate=(await match.json()).files[0]?.id
    if(!idPattern.test(candidate||''))return null
    const r=await google(env,drive+'/'+candidate+'?alt=media')
    return r.ok&&r.headers.get('content-type')==='image/webp'?r:null
  }
  let result=await prepared().catch(()=>null)
  if(!result&&(size==='small'||Number(data.size)>20000000))result=await preview().catch(()=>null)
  if(!result&&Number(data.size)<=20000000){
    try{
      const r=await media()
      if(r.ok){
        const edge=size==='small'?480:1920
        result=(await env.IMAGES.input(r.body).transform({width:edge,height:edge,fit:'scale-down'})
          .output({format:'image/webp',quality:size==='small'?77:86})).response()
      }
    }catch{result=null}
  }
  if(!result?.ok)result=await preview().catch(()=>null)
  if(!result)return reply('Предпросмотр недоступен',422)
  const type=result.headers.get('content-type')
  const copy=new Response(result.body,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=300'}})
  ctx.waitUntil(caches.default.put(storage,copy.clone()).catch(()=>{}))
  return reply(copy.body,200,{'Content-Type':type})
}

export default {
 async fetch(request,env,ctx){
  try{
    const url=new URL(request.url), path=url.pathname
    if(!env.ALBUM_PASSWORD||!env.SESSION_SECRET||env.SESSION_SECRET.length<32||!env.LOGIN||!env.TOTAL)
      return reply('Вход ещё не настроен',503)
    if(request.method==='POST'){
      if(request.headers.get('Origin')!==url.origin)return reply('Доступ запрещён',403)
      if(path==='/login')return await login(request,env)
      if(path==='/logout')return reply(null,303,{Location:'/login.html','Set-Cookie':sessionCookie('',0),'Clear-Site-Data':'"cache"'})
    }
    if(request.method!=='GET')return reply('Недоступно',405)
    const open=['/login.html','/style.css','/login.js','/brand.svg']
    if(!open.includes(path)&&!await isMember(request,env))
      return path==='/'?redirect('/login.html'):deny()
    if(path.startsWith('/api/')){
      if(!env.DRIVE_READER||!idPattern.test(env.DRIVE_FOLDER_ID||''))return reply('Диск ещё не подключён',503)
      if(path==='/api/photos')return await catalog(env,url)
      const match=path.match(/^\/api\/(small|large|original)\/([a-zA-Z0-9_-]{10,150})\.(\d+)\.([a-zA-Z0-9_-]{43})$/)
      if(match)return await image(env,url,ctx,match)
    }
    if(![...open,'/','/album.js'].includes(path))return reply('Нет страницы',404)
    const result=await env.ASSETS.fetch(path==='/'?new Request(url.origin+'/index.html'):request)
    const out=new Response(result.body,result)
    for(const [k,v] of Object.entries(headers))out.headers.set(k,v)
    return out
  }catch{return reply('Не удалось открыть альбом. Попробуйте позже.',502)}
 }
}
