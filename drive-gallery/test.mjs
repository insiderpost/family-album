import worker from './worker.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const origin='https://album.example'
const env={ALBUM_PASSWORD:process.env.TEST_PASSWORD||crypto.randomUUID(),SESSION_SECRET:crypto.randomUUID(),
  ASSETS:{fetch:async req=>new Response(await readFile(new URL('./site'+new URL(req.url).pathname,import.meta.url)))},
  LOGIN:{limit:async()=>({success:true})},TOTAL:{limit:async()=>({success:true})}}
const ctx={waitUntil(p){return p}}
const call=(path,options={})=>worker.fetch(new Request(origin+path,options),env,ctx)
const login=(password,source=origin)=>call('/login',{method:'POST',headers:{origin:source},body:new URLSearchParams({password})})
assert.equal((await call('/')).headers.get('Location'),'/login.html')
assert.equal((await call('/api/photos')).status,401)
assert.equal((await call('/index.html')).status,401)
assert.equal((await call('/login.html')).status,200)
assert.equal((await login('wrong')).headers.get('set-cookie'),null)
assert.equal((await login(env.ALBUM_PASSWORD,'https://different.example')).status,403)
const ok=await login(env.ALBUM_PASSWORD)
assert.equal(ok.status,303)
const cookie=ok.headers.get('set-cookie')
assert.match(cookie,/HttpOnly; Secure; SameSite=Strict/)
const headers={cookie:cookie.split(';')[0]}
const auth=path=>call(path,{headers})
assert.equal((await call('/',{headers:{cookie:headers.cookie+'x'}})).status,303)
assert.ok((await (await auth('/')).text()).includes('Фотографии'))
assert.equal((await auth('/api/photos')).status,503)
env.LOGIN.limit=async()=>({success:false})
assert.equal((await login(env.ALBUM_PASSWORD)).status,429)
const realClock=Date.now
Date.now=()=>realClock()+9*3600*1000
assert.equal((await auth('/api/photos')).status,401)
Date.now=realClock
const session=env.SESSION_SECRET
env.SESSION_SECRET=crypto.randomUUID()
assert.equal((await auth('/api/photos')).status,401)
env.SESSION_SECRET=session
console.log('PASS login, missing credentials, cookie, origin, rotation, rate limit')

const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign'])
env.DRIVE_FOLDER_ID='folder_example'
env.DRIVE_READER=JSON.stringify({client_email:'reader@example.com',private_key:Buffer.from(await crypto.subtle.exportKey('pkcs8',pair.privateKey)).toString('base64')})
const f={id:'id_for_fixture',createdTime:'2026-10-10T19:10:02Z',version:'12',mimeType:'image/jpeg',
  size:'25000000',parents:[env.DRIVE_FOLDER_ID],thumbnailLink:'https://lh3.googleusercontent.com/demo'}
let previews=0,originals=0
globalThis.fetch=async(input,options)=>{
 const url=new URL(input)
 if(url.hostname==='oauth2.googleapis.com')return Response.json({access_token:'test',expires_in:3600})
 assert.equal(options.headers.Authorization,'Bearer test')
 if(url.pathname==='/drive/v3/files/preview_fixture'){
   return new Response('web-ready',{headers:{'content-type':'image/webp'}})
 }
 if(url.pathname==='/drive/v3/files'){
   if(url.searchParams.get('q').includes('preview_folder')){
     assert.ok(url.searchParams.get('q').includes('a'.repeat(64)+'-large.webp'))
     return Response.json({files:[{id:'preview_fixture'}]})
   }
   assert.ok(url.searchParams.get('q').includes("'folder_example' in parents"))
   assert.equal(url.searchParams.get('pageSize'),'36')
   return Response.json({files:[f],nextPageToken:'page-two'})
 }
 if(url.hostname==='lh3.googleusercontent.com'){
  previews++
  return new Response('preview',{headers:{'content-type':'image/jpeg'}})
 }
 if(url.searchParams.has('alt')){originals++;return new Response('original')}
 return Response.json(f)
}
const cache=new Map()
globalThis.caches={default:{match:async r=>cache.get(r.url)?.clone(),put:async(r,v)=>cache.set(r.url,v)}}
const list=await (await auth('/api/photos')).json()
assert.equal(list.next,'page-two')
assert.ok(!JSON.stringify(list).includes('googleusercontent'))
const key=list.items[0].key
assert.equal((await auth('/api/small/'+key.replace('id_for_fixture','other_fake_id'))).status,401)
for(const size of ['small','small','large']){
 const r=await auth('/api/'+size+'/'+key)
 assert.equal(await r.text(),'preview')
 assert.equal(r.headers.get('Cache-Control'),'private, no-store')
}
assert.equal(previews,2)
assert.equal(originals,0)
assert.equal((await call('/api/small/'+key)).status,401)
assert.equal((await auth('/internal-cache/small/'+key)).status,404)
assert.equal(await (await auth('/api/original/'+key)).text(),'original')
assert.equal(originals,1)
env.DRIVE_PREVIEWS_ID='preview_folder'
f.sha256Checksum='a'.repeat(64)
f.version='13'
const changed=(await (await auth('/api/photos')).json()).items[0].key
assert.equal(await (await auth('/api/large/'+changed)).text(),'web-ready')
assert.equal(originals,1)
delete env.DRIVE_PREVIEWS_ID
f.version='14'
f.size='1000000'
env.IMAGES={input(){return {transform(opts){
 assert.equal(opts.width,1920)
 return {output:async ({format})=>({response:()=>new Response('compressed',{headers:{'Content-Type':format}})})}
}}}}
const changedAgain=(await (await auth('/api/photos')).json()).items[0].key
assert.equal(await (await auth('/api/large/'+changedAgain)).text(),'compressed')
assert.equal(originals,2)
f.parents=[]
assert.equal((await auth('/api/original/'+changedAgain)).status,404)
assert.equal((await call('/logout',{method:'POST',headers:{...headers,origin}})).headers.get('set-cookie').includes('Max-Age=0'),true)
console.log('PASS simulated Drive, pagination, signed photo links, cache isolation, oversized file, download and logout')
