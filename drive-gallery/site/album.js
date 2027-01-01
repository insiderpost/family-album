'use strict'
const get=id=>document.getElementById(id)
const photos=[],seen=new Set(),viewer=document.querySelector('dialog')
let cursor='',current=0,timer=null,pending=false
const url=(size,id)=>'/api/'+size+'/'+photos[id].key
function show(i){
 current=(i+photos.length)%photos.length
 const img=get('full')
 img.hidden=false
 get('problem').hidden=true
 img.onerror=()=>{img.hidden=true;get('problem').hidden=false}
 img.src=url('large',current)
 get('download').href=url('original',current)
 get('index').textContent=(current+1)+' / '+photos.length
 if(!viewer.open)viewer.showModal()
}
function spin(playing){
 clearInterval(timer)
 timer=playing?setInterval(()=>show(current+1),5000):null
 get('toggle').textContent=timer?'Пауза':'Слайд-шоу'
}
function add(p){
 if(seen.has(p.key))return
 seen.add(p.key)
 const i=photos.push(p)-1
 const tile=document.createElement('button'),img=document.createElement('img')
 const ratio=p.w&&p.h?Math.min(3,Math.max(0.5,p.w/p.h)):1.4
 tile.style.aspectRatio=ratio
 tile.style.flexGrow=ratio
 tile.style.flexBasis='min(100%, '+(ratio*(innerWidth<640?122:212))+'px)'
 tile.setAttribute('aria-label','Открыть фото '+(i+1))
 tile.onclick=()=>show(i)
 img.loading='lazy'
 img.decoding='async'
 img.alt='Снимок '+(i+1)
 img.onerror=()=>{tile.textContent='Открыть снимок'}
 img.src=url('small',i)
 tile.append(img)
 get('gallery').append(tile)
 if(i===0){
   document.querySelector('.hero').hidden=false
   get('heroPhoto').onerror=()=>{document.querySelector('.hero').hidden=true}
   get('heroPhoto').src=url('large',0)
 }
}
async function load(){
 if(pending)return
 pending=true
 get('more').hidden=true
 get('status').textContent='Загружаем снимки…'
 try{
  const r=await fetch('/api/photos?next='+encodeURIComponent(cursor))
  if(r.status===401){location.replace('/login.html');return}
  if(!r.ok)throw Error(r.status===503?'Диск ещё не подключён.':'Не удалось прочитать папку.')
  const data=await r.json()
  data.items.forEach(add)
  cursor=data.next
  get('status').textContent=photos.length||cursor?'':'Здесь появятся фотографии с Диска.'
  get('more').textContent='Показать ещё'
  get('more').hidden=!cursor
 }catch(e){
  get('status').textContent=e.message
  get('more').hidden=false
  get('more').textContent='Попробовать ещё'
 }finally{pending=false}
}
get('play').onclick=()=>{show(0);spin(true)}
get('more').onclick=load
get('close').onclick=()=>viewer.close()
viewer.onclose=()=>{spin(false);get('full').removeAttribute('src')}
get('prev').onclick=()=>show(current-1)
get('next').onclick=()=>show(current+1)
get('toggle').onclick=()=>spin(!timer)
viewer.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
document.onvisibilitychange=()=>{if(document.hidden)spin(false)}
window.onpageshow=e=>{if(e.persisted)location.reload()}
load()
