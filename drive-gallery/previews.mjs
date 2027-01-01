// Optional Drive for desktop helper. Only local files are read and written.
import {createHash,randomUUID} from 'node:crypto'
import {createReadStream} from 'node:fs'
import {mkdir,realpath,readdir,stat,rename,rm} from 'node:fs/promises'
import {resolve,extname,join} from 'node:path'
import {spawn} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'

const [source,destination,mode]=process.argv.slice(2)
if(!source||!destination||(mode&&mode!=='--watch'))throw Error('node previews.mjs <originals> <previews> [--watch]')
const input=await realpath(resolve(source))
await mkdir(resolve(destination),{recursive:true,mode:0o700})
const output=await realpath(resolve(destination))
if(input===output)throw Error('Выберите отдельную папку для превью.')
const formats=new Set(['.jpeg','.jpg','.png','.heif','.heic','.tif','.tiff','.webp','.avif'])
const done=new Map()
const fingerprint=s=>[s.ino,s.size,s.mtimeMs].join('/')
async function digest(file){
  const hash=createHash('sha256')
  for await(const chunk of createReadStream(file))hash.update(chunk)
  return hash.digest('hex')
}
function resize(file,temp,edge,quality){
  return new Promise((ok,fail)=>{
    // Read via stdin so filenames are never interpreted as ImageMagick options.
    const p=spawn('magick',['-limit','memory','384MiB','-limit','map','768MiB','-limit','time','120',
      '-[0]','-auto-orient','-colorspace','sRGB','-resize',edge+'x'+edge+'>','-strip',
      '-quality',String(quality),'webp:'+temp],{stdio:['pipe','ignore','inherit']})
    p.on('error',fail)
    p.on('close',code=>code===0?ok():fail(Error('ImageMagick: '+code)))
    p.stdin.on('error',e=>{if(e.code!=='EPIPE')fail(e)})
    const stream=createReadStream(file)
    stream.on('error',e=>{p.kill();fail(e)})
    stream.pipe(p.stdin)
  })
}
async function prepare(name){
  const file=join(input,name)
  const before=fingerprint(await stat(file))
  if(done.get(file)===before)return 0
  const key=await digest(file)
  let count=0
  for(const [label,edge,q] of [['large',1920,85],['small',480,76]]){
    const target=join(output,key+'-'+label+'.webp')
    if((await stat(target).catch(()=>null))?.size>0)continue
    const temp=join(output,'.'+randomUUID()+'.tmp')
    try{
      await resize(file,temp,edge,q)
      if(fingerprint(await stat(file))!==before)throw Error('Файл ещё меняется')
      await rename(temp,target)
      count++
    }finally{await rm(temp,{force:true})}
  }
  done.set(file,before)
  return count
}
do{
  let ready=0,errors=0
  for(const f of await readdir(input,{withFileTypes:true})){
    if(!f.isFile()||f.name.startsWith('.')||!formats.has(extname(f.name).toLowerCase()))continue
    try{ready+=await prepare(f.name)}
    catch(e){console.error(f.name,e.message);errors++}
  }
  console.log('Создано превью:',ready,'Ошибок:',errors)
  if(!mode){if(errors)process.exitCode=1;break}
  await wait(60000)
}while(true)
