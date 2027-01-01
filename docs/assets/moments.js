'use strict'
Object.assign(icons,{
 home:'<path d="M3 10 12 2l9 8v9c0 1.2-.7 2-2 2h-5v-7h-4v7H5q-2 0-2-2Z"/>',
 compare:'<path d="M12 2v20M9 5H5q-3 0-3 3v8q0 3 3 3h4m6 0h4q3 0 3-3V8q0-3-3-3h-4M8 10l-2 2 2 2m8-4 2 2-2 2"/>',
 tune:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 frame:'<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8M10 9l4 2-4 2Z"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2q0-5 8-5t8 5v2Z"/>',
 quiz:'<circle cx="12" cy="12" r="9.6"/><path d="M9 9a3 3 0 1 1 5 2.24C13 12 12 12.6 12 14m0 3v.1"/>',
 more:'<path stroke-width="3.2" d="M5 12h.1m6.9 0h.1m6.9 0h.1"/>'
})
const featured=[0,2,1,3,7,4],baseCovers=albums.map(g=>g.cover)
const coverPrefs=storage.get('covers',{})
for(const g of albums)if(g.items.some(x=>x.id===coverPrefs[g.id]&&!x.dur))g.cover=coverPrefs[g.id]
const notes=storage.get('notes',{"2": "Всё утро боялась волн. А потом пришлось уговаривать её выйти из воды.", "0": "Попросили прохожего снять нас троих. Через секунду волна накрыла его кроссовки.", "7": "В тот вечер мы впервые досидели на пляже до темноты.", "44": "Договорились идти медленно, чтобы все попали в кадр. Хватило нас на три шага.", "90": "До перевала оставалось «ещё пять минут». Папа говорил так уже в четвёртый раз.", "139": "У каждого был свой билет в Париж. У медведей тоже.", "148": "Верхушку в этот раз доверили самой маленькой.", "181": "Вышли на полчаса. Бабушка взяла термос, потому что знала нас лучше.", "235": "Телефоны здесь поймали сеть только утром. За ужином мы об этом даже не вспомнили.", "268": "Папа читал рецепт, а мы уже пробовали первое печенье.", "v48264": "В этих нескольких секундах поместился весь наш отпуск."}),people=storage.get('people',{'2':['Мама'],'3':['Мама'],'178':['Мама'],'268':['Папа'],'181':['Бабушка','Дедушка'],'155':['Бабушка'],'299':['Мама'],'0':['Мама','Папа'],'44':['Мама','Папа']})
let rules=storage.get('rules',[]),speed=storage.get('pace',5),choosing=false,selection=new Set()
let scope='all',year='',directory='all',order=storage.get('sections',['albums','ideas','video','sets']),hidden=storage.get('hidden',[])
let lastViewData={},running=false,elapsed=0,lastTime=0
/* The cover, its selector and the slideshow are three independent controls. */
icons.ellipsis='<circle cx="12" cy="12" r="9.5"/><path stroke-width="2.65" d="M7.4 12h.01M12 12h.01M16.6 12h.01"/>'
icons.forward='<path d="M4 12h15m-6.5-6.5L19 12l-6.5 6.5"/>'
function head(){
 const current=({album:'albums',set:'sets',tag:'albums',person:'albums',place:'albums',journal:'sets',recent:'feed'})[view]||view
 document.body.dataset.page=view
 const bar=$('#bar'), old=$('.nav .on',bar)?.getBoundingClientRect(), held=bar.contains(document.activeElement)?document.activeElement.dataset.do:''
 const nav=Object.entries(tabs).map(([k,t])=>btn('go:'+k,icon(k)+'<span>'+t+'</span>',(current===k?'on ':'')+'nav-'+k)).join('')
 bar.innerHTML=btn('go:home',logo,'logo','Семейный альбом · Обзор')+
 '<nav class="nav" aria-label="Разделы">'+nav+'</nav><div class="actions">'+
 circ('search','search','Поиск по альбому','glassFind')+circ('go:fav','heart','Избранное',view==='fav'?'on':'',view==='fav')+
 circ('menu','ellipsis','Ещё','extraMenu')+'</div>'
 const active=$('.nav .on',bar)
 active?.setAttribute('aria-current','page')
 if(view==='fav')$('[data-do="go:fav"]',bar).setAttribute('aria-current','page')
 if(held)$('[data-do="'+held+'"]',bar)?.focus({preventScroll:true})
 if(old?.width&&active&&!reduceMotion()){
  const next=active.getBoundingClientRect()
  if(next.width&&Math.abs(old.top-next.top)<4&&Math.abs(old.left-next.left)>3){
   const tile=document.createElement('i')
   tile.className='navTile'
   active.appendChild(tile)
   const glide=animatePart(tile,[{transform:'translateX('+(old.left-next.left)+'px) scaleX('+old.width/next.width+')'},{transform:'none'}],340)
   if(glide){active.classList.add('glidingTab');const done=()=>{active.classList.remove('glidingTab');tile.remove()};glide.finished.then(done,done)}
   else tile.remove()
  }
 }
}
const coverDefaults={0:'0'}
const heroID=g=>coverPrefs[g.id]||coverDefaults[g.id]||g.cover
// Only the six default covers have prebuilt mobile and filmstrip variants.
const compactCovers=new Set(['0','90','44','139','235','148'])
const saveData=()=>Boolean(window.navigator?.connection?.saveData)
function heroImage(g){
 const id=heroID(g)
 return compactCovers.has(id)&&(window.innerWidth<=720||saveData())?'m/cover/'+id+'.webp':full(byID(id))
}
function reelImage(g){
 const id=heroID(g)
 return compactCovers.has(id)?'m/cover/t'+id+'.webp':thumb(byID(id))
}
function coverSource(g){
 const id=heroID(g)
 const [x,y]=({0:[50,45],90:[52,26],44:[60,26],139:[68,47],235:[47,76],148:[51,20]})[id]||[50,46]
 return '<img class="heroArt" data-feature="'+id+'" style="--fx:'+x+'%;--fy:'+y+'%" src="'+heroImage(g)+'" fetchpriority="high" alt="">'
}
function coverWords(g){
 return '<h1>'+btn('album:'+g.id,esc(g.name),'heroName','Открыть альбом «'+g.name+'»')+'</h1>'+
 '<div class="details"><span>'+esc(g.place)+'</span><i></i><time datetime="'+g.date+'">'+date(g)+'</time></div>'+
 '<div class="btns">'+btn('story:'+g.id,icon('play')+'Смотреть историю','playStory')+btn('album:'+g.id,'В альбом'+icon('next'),'enterAlbum')+'</div>'
}
function coverReel(){
 const buttons=featured.map((id,i)=>{
  const g=albums[id]
  const label=g.name+', '+date(g)
  const photo='<img src="'+reelImage(g)+'" alt="" draggable="false"><span class="hoverTitle" aria-hidden="true">'+esc(g.name)+'</span>'
  return '<button type="button" class="moment'+(hero===i?' on':'')+'" data-do="banner:'+i+'" aria-pressed="'+(hero===i)+'" aria-label="'+esc(label)+'">'+photo+'</button>'
 }).join('')
 return '<div role="group" class="reel" aria-label="Выбрать воспоминание" style="--at:'+hero+'">'+buttons+'<i class="focusFrame" aria-hidden="true"><b></b></i></div>'
}
function banner(){
 const g=albums[featured[hero]]
 return coverSource(g)+'<button class="stopCover circle" data-do="autoplay" aria-label="Остановить смену обложек" '+(running?'':'hidden')+'>'+icon('pause')+'</button>'+
 '<div class="heroCopy" aria-live="'+(running?'off':'polite')+'" aria-atomic="true">'+coverWords(g)+'</div>'+coverReel()
}
let coverRAF=0,coverHover=false
function syncPager(){
 const reel=$('.reel')
 if(!reel)return
 reel.style.setProperty('--at',hero)
 reel.style.setProperty('--done','0')
 reel.classList.toggle('playing',running)
 $$('.moment',reel).forEach((el,i)=>{
  el.classList.toggle('on',i===hero)
  el.setAttribute('aria-pressed',String(i===hero))
 })
 $('.stopCover').hidden=!running
 $('.heroCopy').setAttribute('aria-live',running?'off':'polite')
}
function setRotation(value){
 running=value;elapsed=0;lastTime=0
 syncPager();armCover()
}
function armCover(){
 if(coverRAF)cancelAnimationFrame(coverRAF)
 coverRAF=0;lastTime=0
 if(running&&view==='home'&&!document.hidden&&!viewer&&!panel.open&&!lock.open&&scrollY<$('.hero')?.offsetHeight+30)coverRAF=requestAnimationFrame(coverClock)
}
function showBanner(num,automatic=false){
 const region=$('.hero')
 if(!region)return
 if(!automatic&&running)setRotation(false)
 const n=featured.length,next=(num+n)%n
 if(next===hero)return
 const step=(next-hero+n)%n<=n/2?1:-1
 hero=next;elapsed=0
 const g=albums[featured[hero]],art=$('.heroArt',region),copy=$('.heroCopy',region)
 const keep=copy.contains(document.activeElement)?document.activeElement.className:''
 $('.oldSlide',region)?.remove()
 art.className='oldSlide'
 const template=document.createElement('div')
 template.innerHTML=coverSource(g)
 const to=template.firstElementChild
 region.insertBefore(to,art)
 // Keep the current picture while the next one downloads on a slow connection.
 const reveal=()=>{
 if(!to.isConnected||to.classList.contains('oldSlide'))return
 const dissolve=animatePart(to,[{opacity:0,transform:'translateX('+(step*1.25)+'%) scale(1.045)'},{opacity:1,offset:.7},{opacity:1,transform:'none'}],560)
 animatePart(art,[{transform:'none'},{transform:'translateX('+(-step*1.1)+'%) scale(1.03)'}],540)
 if(dissolve)dissolve.finished.then(()=>art.remove(),()=>art.remove())
 else art.remove()
 }
 if(to.complete&&to.naturalWidth)reveal()
 else {
  to.onload=reveal
  to.onerror=()=>{
   to.onerror=null
   if(to.isConnected)to.src=thumb(byID(heroID(g)))
  }
 }
 copy.innerHTML=coverWords(g)
 if(keep)$('.'+keep,copy)?.focus({preventScroll:true})
 ;[...copy.children].forEach((line,i)=>animatePart(line,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],325,45+36*i))
 syncPager()
}
function coverClock(now){
 coverRAF=0
 if(!running||view!=='home'||document.hidden||viewer||panel.open||lock.open)return
 const reel=$('.reel')
 if(!reel)return
 if(lastTime&&!coverHover&&!pop.innerHTML&&!$('.hero')?.contains(document.activeElement)){
  elapsed+=Math.min(100,now-lastTime)
  if(elapsed>=10500)showBanner(hero+1,true)
  reel.style.setProperty('--done',elapsed/10500)
 }
 lastTime=now
 coverRAF=requestAnimationFrame(coverClock)
}
main.addEventListener('keydown',e=>{
 if(!e.target.closest('.hero')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 const n=({Home:0,End:featured.length-1,ArrowRight:hero+1,ArrowLeft:hero-1})[e.key]
 showBanner(n)
 $('.moment.on')?.focus({preventScroll:true})
})
main.addEventListener('focusin',e=>{if(running&&e.target.closest('.hero')&&!e.target.closest('.stopCover'))setRotation(false)})
main.addEventListener('pointerover',e=>{
 const area=e.target.closest('.hero')
 if(area&&e.pointerType==='mouse'&&!area.contains(e.relatedTarget))coverHover=true
})
main.addEventListener('pointerout',e=>{
 const area=e.target.closest('.hero')
 if(area&&!area.contains(e.relatedTarget))coverHover=false
})
document.addEventListener('visibilitychange',armCover)
$('.jumpTo').onclick=e=>{e.preventDefault();main.focus({preventScroll:true});scrollTo(0,0)}
window.addEventListener('scroll',()=>{
 if(!running||view!=='home')return
 const visible=scrollY<($('.hero')?.offsetHeight||0)+30
 if((visible&&!coverRAF)||(!visible&&coverRAF))armCover()
},{passive:true})
for(const surface of [screenBox,lock,panel])surface.addEventListener('close',armCover)

const albumFocus=g=>({2:31,44:28,90:27,139:46,148:17,174:69,206:45,235:73,268:35,294:70}[g.cover]||46)+'%'
function albumCard(g){
 const image='<div class="poster" style="--focus:'+albumFocus(g)+'"><img loading="lazy" decoding="async" src="'+thumb(byID(g.cover))+'" alt=""></div>'
 const text='<div class="albumText"><span class="placeLine">'+esc(g.place)+'</span><h3>'+esc(g.name)+'</h3><time datetime="'+g.date+'">'+date(g)+'</time></div>'
 return btn('album:'+g.id,image+text,'card albumLive').replace('<button ','<button data-media="'+g.cover+'" ')
}

const titleRow=(t,a,l='Показать все')=>'<div class="row titleRow"><h2>'+t+'</h2>'+btn(a,l+icon('next'),'action')+'</div>'
const picture=(id,cls='')=>'<img class="'+cls+'" loading="lazy" src="'+thumb(byID(id))+'" alt="">'
const sectionNames={albums:'Альбомы',ideas:'Для вас',video:'Последние видео',sets:'Подборки'}
const activities=[
 ['recap','90','spark','Год в кадрах','Лучшие моменты за 2026 год'],
 ['compare','3','compare','Два кадра','Сравните два снимка'],
 ['quiz','206','quiz','Угадай событие','Пять вопросов для всей семьи'],
 ['frame','235','frame','Фоторамка','Слайд-шоу для большого экрана']
]
function homeSection(id){
 const t=sectionNames[id]
 let title=titleRow(t,'go:'+id),content=''
 if(id==='albums')content=albums.map(albumCard).join('')
 if(id==='ideas'){
 title=titleRow(t,'ideas','Все идеи')
 content=activities.map(([a,x,i,name,tag])=>btn(a,'<div class="poster">'+picture(x)+'<span class="ideaIcon">'+icon(i)+'</span></div><h3>'+name+'</h3><small>'+tag+'</small>','card')).join('')
 }
 if(id==='video'){
 title=titleRow(t,'go:video','Все видео')
 content=['v48264','v40647','v4132','v4348','v44579','v3009'].map(id=>{
 const x=byID(id)
 return btn('film:'+id,'<div class="poster">'+picture(id)+'<span class="playmark">'+icon('play')+'</span><span class="duration">'+time(x.dur)+'</span></div><h3>'+x.label+'</h3><small>'+group(x).name+'</small>','card motionVideo').replace('<button ','<button data-media="'+id+'" ')}).join('')
 }
 if(id==='sets')content=collections().map(setCard).join('')
 return '<section class="shelf s-'+id+'">'+title+'<div class="belt" id="belt-'+id+'">'+content+'</div>'+(circ('shift:'+id+':-1','prev','Листать назад','beltArrow left')+circ('shift:'+id+':1','next','Листать вперёд','beltArrow right'))+'</section>'
}
function home(){
 list=all
 const resume=storage.get('resume',null),x=resume&&byID(resume.ids[resume.i])
 return '<section class="hero" role="region" aria-roledescription="Карусель" aria-label="Воспоминания">'+banner()+'</section>'+
 (x?'<div class="continue">'+btn('resume',picture(x.id)+icon('play')+'<span>Продолжить просмотр<small>'+esc(group(x).name)+' · '+(resume.i+1)+' из '+resume.ids.length+'</small></span>','rowbtn')+circ('forget','x','Скрыть')+'</div>':'')+
 order.filter(id=>!hidden.includes(id)).map(homeSection).join('')
}
function initBelts(){
 $$('.belt').forEach(b=>{
  function sync(){
   const [pr,nx]=$$('.beltArrow',b.parentElement)
   if(!pr)return
   pr.hidden=b.scrollLeft<4;nx.hidden=b.scrollWidth-b.scrollLeft-b.clientWidth<4
  }
  b.onscroll=sync;sync()
 })
}
window.addEventListener('resize',initBelts)
function customize(){
 sheet('Настроить обзор','<p class="muted">Спрячьте ненужные разделы и расставьте остальные в удобном порядке.</p>'+order.map((id,i)=>'<div class="row setting"><strong>'+sectionNames[id]+'</strong><div class="btns">'+(i?circ('move:'+id+':-1','up','Выше'):'')+(i<3?circ('move:'+id+':1','down','Ниже'):'')+btn('hide:'+id,'<i></i>','switch '+(hidden.includes(id)?'':'on'),'Показать или скрыть · '+sectionNames[id])+'</div></div>').join('')+'<div class="row endForm">'+btn('resetHome','По умолчанию','action')+btn('closePanel','Готово','primary')+'</div>')
}

const years=[...new Set(albums.map(g=>g.date.slice(0,4)))]
const segments=(name,choices,current)=>'<div class="segments">'+choices.map(([k,v])=>btn(name+':'+k,v,k===current?'on':'')).join('')+'</div>'
const back=(action,text)=>btn(action,icon('prev')+text,'back')
const unique=arr=>[...new Set(arr)]
const peopleNames=()=>unique(Object.values(people).flat()).sort()
const byPerson=name=>all.filter(x=>people[x.id]?.includes(name))
function calendar(g){
 const d=new Date(g.date+'T12:00:00'),n=d.getDate(),nm=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
 d.setDate(1)
 const empty='<span></span>'.repeat((d.getDay()+6)%7)
 return '<article class="calendar"><div class="row"><h3>'+month(g)+'</h3>'+circ('album:'+g.id,'next','Открыть альбом')+'</div><div class="days">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(t=>'<small>'+t+'</small>').join('')+empty+Array.from({length:nm},(_,i)=>n===i+1?btn('album:'+g.id,picture(g.cover)+'<strong>'+n+'</strong>','day',g.name):'<span>'+(i+1)+'</span>').join('')+'</div>'+btn('album:'+g.id,g.name+icon('next'),'action')+'</article>'
}
function timeline(){
 const groups=albums.filter(g=>g.date.startsWith(year)),items=groups.flatMap(g=>g.items)
 list=filtered(items)
 let html=pageHead('Медиатека',count(items),segments('scope',[['years','Годы'],['months','Месяцы'],['days','Календарь'],['all','Все']],scope))
 if(scope==='years')return html+'<div class="yeargrid">'+years.map(y=>{
 let gs=albums.filter(g=>g.date.startsWith(y)),g=gs[0]
 return btn('year:'+y,'<img loading="lazy" src="'+thumb(byID(heroID(g)))+'" alt=""><span><strong>'+y+'</strong>'+count(gs.flatMap(g=>g.items))+'</span>','yearcard')
 }).join('')+'</div>'
 html+='<div class="years">'+[['','Все годы'],...years.map(y=>[y,y])].map(([y,l])=>btn('filterYear:'+y,l,y===year?'on':'')).join('')+'</div>'
 if(scope==='days')return html+'<div class="catalog">'+groups.map(calendar).join('')+'</div>'
 if(scope==='months')return html+'<div class="catalog">'+groups.map(g=>btn('month:'+g.id,'<div class="poster">'+picture(g.cover)+'</div><h3>'+month(g)+'</h3><small>'+g.name+'</small>','card')).join('')+'</div>'
 return html+groups.map((g,j)=>'<section id="date'+g.id+'">'+topBar('<h2>'+btn('dates',month(g)+icon('down'),'month')+'</h2>',j===0?tools():btn('album:'+g.id,g.name+icon('next'),'action'))+tiles(filtered(g.items),mode==='video'&&!layout?'movies':'')+'</section>').join('')
}
function albumsPage(){
 let sorted=sort==='new'?[...albums]:[...albums].reverse()
 let html=pageHead('Альбомы','10 событий · '+count(all),segments('dir',[['all','События'],['place','Места'],['person','Люди']],directory))
 if(directory==='all')return html+'<div class="row sorter">'+btn('sort',icon(sort==='new'?'down':'up')+(sort==='new'?'Сначала новые':'Сначала ранние'),'action')+'</div><div class="catalog eventGrid">'+sorted.map(albumCard).join('')+'</div>'
 const isPeople=directory==='person',names=isPeople?peopleNames():unique(albums.map(g=>g.place))
 if(isPeople)html+='<p class="hint">Чтобы отметить человека, откройте кадр и нажмите «О кадре». Имена в примере расставлены вручную.</p>'
 return html+'<div class="catalog '+(isPeople?'persons':'')+'">'+names.map((str,i)=>{
 const items=isPeople?byPerson(str):all.filter(x=>group(x).place===str)
 return btn(directory+':'+i,'<div class="poster">'+picture(isPeople?items[0].id:group(items[0]).cover)+'</div><h3>'+esc(str)+'</h3><small>'+count(items)+'</small>','card')}).join('')+'</div>'
}
function setsPage(){
 let items=all.filter(x=>notes[x.id])
 return pageHead('Подборки','Соберите любимые моменты из разных альбомов','<div class="btns">'+btn('smart',icon('spark')+'Умная подборка','bordered')+btn('newSet',icon('plus')+'Новая подборка','primary')+'</div>')+
 '<div class="catalog">'+collections().map(setCard).join('')+btn('go:journal','<div class="poster">'+picture(items[0]?.id||'268')+'<span class="ideaIcon">'+icon('edit')+'</span></div><h3>Подписи</h3><small>'+(count(items)||'Добавить первую историю')+'</small>','card')+'</div>'
}
function extras(){
 let title='',items=[],prev=back('go:albums','Альбомы')
 if(view==='place'){title=detail;items=all.filter(x=>group(x).place===detail)}
 if(view==='person'){title=detail;items=byPerson(detail)}
 if(view==='journal'){
 title='Подписи';items=all.filter(x=>notes[x.id]);prev=back('go:sets','Подборки')
 list=items
 return prev+pageHead(title,'Истории, записанные к фотографиям и видео')+(items.length?'<div class="catalog">'+items.map(x=>btn('show:'+x.id,'<div class="poster">'+picture(x.id)+'</div><h3>'+esc(notes[x.id])+'</h3><small>'+date(group(x))+'</small>','card noteCard')).join('')+'</div>':empty('У каждого кадра есть история','<p>Откройте фото или видео и выберите «Добавить подпись» в меню «Ещё».</p>'+btn('go:feed','Выбрать кадр','primary')))
 }
 list=filtered(items)
 return prev+pageHead(title,count(items),tools())+(list.length?tiles(list):empty('Здесь пока пусто',btn('mode:all','Показать всё','bordered')))
}
function videoTools(){
 return topBar('<h2>Все ролики</h2>',btn('pick',choosing?'Отмена':'Выбрать','action'))
}
function tiles(items,cls=''){
 return '<div class="grid '+(cls==='movies'?'natural movies':(cls||(layout==='small'||layout==='even'?layout:'natural '+layout)))+'">'+items.map(x=>{
 const selected=selection.has(x.id),video=x.dur?'<span class="duration">'+icon('play')+time(x.dur)+'</span>':''
 const tag=choosing?'<span class="checker">'+(selected?icon('check'):'')+'</span>':(notes[x.id]?'<span class="noteMark">'+icon('edit')+'</span>':'')
 return '<article data-key="'+x.id+'" class="tile '+(selected?'checked':'')+'">'+btn((choosing?'select:':'show:')+x.id,'<img loading="lazy" decoding="async" src="'+thumb(x)+'" alt="'+esc(x.label)+'">'+video+tag+(view==='video'&&!choosing?'<span class="playmark">'+icon('play')+'</span>':''),'openTile',x.label+(x.dur?' · Видео':' · Фото')).replace('<button ',x.dur&&!choosing?'<button data-video="'+x.id+'" ':'<button ')+(choosing?'':like(x))+'</article>'
 }).join('')+'</div>'
}
function revealGrid(){
 const el=$('.grid,.catalog',main)
 animatePart(el,[{opacity:.38,transform:'translateY(6px)'},{opacity:1,transform:'none'}],240)
}
// Native lazy loading can fetch several screens ahead. Limit gallery requests on
// first paint, including cards outside the horizontal viewport of a shelf.
const nearViewport=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue
  const img=entry.target
  nearViewport.unobserve(img)
  if(!img.isConnected||!img.dataset.src)continue
  img.src=img.dataset.src
  delete img.dataset.src
 }
},{rootMargin:'180px 0px'}):null
function render(){
 stopPreview(true);endDrift();sharedCover?.remove();sharedCover=null
 const scrolls=new Map($$('.belt').map(el=>[el.id,el.scrollLeft]))
 coverHover=false;head()
 const special={home,feed:timeline,albums:albumsPage,sets:setsPage,person:extras,place:extras,journal:extras}
 nearViewport?.disconnect()
 const markup=(special[view]||baseLibrary)()+'<div class="end">'+btn('top',icon('up')+'Наверх','soft')+'</div>'
 main.innerHTML=nearViewport?markup.replace(/(<img [^>]*?loading="lazy"[^>]*? )src="/g,'$1data-src="'):markup
 $$('.belt').forEach(b=>{b.scrollLeft=scrolls.get(b.id)||0})
 if(nearViewport)for(const el of $$('img[data-src]',main))nearViewport.observe(el)
 initBelts();pickBar();mountSurface();armCover();if(view==='home')syncPager()
}
/* Keep media bytes out of the history. A navigation entry only holds view state. */
let tracking=false, restoring=false, waitingBack=false, routeDepth=0
const routeStamp='moments-'+Date.now()
const stateOfPage=()=>({view,detail,mode,year,scope,directory,sort,keyword,hero,lastView,lastViewData,y:viewer?viewer.startY:scrollY,position:scrollSnapshot()})
function commitPage(push=false){
 if(!tracking||restoring||waitingBack)return
 try{
  const state={stamp:routeStamp,depth:routeDepth+(push?1:0),page:stateOfPage()}
  if(viewer)state.light={ids:viewer.items.map(x=>x.id),i:viewer.i,story:viewer.story,loop:viewer.loop}
  history[push?'pushState':'replaceState'](state,'')
  routeDepth=state.depth
 }catch{tracking=false}
}
function connectHistory(){
 try{
  if(typeof history==='undefined')return
  history.scrollRestoration='manual';tracking=true;commitPage()
 }catch{tracking=false}
}
function backFromLight(skip){
 if(restoring||!tracking||skip||!history.state?.light)return
 waitingBack=true
 try{history.back()}catch{tracking=false;waitingBack=false}
}
function applyPage(m){
 if(!m||m.view==='set'&&!collections().some(s=>s.id===m.detail))m={view:'sets'}
 view=m.view;detail=m.detail||'';year=m.year||'';scope=m.scope||'all'
 keyword=m.keyword||'';mode=m.mode||'all';directory=m.directory||'all'
 hero=m.hero||0;sort=m.sort||'new'
 lastView=m.lastView||'albums';lastViewData=m.lastViewData||{}
 choosing=false;selection.clear();sourceCard=null
 render();restoreShelves(m.position);scrollTo(0,m.y||0)
 lastY=scrollY;stamp=performance.now();measureScroll()
 animatePart(main,[{opacity:.72,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],200)
}
window.addEventListener('popstate',e=>{
 const state=e.state
 if(!tracking||state?.stamp!==routeStamp)return
 const closing=waitingBack||!!viewer
 waitingBack=false;restoring=true
 try{
  if(panel.open)panel.close()
  pop.innerHTML=''
  if(viewer)closeViewer(true)
  routeDepth=state.depth
  if(!closing||view!==state.page.view||detail!==state.page.detail)applyPage(state.page)
  if(state.light){
   const r=state.light,items=r.ids.map(byID).filter(Boolean)
   if(items.length)openViewer(items,Math.min(items.length-1,r.i),r.story,r.loop)
  }
 }finally{restoring=false;commitPage()}
})
function returnToList(){
 if(tracking&&routeDepth>0&&!waitingBack){history.back();return}
 const b=lastViewData
 view=b.view||'albums';detail=b.detail||'';mode=b.mode||'all'
 endPick();restoreShelves(b.position);scrollTo(0,b.y||0);measureScroll()
}
function go(v,id=''){
 const wasLight=tracking&&history.state?.light
 if(!wasLight)commitPage()
 const snapshot=v==='album'?captureAlbum(id):null
 sourceCard=null
 if(panel.open)panel.close()
 if(v===view&&String(id)===String(detail)&&!wasLight&&tabs[v]&&!choosing){
  scrollTo({top:0,behavior:reduceMotion()?'instant':'smooth'})
  return
 }
 if(v==='album'&&view!=='album'){
  lastView=tabs[view]?view:'albums'
  lastViewData={view,detail,mode,y:scrollY,position:scrollSnapshot()}
 }
 selection.clear();choosing=false
 if(v==='feed'&&view!=='feed'){year='';scope='all'}
 if(v==='albums'&&!['album','place','person'].includes(view))directory='all'
 if(v==='search')keyword=id
 view=v;detail=id;mode='all';render();scrollTo(0,0);measureScroll();lastY=0;stamp=performance.now()
 commitPage(!wasLight)
 if(snapshot){coverFlight(snapshot);return}
 animatePart(main,[{opacity:.58,transform:'translateY(7px)'},{opacity:1,transform:'none'}],245)
}

function pickBar(){
 const box=$('#pickBar'),n=selection.size
 box.hidden=!choosing
 if(!choosing){box.innerHTML='';return}
 let canCompare=n===2&&[...selection].every(id=>!byID(id).dur)
 box.innerHTML='<strong>Выбрано '+n+'</strong>'+btn('pickAll',list.every(x=>selection.has(x.id))?'Снять':'Все','action')+(n?circ('multiHeart','heart','В избранное')+btn('batch',icon('plus')+'Подборка','primary'):'')+(canCompare?circ('compareChosen','compare','Сравнить два фото'):'')+circ('pick','x','Отменить выбор')
}
function endPick(){selection.clear();choosing=false;render()}
function batch(){
 sheet('Добавить в подборку','<p class="muted">'+count([...selection].map(byID))+'</p>'+custom.map(s=>btn('batchAdd:'+s.id,icon('sets')+'<span>'+esc(s.title)+'</span>'+icon('plus'),'option')).join('')+'<form id="batch"><input required maxlength="42" placeholder="Новая подборка" aria-label="Название"><button class="primary">Создать</button></form>')
 $('#batch').onsubmit=e=>{
 e.preventDefault();const title=$('#batch input').value.trim()
 if(!title)return
 const id='c'+Date.now();custom.unshift({id,title,ids:[]});dispatch('batchAdd:'+id)
 }
}
function info(){
 const x=viewer.items[viewer.i],g=group(x)
 $('video',screenBox)?.pause()
 sheet('О кадре','<div class="meta">'+picture(x.id)+'<div><strong>'+esc(x.label)+'</strong><small>'+date(g)+' · '+g.place+'</small><small>'+(x.dur?'Видео · '+time(x.dur)+' · Без звука':'Фото · Unsplash')+' · <a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.by)+'</a></small></div></div><form id="storyNote" class="vertical"><label>Кто в кадре<input id="names" maxlength="120" placeholder="Мама, Миша, дедушка" value="'+esc((people[x.id]||[]).join(', '))+'"></label><label>Подпись<textarea id="note" maxlength="300" placeholder="Что происходило за кадром?">'+esc(notes[x.id]||'')+'</textarea></label><div class="row endForm">'+btn('toAlbum:'+g.id,'В альбом','action')+'<button class="primary">Сохранить</button></div></form><small>Записи останутся в этом браузере. Искать можно по имени и по словам из подписи.</small>')
 $('#storyNote').onsubmit=e=>{
 e.preventDefault()
 const input=$('#names').value.split(',').map(w=>w.trim()).filter(Boolean)
 people[x.id]=unique(input.map(n=>peopleNames().find(old=>norm(old)===norm(n))||n))
 notes[x.id]=$('#note').value.trim()
 storage.put('people',people);storage.put('notes',notes)
 redrawCaption()
 panel.close()
 }
}
function covers(id){
 const g=albums[id]
 sheet('Обложка альбома','<p class="muted">'+g.name+'</p><div class="coverGrid">'+g.items.filter(x=>!x.dur).map(x=>btn('setCover:'+id+':'+x.id,picture(x.id),x.id===g.cover?'on':'',x.label)).join('')+'</div>'+btn('setCover:'+id+':reset','Вернуть исходную обложку','action'))
}
function ruleItems(s){
 const [y,t,k,flag]=s.rule
 return all.filter(x=>group(x).date.startsWith(y)&&(!t||group(x).tags.includes(t))&&(!k||(k==='video'?x.dur:!x.dur))&&(!flag||favorites.has(x.id)))
}
function smart(id){
 const prev=rules.find(c=>c.id===id),r=prev?.rule||['','','',false]
 const field=(label,name,opts,value)=>'<label>'+label+'<select id="'+name+'">'+opts.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
 sheet('Умная подборка','<p class="muted">Содержимое обновится само, когда изменится избранное или условия.</p><form class="vertical" id="smart"><input maxlength="42" required id="rname" placeholder="Название подборки" value="'+esc(prev?.title||'')+'">'+field('Год','ry',[['','Любой'],...years.map(x=>[x,x])],r[0])+field('Тема','rt',[['','Все темы'],...allTags().map(x=>[x,x])],r[1])+field('Материалы','rk',[['','Фото и видео'],['photo','Только фото'],['video','Только видео']],r[2])+'<label class="check"><input type="checkbox" id="rf" '+(r[3]?'checked':'')+'>Только избранное</label><div class="row endForm"><small id="estimate"></small><button class="primary">Сохранить</button></div></form>'+(prev?btn('removeSmart:'+id,'Удалить подборку','action'):''))
 const read=()=>[$('#ry').value||'',$('#rt').value||'',$('#rk').value||'',!!$('#rf').checked]
 const update=()=>$('#estimate').textContent=count(ruleItems({rule:read()}))||'Пока нет совпадений'
 $('#smart').onchange=update;update()
 $('#smart').onsubmit=e=>{
 e.preventDefault();let title=$('#rname').value.trim()
 if(!title)return
 const item={id:id||'r'+Date.now(),title,rule:read()}
 if(prev)Object.assign(prev,item);else rules.unshift(item)
 storage.put('rules',rules);panel.close();go('set',item.id)
 }
}
function shuffle(arr){
 const copy=[...arr]
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy
}
function remember(v,x){
 if(v.story&&!v.loop&&v.items.length>1)storage.put('resume',{ids:v.items.map(y=>y.id),i:v.i})
}
function resume(){
 const r=storage.get('resume',null)
 if(r)openViewer(r.ids.map(byID),r.i,true)
}
function recap(){
 sheet('Год в кадрах','<p class="muted">По три фотографии и одному ролику из каждого события, в порядке съёмки.</p>'+years.map(y=>{
 const gs=albums.filter(g=>g.date.startsWith(y))
 return btn('yearFilm:'+y,picture(gs[0].cover)+'<span>'+y+'<small>'+gs.length*3+' фото · '+gs.length+' видео</small></span>'+icon('play'),'rowbtn')
 }).join(''))
}
function yearFilm(y){
 const highlights=albums.filter(g=>g.date.startsWith(y)).reverse().flatMap(g=>{
 let pictures=unique([byID(g.cover),...g.items.filter(x=>!x.dur&&favorites.has(x.id)),g.items[0],g.items[6],g.items[12]]).slice(0,3)
 return [...pictures,g.items.find(x=>x.dur)]
 })
 openViewer(highlights,0,true)
}
const paceButtons=()=>segments('speed',[[3,'3 с'],[5,'5 с'],[8,'8 с'],[12,'12 с']],speed)
function pace(){
 viewer.paused=true;$('video',screenBox)?.pause();updatePause()
 sheet('Время на кадр','<p class="muted">Ролики воспроизводятся целиком.</p>'+paceButtons()+'<div class="endForm">'+btn('restartPlay',icon('play')+'Продолжить','primary')+'</div>')
}
let frameSet='all',mix=true
function framePanel(){
 if(frameSet.startsWith('s')&&!collections().find(s=>s.id===frameSet.slice(1)))frameSet='all'
 sheet('Фоторамка','<p>Фотографии будут сменять друг друга по кругу.</p><label>Источник<select id="frameSource">'+[['all','Все фото'],['fav','Избранное'],...albums.map(g=>[String(g.id),g.name]),...collections().filter(s=>s.id!=='fav').map(s=>['s'+s.id,s.title])].map(([k,n])=>'<option value="'+k+'" '+(frameSet===k?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label><p class="muted">Время на кадр</p>'+paceButtons()+'<div class="row setting">Вперемешку'+btn('mix','<i></i>','switch '+(mix?'on':''),'Перемешать')+'</div><div class="row endForm"><small id="frameTotal"></small>'+btn('startFrame',icon('play')+'Запустить','primary')+'</div>')
 $('#frameSource').onchange=e=>{frameSet=e.target.value;frameTotal()}
 frameTotal()
}
function framePhotos(){
 let items=frameSet==='all'?all:frameSet==='fav'?all.filter(x=>favorites.has(x.id)):frameSet.startsWith('s')?collections().find(s=>s.id===frameSet.slice(1))?.items:albums[+frameSet]?.items
 return (items||[]).filter(x=>!x.dur)
}
function frameTotal(){
 const n=framePhotos().length
 $('#frameTotal').textContent=n?n+' фото':'Здесь нет фотографий'
 $('[data-do="startFrame"]').disabled=!n
}
let pair=['3','18'],side=0
function compare(){
 let [a,b]=pair.map(byID)
 sheet('Два кадра','<div class="compare"><img src="'+full(b)+'" alt="'+b.label+'"><img class="first" src="'+full(a)+'" alt="'+a.label+'"><div class="divider"><i>'+icon('compare')+'</i></div><input id="split" type="range" min="0" max="100" value="50" aria-label="Граница между фотографиями"></div><div class="row pair">'+[a,b].map((x,i)=>btn('swap:'+i,picture(x.id)+'<span>'+x.label+'<small>'+date(group(x))+'</small></span>'+icon('edit'),'rowbtn')).join('')+'</div><p class="muted">Потяните за разделитель. Нажмите на подпись, чтобы заменить снимок.</p>'+btn('flip',icon('shuffle')+'Поменять местами','action'))
 $('#split').oninput=e=>$('.compare').style.setProperty('--split',e.target.value+'%')
}
function swap(){
 sheet('Выберите фотографию',back('compare','К сравнению')+albums.map(g=>'<h3>'+g.name+'</h3><div class="coverGrid">'+g.items.filter(x=>!x.dur&&x.id!==pair[1-side]).map(x=>btn('replace:'+x.id,picture(x.id),x.id===pair[side]?'on':'',x.label)).join('')+'</div>').join(''))
}
let game
function quiz(){
 game={rounds:shuffle(albums).slice(0,5),idx:0,score:0}
 question()
}
function question(){
 const g=game.rounds[game.idx]
 if(!g){
 const record=Math.max(storage.get('record',0),game.score)
 storage.put('record',record)
 sheet('Семейный вечер','<div class="finish">'+icon('spark')+'<h2>'+game.score+' из 5</h2><p>Ваш рекорд — '+record+' из 5</p>'+btn('quiz','Сыграть ещё раз','primary')+'</div>')
 return
 }
 const choices=shuffle([g,...shuffle(albums.filter(a=>a!==g)).slice(0,2)]),x=shuffle(g.items.filter(x=>!x.dur&&x.id!==g.cover))[0]
 sheet('Угадай событие','<small>Кадр '+(game.idx+1)+' из 5</small><img class="quiz" src="'+full(x)+'" alt="Снимок из семейного архива">'+choices.map(a=>btn('guess:'+a.id,a.name,'option answer')).join('')+'<div class="row" id="answer"></div>')
}
function guess(id){
 const g=game.rounds[game.idx],right=g.id===+id
 if(right)game.score++
 $$('.answer').forEach(b=>{
 b.disabled=true
 if(b.dataset.do==='guess:'+g.id){b.classList.add('correct');b.innerHTML+=icon('check')}
 else if(b.dataset.do==='guess:'+id){b.classList.add('wrong');b.innerHTML+=icon('x')}
 })
 $('#answer').innerHTML='<span>'+(right?'Верно!':'Другой альбом')+'</span>'+btn('nextRound',game.idx===4?'Результат':'Дальше','primary')
}
function ideas(){
 sheet('Для вас',activities.map(([a,x,i,name,tag])=>btn(a,picture(x)+'<span>'+name+'<small>'+tag+'</small></span>'+icon(i),'rowbtn')).join('')+'<div class="sep"></div>'+
 [['journal','edit','Подписи'],['people','person','Люди'],['calendar','calendar','Фотокалендарь'],['places','pin','Места'],['random','shuffle','Случайная история']].map(([a,i,t])=>btn(a==='journal'?'go:journal':a,icon(i)+t,'option')).join(''))
}
function familyMenu(el){
 showPop(el,'<small>Семейный альбом<br>'+count(all)+'</small><div class="sep"></div>'+
 [['backup','edit','Подписи'],['go:recent','clock','Недавние'],['ideas','spark','Для вас'],['rotate',running?'pause':'play',running?'Остановить смену обложек':'Автосмена обложек'],['customize','tune','Настроить обзор'],['demo','info','О демоальбоме']].map(([a,i,t])=>btn(a,icon(i)+t)).join(''))
}
function dispatch(action,el){
 const [a,id,key]=action.split(':')
 if(a!=='menu'&&!['dates','layout'].includes(a))pop.innerHTML=''
 if(detailEvent(a,id,el))return
 switch(a){
 case 'review':review();return
 case 'try':tryFeature(id);return
 case 'summary':summary();return
 case 'copy':copyReview();return
 case 'menu':familyMenu(el);return
 case 'autoplay':setRotation(!running);return
 case 'rotate':if(view!=='home')go('home');setRotation(!running);return
 case 'shift':{
  const b=$('#belt-'+id)
  b.scrollBy({left:+key*(b.firstElementChild.offsetWidth+parseFloat(getComputedStyle(b).columnGap))*Math.max(1,Math.round(b.clientWidth/b.firstElementChild.offsetWidth)),behavior:reduceMotion()?'instant':'smooth'});return}
 case 'customize':customize();return
 case 'hide':case 'move':case 'resetHome':{
  if(a==='hide')hidden=hidden.includes(id)?hidden.filter(x=>x!==id):[...hidden,id]
  if(a==='move'){let j=order.indexOf(id);order.splice(j,1);order.splice(j+(+key),0,id)}
  if(a==='resetHome'){order=Object.keys(sectionNames);hidden=[]}
  storage.put('hidden',hidden);storage.put('sections',order);if(view==='home')render();customize();return}
 case 'ideas':ideas();return
 case 'frame':framePanel();return
 case 'recap':recap();return
 case 'yearFilm':panel.close();yearFilm(id);return
 case 'pace':pace();return
 case 'speed':speed=+id;storage.put('pace',speed);$('.segments',panel).outerHTML=paceButtons();return
 case 'restartPlay':panel.close();if(viewer.paused)togglePlay();return
 case 'mix':mix=!mix;el.classList.toggle('on',mix);return
 case 'startFrame':{
  const photos=framePhotos();if(!photos.length)return
  panel.close();openViewer(mix?shuffle(photos):photos,0,true,true);return}
 case 'quiz':quiz();return
 case 'guess':guess(id);return
 case 'nextRound':game.idx++;question();return
 case 'compare':compare();return
 case 'flip':pair.reverse();compare();return
 case 'swap':side=+id;swap();return
 case 'replace':pair[side]=id;compare();return
 case 'resume':resume();return
 case 'forget':storage.put('resume',null);render();return
 case 'film':{const videos=all.filter(x=>x.dur);openViewer(videos,videos.indexOf(byID(id)));return}
 case 'people':case 'places':panel.close();go('albums');directory=a==='people'?'person':'place';render();return
 case 'calendar':panel.close();go('feed');scope='days';year='';render();return
 case 'scope':scope=id;mode='all';year=id==='years'?'':year;endPick();return
 case 'year':year=id;scope='months';render();scrollTo(0,0);return
 case 'filterYear':year=id;endPick();return
 case 'month':scope='all';render();$('#date'+id)?.scrollIntoView();return
 case 'dates':showPop(el,'<small>Перейти к событию</small>'+albums.filter(g=>g.date.startsWith(year)).map(g=>btn('date:'+g.id,icon('calendar')+month(g))).join(''));return
 case 'dir':directory=id;render();revealGrid();return
 case 'person':go('person',peopleNames()[+id]);return
 case 'place':go('place',unique(albums.map(g=>g.place))[+id]);return
 case 'about':info();return
 case 'cover':covers(id);return
 case 'setCover':{
  if(key==='reset')delete coverPrefs[id];else coverPrefs[id]=key
  storage.put('covers',coverPrefs);albums[id].cover=coverPrefs[id]||baseCovers[id]
  panel.close();render();notify('Обложка обновлена');return}
 case 'pick':if(choosing)endPick();else{choosing=true;render()}return
 case 'select':
  if(selection.has(id))selection.delete(id);else selection.add(id)
  el.closest('article').classList.toggle('checked',selection.has(id));$('.checker',el).innerHTML=selection.has(id)?icon('check'):''
  pickBar();return
 case 'pickAll':if(list.every(x=>selection.has(x.id)))list.forEach(x=>selection.delete(x.id));else list.forEach(x=>selection.add(x.id));render();return
 case 'multiHeart':selection.forEach(id=>favorites.add(id));storage.put('hearts',[...favorites]);endPick();notify('Добавлено в избранное');return
 case 'compareChosen':pair=[...selection];compare();return
 case 'batch':batch();return
 case 'batchAdd':{
  const s=custom.find(c=>c.id===id);s.ids=unique([...s.ids,...selection])
  storage.put('sets',custom);panel.close();endPick();notify('Добавлено в «'+s.title+'»');return}
 case 'smart':smart(id);return
 case 'removeSmart':sheet('Удалить подборку?','<p>Фотографии и видео останутся в медиатеке.</p>'+btn('confirmSmart:'+id,'Удалить','primary'));return
 case 'confirmSmart':rules=rules.filter(s=>s.id!==id);storage.put('rules',rules);panel.close();go('sets');return
 case 'backAlbum':returnToList();return
 case 'foundAlbum':panel.close();go('album',id);return
 }
 baseDispatch(action,el)
}
const optionsReview=[
 ['Порядок разделов','Меняйте главную и скрывайте лишнее.','customize'],
 ['Шкала времени','Переходите от года к месяцу и снимкам.','years'],
 ['Фотокалендарь','На днях съёмки видны миниатюры.','calendar'],
 ['Люди','Собирайте все кадры с близким человеком.','people'],
 ['Места','События в одном месте собраны вместе.','places'],
 ['Подписи к кадрам','Добавляйте имена и ищите по тексту.','note'],
 ['Своя обложка','Выбирайте главное фото события.','poster'],
 ['Групповой выбор','Отмечайте сразу несколько фото и видео.','multi'],
 ['Умные подборки','Задайте год, тему, тип и избранное.','smart'],
 ['Два кадра','Сравнивайте фото с помощью ползунка.','compare'],
 ['Год в кадрах','Смотрите короткий фильм из событий года.','recap'],
 ['Семейная викторина','Угадайте событие по случайному фото.','quiz'],
 ['Фоторамка','Меняйте скорость и порядок показа.','frame'],
 ['Продолжение истории','Закройте показ и продолжите с главной.','continue']
]
const marks=storage.get('newsroomDecisions',{}),marksList=['Решить позже','Оставить','Доработать','Убрать']
function markChoice(i){
 return '<select class="choice choice'+(marks[i]||0)+'" aria-label="'+esc(optionsReview[i][0])+'" data-mark="'+i+'">'+marksList.map((d,j)=>'<option value="'+j+'" '+(j===(marks[i]||0)?'selected':'')+'>'+d+'</option>').join('')+'</select>'
}
function review(){
 sheet('Что оставить','<p class="muted">Пробуйте функции и отмечайте решения. Список доступен в разделе «О демоальбоме» через меню «Ещё».</p><div class="reviewList">'+optionsReview.map(([name,text,a],i)=>'<div class="row decision">'+btn('try:'+a,'<span>'+name+icon('next')+'</span><small>'+text+'</small>','inspect')+markChoice(i)+'</div>').join('')+'</div><div class="reviewFoot"><textarea id="thoughts" placeholder="Что ещё добавить или изменить?" aria-label="Ваши идеи" maxlength="2000"></textarea><div class="row"><small id="markCount"></small>'+btn('summary','Итоги отбора','primary')+'</div></div>')
 $('#thoughts').value=storage.get('thoughts','')
 $('#thoughts').oninput=e=>storage.put('thoughts',e.target.value)
 const total=()=>$('#markCount').textContent='Отмечено '+Object.values(marks).filter(Boolean).length+' из '+optionsReview.length
 total()
 $$('.choice').forEach(s=>s.onchange=e=>{
  const i=Number(s.dataset.mark);marks[i]=+e.target.value
  s.className='choice choice'+marks[i];storage.put('newsroomDecisions',marks);total()
 })
}
function tryFeature(a){
 panel.close()
 if(a==='note'){go('album','0');openViewer(list,0);info();return}
 if(a==='poster'){go('album','0');covers('0');return}
 if(a==='multi'){go('feed');dispatch('pick');return}
 if(a==='years'){go('feed');dispatch('scope:years');return}
 if(a==='continue'){go('home');dispatch('story:0');return}
 if(a==='customize')go('home')
 if(a==='smart')go('sets')
 dispatch(a)
}
function summary(){
 const lines=['Семейный альбом']
 for(const n of [1,2,3,0]){
  const group=optionsReview.filter((_,i)=>(marks[i]||0)===n)
  if(group.length)lines.push('',marksList[n],...group.map(([name])=>'• '+name))
 }
 const thoughts=storage.get('thoughts','').trim()
 if(thoughts)lines.push('','Идеи',thoughts)
 sheet('Итоги отбора','<textarea readonly id="summaryText" aria-label="Список решений"></textarea><div class="row endForm">'+btn('review','К списку','action')+btn('copy','Скопировать','primary')+'</div><small id="copyStatus" role="status"></small>')
 $('#summaryText').value=lines.join('\n')
}
async function copyReview(){
 const t=$('#summaryText'),status=$('#copyStatus')
 t.focus();t.select()
 let ok=false
 try{await navigator.clipboard.writeText(t.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
 status.textContent=ok?'Список скопирован.':'Текст выделен. Скопируйте его через меню браузера.'
}

/* The photograph is the starting point for navigation and captions. */
const reduceMotion=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const ratios={"0": 1.500366, "1": 1.500682, "102": 1.500682, "104": 1.500682, "108": 1.333333, "111": 1.500682, "113": 0.666923, "114": 0.666923, "115": 0.67, "116": 0.666923, "118": 0.666923, "12": 1.506849, "120": 0.668462, "122": 1.500682, "124": 1.333333, "125": 0.67, "130": 0.666923, "131": 1.333333, "132": 1.551481, "134": 0.666923, "138": 1.496599, "139": 1.498801, "14": 1.399491, "143": 0.666923, "144": 1.309524, "147": 0.666923, "148": 1.495215, "149": 0.667692, "151": 0.666923, "153": 0.666923, "154": 0.666923, "155": 0.666923, "156": 1.498638, "158": 1.498638, "16": 1.77706, "161": 1.498638, "163": 0.666923, "164": 1.500682, "166": 1.500682, "169": 0.666923, "17": 1.504788, "174": 0.8, "175": 0.841538, "176": 1.500682, "178": 0.706154, "18": 1.495982, "180": 1.500682, "181": 1.500682, "182": 1.333333, "183": 1.092354, "185": 0.666923, "187": 1.333333, "189": 1.500682, "190": 0.667692, "191": 1.274623, "193": 0.75, "195": 0.666923, "2": 1.500366, "205": 0.666923, "206": 1.77706, "207": 1.500682, "208": 1.388889, "209": 1.500682, "21": 0.8, "210": 1.504788, "212": 1.498638, "214": 1.506849, "215": 0.666923, "219": 1.25, "224": 0.75, "225": 0.666923, "226": 0.666923, "230": 0.662308, "231": 0.637692, "232": 1.498638, "233": 0.75, "234": 0.696923, "235": 1.498801, "236": 1.500682, "237": 1.77706, "239": 1.500682, "240": 1.500682, "245": 1.500682, "250": 1.500682, "251": 1.498638, "252": 1.500682, "253": 1.333333, "256": 0.75, "258": 0.75, "264": 1.500682, "266": 1.498638, "268": 1.77706, "270": 1.77706, "275": 0.8, "276": 0.666923, "277": 0.75, "278": 0.666923, "279": 0.665385, "281": 1.500682, "282": 1.500682, "283": 0.666923, "285": 0.678462, "286": 1.500682, "288": 1.498638, "29": 0.8, "290": 1.500682, "291": 1.500682, "293": 1.500682, "294": 1.500682, "296": 0.714615, "299": 0.696923, "3": 1.500682, "300": 1.500682, "301": 0.667692, "302": 1.724138, "303": 0.666923, "304": 0.666923, "305": 0.666923, "307": 0.8, "309": 1.498638, "31": 0.666923, "311": 1.333333, "40": 0.8, "41": 0.75, "42": 0.666923, "43": 0.666923, "44": 1.298668, "46": 0.75, "47": 1.500682, "48": 1.500682, "51": 0.663077, "53": 1.500682, "6": 0.666923, "60": 1.500682, "61": 1.500682, "62": 0.681538, "65": 0.666923, "68": 1.500682, "7": 1.500682, "81": 1.500682, "84": 1.333333, "85": 1.500682, "87": 1.500682, "88": 0.666923, "90": 1.5006, "91": 0.8, "93": 1.500682, "97": 0.75, "98": 0.75, "99": 1.500682, "v114": 1.777778, "v1692": 1.777778, "v22730": 1.777778, "v2707": 1.777778, "v3009": 1.777778, "v3311": 1.777778, "v3338": 1.777778, "v3352": 0.5625, "v3469": 1.777778, "v4064": 1.777778, "v40647": 1.777778, "v4132": 1.777778, "v4145": 1.777778, "v4167": 1.777778, "v43141": 1.777778, "v43148": 1.777778, "v4348": 1.777778, "v4353": 1.777778, "v43925": 1.777778, "v44496": 1.777778, "v44579": 1.777778, "v48264": 1.777778, "v50032": 1.777778, "v50037": 1.777778, "v50051": 1.777778, "v51057": 1.777778, "v5110": 1.777778, "v5111": 1.777778, "v513": 1.777778, "v51689": 1.777778}
const easePhoto='cubic-bezier(.21,.76,.19,1)'
function animatePart(node,frames,time,delay=0){
 if(!node?.animate||reduceMotion())return null
 return node.animate(frames,{duration:time,delay,easing:easePhoto,fill:'backwards'})
}
function photoOrigin(x){
 return $('button[data-do="show:'+x.id+'"] img',main)||$('button[data-do="film:'+x.id+'"] img',main)
}
function centerPoint(el){const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function thumbTransform(pic,origin){
 if(!origin?.isConnected||!pic)return null
 const a=origin.getBoundingClientRect(),b=pic.getBoundingClientRect()
 if(!a.width||!a.height||!b.width||!b.height||a.bottom<0||a.top>=innerHeight||a.right<=0||a.left>=innerWidth)return null
 const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2
 const sc=Math.max(a.width/b.width,a.height/b.height)
 const px=Math.max(0,(b.width-a.width/sc)/2),py=Math.max(0,(b.height-a.height/sc)/2)
 return {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+sc+')',clipPath:'inset('+py+'px '+px+'px round '+(12/sc)+'px)'}
}
function motionBase(){return {transform:'translate3d(0px,0px,0px) scale(1)',clipPath:'inset(0px 0px round '+(innerWidth<660?4:15)+'px)'}}
function sizePicture(){
 let p=$('.framed'),s=$('.photoZone')
 if(!p||!s||!viewer||viewer.story)return
 const ratio=ratios[viewer.items[viewer.i].id]||1.5
 const w=Math.min(s.clientWidth||innerWidth,(s.clientHeight||innerHeight*.7)*ratio)
 p.style.width=w+'px';p.style.height=(w/ratio)+'px'
}
function fitLightbox(){
 if(!viewer||viewer.story)return
 sizePicture();alignStrip(false)
}
window.addEventListener('resize',fitLightbox)
function alignStrip(moving){
 const wrap=$('.filmStrip'),now=$('.filmStrip .current')
 if(!now||!wrap)return
 const dest=now.offsetLeft+now.offsetWidth/2-wrap.clientWidth/2
 if(moving&&wrap.scrollTo&&!reduceMotion())wrap.scrollTo({left:dest,behavior:reduceMotion()?'instant':'smooth'})
 else wrap.scrollLeft=dest
}
function buildStrip(items){
 return items.map((x,k)=>btn('jump:'+k,'<img draggable="false" loading="lazy" alt="" src="'+thumb(x)+'">'+(x.dur?icon('play'):''),'filmItem',(k+1)+' · '+x.label)).join('')
}
function captionLine(x){
 const s=notes[x.id]||''
 const label=s?'Изменить подпись':'Добавить подпись'
 return btn('caption','<strong>'+esc(s||x.label)+'</strong>'+icon('edit'),'editLine '+(s?'written':'barren'),label+' · '+(s||x.label))
}
function redrawCaption(){
 if(!viewer)return
 const cap=$('.underPhoto')
 if(cap){let x=viewer.items[viewer.i];cap.innerHTML=notes[x.id]?.trim()?captionLine(x):'';setFootprint(x)}
}
function normalStage(){
 return '<div class="photoPaper"></div><div class="photoLayer"><div class="photoTop"></div><div class="photoStage"><div class="photoZone"></div>'+circ('prev','prev','Предыдущий кадр','photoPrev')+circ('next','next','Следующий кадр','photoNext')+'</div><div class="photoFoot"><div class="underPhoto caption" aria-live="polite"></div><div class="filmStrip" aria-label="Кадры"></div></div></div><div id="savedLine" role="status" hidden></div>'
}
function viewPhoto(){
 const v=viewer,x=v.items[v.i],g=group(x),start=v.oldIndex==null
 if(v.closing)return
 const stripMode=!!v.fromStrip;v.fromStrip=false;clearScrubbing()
 const was=v.oldIndex
 stopTracking()
 if(start){
  screenBox.className='photoScope'
  screenBox.innerHTML=normalStage()
  $('.filmStrip').innerHTML=v.items.length>1?buildStrip(v.items):''
  if(v.items.length===1)$$('.photoStage>.circle,.filmStrip').forEach(n=>n.hidden=true)
  screenBox.focus({preventScroll:true})
 }
 clearTimeout(savedTimer);$('#savedLine').hidden=true
 const direction=v.dir||(v.i>was?1:-1)
 v.dir=0;v.oldIndex=v.i;v.scale=1;v.x=0;v.y=0
 screenBox.style.removeProperty('--chrome');screenBox.classList.remove('pullDown');$('.photoPaper').style.removeProperty('opacity')
 const frame=$('.photoZone'),prior=$('.framed',frame)
 $('.photoTop').innerHTML='<div class="barLeft">'+circ('exit','x','Закрыть')+btn('toAlbum:'+g.id,esc(g.name),'albumJump')+'</div>'+
 btn('toAlbum:'+g.id,'<b>'+date(g)+'</b><small>'+g.place+' · '+(v.i+1)+' из '+v.items.length+'</small>','placeDate','К альбому «'+g.name+'»')+
 '<div class="barRight">'+like(x,true)+circ('about','info','О кадре')+circ('photoMore','more','Ещё')+'</div>'
 redrawCaption()
 const oldTile=$('.filmItem.current')
 if(oldTile){oldTile.classList.remove('current');oldTile.removeAttribute('aria-current')}
 const slot=$('.filmItem[data-do="jump:'+v.i+'"]')
 if(slot){slot.classList.add('current');slot.setAttribute('aria-current','true');alignStrip(!start)}
 const tile=photoOrigin(x)
 const box=document.createElement('div');box.className='framed'
 box.dataset.file=x.id;box.style.backgroundImage='url("'+rough(x.id)+'")';box.style.backgroundSize='cover'
 box.innerHTML=x.dur?'<video playsinline muted controls preload="auto" poster="'+full(x)+'" aria-label="'+esc(x.label)+'" src="'+asset('m/'+x.id+'.mp4')+'"></video>':
 '<img class="previewPrint" alt="" src="'+thumb(x)+'"><img class="mainPrint" decoding="async" fetchpriority="high" draggable="false" src="'+full(x)+'" alt="'+esc(x.label)+'">'
 if(prior){
  prior.className='oldFrame'
  let last=$('video',prior);if(last)last.pause()
  const trans=getComputedSafe(prior)
  const leave=stripMode?null:animatePart(prior,[{opacity:1,transform:trans},{opacity:0,transform:'translateX('+(-direction*18)+'%) scale(.98)'}],205)
  if(leave)leave.finished.then(()=>prior.remove(),()=>prior.remove());else prior.remove()
 }
 frame.appendChild(box)
 sizePicture()
 const clip=$('video',box)
 if(clip){
  clip.onerror=()=>{if(box.isConnected)box.innerHTML='<p class="clipError">Не удалось открыть видео</p>'}
  clip.play().catch(()=>{})
 }else{
  const img=$('.mainPrint',box),low=$('.previewPrint',box)
  handleSharp(img,low)
 }
 if(start){
  animatePart($('.photoPaper'),[{opacity:0},{opacity:1}],260)
  const a=thumbTransform(box,tile)
  v.flight=animatePart(box,[a||{opacity:0,transform:'scale(.965)'},motionBase()],a?385:230)
 }else if(stripMode){
  v.flight=animatePart(box,[{opacity:.92},{opacity:1}],135)
 }else{
  v.flight=animatePart(box,[{transform:'translate3d('+direction*13+'%,0,0) scale(.988)',opacity:.12},{transform:'translate3d(0%,0,0) scale(1)',opacity:1}],275)
 }
 sceneLight(x.id);textInSequence(v,start,stripMode);wakeControls()
 for(const j of [-1,1]){
  const buddy=v.items[v.i+j]
  if(buddy&&!buddy.dur&&!saveData()){let pre=new Image();pre.fetchPriority='low';pre.src=full(buddy)}
 }
}
function getComputedSafe(el){return window.getComputedStyle?.(el)?.transform||el.style.transform||'none'}
function dismissPhoto(){
 const v=viewer;if(!v||v.closing)return
 if(v.story){closeViewer();return}
 const x=v.items[v.i],card=photoOrigin(x),box=$('.framed')
 stageUnderlay(x,v)
 if(!box||document.fullscreenElement||reduceMotion()||!box.animate){closeViewer();return}
 v.closing=true;stopTracking();box.style.pointerEvents='none'
 const from=getComputedSafe(box)
 v.flight?.cancel()
 $('video',box)?.pause()
 const back=thumbTransform(box,card)
 const to=back||{transform:'translate3d(0,16px,0) scale(.96)',opacity:0}
 const duration=back?285:175
 animatePart($('.photoPaper'),[{opacity:getComputedStyle($('.photoPaper')).opacity},{opacity:0}],duration)
 for(const item of $$('.photoTop,.photoFoot,.photoStage>.circle,#savedLine')){item.style.opacity='0';item.style.visibility='hidden'}
 const out=animatePart(box,[{...motionBase(),transform:from},to],duration)
 const finish=()=>{if(viewer===v)closeViewer()}
 if(out)out.finished.then(finish,finish);else finish()
}
function cleanMode(){
 if(!viewer||viewer.story||viewer.closing)return
 const r=$('.framed')?.getBoundingClientRect()
 const clean=screenBox.classList.toggle('uncluttered')
 for(const node of $$('.photoFoot,.photoTop,.photoStage>.circle'))node.inert=clean
 if(clean)screenBox.focus({preventScroll:true})
 sizePicture()
 const b=$('.framed').getBoundingClientRect()
 if(r&&b.width&&b.height&&viewer.scale===1){
  const dy=(r.top+r.height/2)-(b.top+b.height/2)
  viewer.flight=animatePart($('.framed'),[{transform:'translateY('+dy+'px) scale('+r.width/b.width+')'},{transform:'none'}],245)
 }
}
function zoomPicture(e){
 const v=viewer,box=$('.framed')
 if(!v||!box||v.items[v.i].dur)return
 if(v.flight?.playState==='running')v.flight.finish()
 const [cx,cy]=centerPoint(box)
 if(v.scale>1){v.scale=1;v.x=0;v.y=0}
 else{v.scale=2.4;v.x=e?(cx-e.clientX)*1.4:0;v.y=e?(cy-e.clientY)*1.4:0}
 placeZoom(true)
}
function placeZoom(animated){
 const v=viewer,box=$('.framed');if(!v||!box)return
 const limX=(v.scale-1)*box.offsetWidth/2,limY=(v.scale-1)*box.offsetHeight/2
 const from=getComputedSafe(box)
 v.x=Math.min(limX,Math.max(-limX,v.x));v.y=Math.min(limY,Math.max(-limY,v.y))
 box.style.transform='translate3d('+v.x+'px,'+v.y+'px,0) scale('+v.scale+')'
 box.classList.toggle('magnified',v.scale>1)
 if(animated)v.flight=animatePart(box,[{transform:from},{transform:box.style.transform}],250)
}
function viewerTools(){
 const v=viewer,x=v.items[v.i]
 $('video',screenBox)?.pause()
 sheet('Действия',btn('caption',icon('edit')+(notes[x.id]?'Изменить подпись':'Добавить подпись'),'option')+
 btn('choose:'+x.id,icon('plus')+'Добавить в подборку','option')+
 (!x.dur?btn('zoom',icon('zoom')+(v.scale>1?'Вернуть масштаб':'Увеличить'),'option'):'')+
 btn('about',icon('info')+'О кадре','option')+
 btn('toAlbum:'+x.group,icon('albums')+'Открыть альбом','option')+
 btn('playHere',icon('play')+'Слайд-шоу отсюда','option')+
 (document.fullscreenEnabled?btn('full',icon('full')+'Во весь экран','option'):''))
}
function quickCaption(){
 const v=viewer,x=v.items[v.i],before=notes[x.id]||'';clearTimeout(savedTimer);$('#savedLine').hidden=true
 $('video',screenBox)?.pause()
 sheet('Подпись','<div class="quickMeta">'+picture(x.id)+'<div><b>'+esc(x.label)+'</b><small>'+date(group(x))+' · '+group(x).place+'</small></div></div>'+
 '<form class="vertical" id="quickCaption"><textarea id="captionText" rows="4" aria-label="Подпись к кадру" maxlength="300" placeholder="Что хочется запомнить?">'+esc(before)+'</textarea><div class="capCounts"><small>В этом браузере</small><small id="countChars"></small></div><div class="row">'+btn('closePanel','Отмена','action')+'<button type="submit" class="primary">Готово</button></div></form>')
 const field=$('#captionText')
 field.oninput=()=>$('#countChars').textContent=field.value.length+' / 300'
 field.oninput();field.focus();field.setSelectionRange?.(field.value.length,field.value.length)
 field.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter')$('#quickCaption').requestSubmit()}
 $('#quickCaption').onsubmit=e=>{
  e.preventDefault()
  const body=field.value.trim()
  if(before!==body){
   const saved=writeCaption(x,body)
   undoEdit={id:x.id,before}
   redrawCaption();panel.close()
   flashSaved(saved?(body?'Подпись сохранена':'Подпись удалена'):'Только до закрытия вкладки',true)
  }else panel.close()
 }
}
function writeCaption(x,body){
 if(body)notes[x.id]=body;else delete notes[x.id]
 return storage.put('notes',notes)
}
let savedTimer=0,undoEdit=null
function flashSaved(label,offer=false){
 const bar=$('#savedLine')
 if(!bar)return
 clearTimeout(savedTimer)
 bar.innerHTML=icon('check')+'<span>'+esc(label)+'</span>'+(offer?btn('undoNote','Отменить','undoNote'):'')
 bar.hidden=false
 savedTimer=setTimeout(()=>{bar.hidden=true},4500)
}
function restoreCaption(){
 if(!undoEdit)return
 const ok=writeCaption(byID(undoEdit.id),undoEdit.before);redrawCaption()
 undoEdit=null;flashSaved(ok?'Изменение отменено':'Только до закрытия вкладки')
}
function savedCaptions(){
 const entries=all.filter(x=>notes[x.id]?.trim()).map(x=>({id:x.id,caption:notes[x.id],label:x.label}))
 return {album:'Family-Album',version:1,entries}
}
function notesTools(){
 const total=savedCaptions().entries.length
 sheet('Подписи к кадрам','<p class="muted">С подписями — '+total+' из '+all.length+'. Текст хранится в этом браузере. Сохраните копию для переноса на другое устройство с таким же демоальбомом.</p>'+
 btn('go:journal',icon('edit')+'Посмотреть подписанные кадры','option')+
 btn('saveText',icon('down')+'Сохранить подписи в JSON','option')+
 btn('loadText',icon('up')+'Восстановить из JSON','option')+
 '<input type="file" accept="application/json,.json" hidden id="notesUpload"><p role="status" class="muted" id="backupResult"></p>')
 $('#notesUpload').onchange=async e=>{
  const f=e.target.files?.[0];if(!f)return
  const slot=$('#backupResult')
  try{
   if(f.size>600000)throw Error()
   const next=validateFile(JSON.parse(await f.text()))
   if(!slot.isConnected)return
   const conflicts=next.filter(({id,caption})=>notes[id]&&notes[id]!==caption).length
   if(!next.length){slot.textContent='Все эти подписи уже есть в альбоме.';return}
   sheet('Восстановить подписи?','<p>Новых подписей — '+(next.length-conflicts)+'. Изменённых — '+conflicts+'. Остальные останутся на месте.</p>'+
    '<div class="btns">'+btn('backup','Назад','bordered')+'<button type="button" class="primary" id="acceptFile">Восстановить</button></div>')
   $('#acceptFile').onclick=()=>{
    const patch={...notes};for(const {id,caption} of next)patch[id]=caption
    if(!storage.put('notes',patch)){sheet('Нет доступа к хранилищу','<p>Подписи остались без изменений. Проверьте настройки браузера.</p>');return}
    Object.assign(notes,patch);panel.close();render();notify('Подписи восстановлены')
   }
  }catch{slot.textContent='Не удалось прочитать подписи. Выберите JSON из этого демоальбома.'}
 }
}
function validateFile(data){
 if(data?.album!=='Family-Album'||data.version!==1||!Array.isArray(data.entries)||data.entries.length>all.length)throw Error()
 const seen=new Set()
 for(const r of data.entries){
  if(!r||typeof r.id!=='string'||!byID(r.id)||seen.has(r.id)||typeof r.caption!=='string'||r.caption.length>300||!r.caption.trim())throw Error()
  seen.add(r.id)
 }
 return data.entries.filter(r=>notes[r.id]!==r.caption)
}
function saveText(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(savedCaptions(),null,2)],{type:'application/json;charset=utf-8'}))
 a.download='family-captions.json';panel.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}


function readCaption(){
 const trigger=$('.editLine strong')
 const x=viewer.items[viewer.i]
 if(!notes[x.id]||!trigger||!trigger.clientHeight||trigger.scrollHeight<=trigger.clientHeight+1){quickCaption();return}
 $('video',screenBox)?.pause()
 sheet('Подпись','<div class="quickMeta">'+picture(x.id)+'<div><b>'+esc(x.label)+'</b><small>'+date(group(x))+' · '+group(x).place+'</small></div></div><p class="captionReading">'+esc(notes[x.id])+'</p><div class="row">'+btn('editCaption',icon('edit')+'Изменить','action')+btn('closePanel','Готово','primary')+'</div>')
}


let dragData=null,captionTap=null,lastTap=0
const pointers=new Map()
function stopTracking(){
 clearTimeout(captionTap);lastTap=0;dragData=null;pointers.clear()
}
function photoPointer(e){
 const v=viewer
 if(!v||v.story||v.closing||panel.open||!e.target.closest('.photoStage')||e.target.closest('button')||e.button>0)return
 const clip=e.target.closest('video')
 if(clip&&(e.clientY>clip.getBoundingClientRect().bottom-68||e.pointerType==='mouse'))return
 if(v.flight?.playState==='running')v.flight.finish()
 const stage=$('.photoStage')
 if(!clip)stage.setPointerCapture?.(e.pointerId)
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size===2){
  clearTimeout(captionTap);lastTap=0
  const [a,b]=[...pointers.values()]
  dragData={axis:'pinch',startDist:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),scale:v.scale}
  return
 }
 if(pointers.size>2)return
 dragData={t:performance.now(),sx:e.clientX,sy:e.clientY,dx:0,dy:0,x:v.x,y:v.y,axis:''}
}
function photoMove(e){
 const d=dragData,v=viewer;if(!d||!v||!pointers.has(e.pointerId))return
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 const box=$('.framed');if(!box)return
 if(d.axis==='pinch'){
  const [a,b]=[...pointers.values()]
  if(b){v.scale=Math.min(4,Math.max(1,d.scale*Math.hypot(b[0]-a[0],b[1]-a[1])/d.startDist));placeZoom(false)}
  return
 }
 d.dx=e.clientX-d.sx;d.dy=e.clientY-d.sy
 if(!d.axis&&Math.max(Math.abs(d.dx),Math.abs(d.dy))>7){
  clearTimeout(captionTap);lastTap=0
  d.axis=v.scale>1?'pan':Math.abs(d.dx)>Math.abs(d.dy)?'x':'y'
 }
 if(!d.axis)return
 if(d.axis==='pan'){v.x=d.x+d.dx;v.y=d.y+d.dy;placeZoom(false);return}
 if(reduceMotion())return
 if(d.axis==='x'){
  box.style.transform='translate3d('+d.dx*.78+'px,0,0)'
 }else{
  const fall=Math.max(0,d.dy),f=Math.min(1,fall/(innerHeight*.39))
  screenBox.classList.add('pullDown')
  box.style.transform='translate3d('+d.dx*.3+'px,'+(fall||d.dy*.14)+'px,0) scale('+(1-f*.22)+')'
  $('.photoPaper').style.opacity=1-f*.8
  screenBox.style.setProperty('--chrome',1-f)
 }
}
function photoRelease(e){
 const d=dragData,v=viewer
 if(!d||!v||!pointers.has(e.pointerId))return
 const abort=e.type==='pointercancel'
 const box=$('.framed')
 pointers.clear();dragData=null
 if(!box)return
 if(d.axis==='pinch'||d.axis==='pan'){if(v.scale<1.08){v.scale=1;placeZoom(true)}return}
 const elapsed=Math.max(1,performance.now()-d.t)
 if(!abort&&d.axis==='y'&&(d.dy>Math.min(124,innerHeight*.16)||(d.dy>42&&d.dy/elapsed>.67))){
  dismissPhoto();return
 }
 screenBox.classList.remove('pullDown')
 if(d.axis==='x'&&v.items.length>1&&!abort&&(Math.abs(d.dx)>=Math.min(innerWidth*.18,130)||(Math.abs(d.dx)>26&&Math.abs(d.dx)/elapsed>.5))){
  step(d.dx>0?-1:1);return
 }
 if(d.axis||abort){
  const paper=$('.photoPaper'),from=box.style.transform
  const alpha=paper.style.opacity||'1'
  screenBox.style.removeProperty('--chrome');paper.style.removeProperty('opacity')
  box.style.removeProperty('transform')
  animatePart(paper,[{opacity:alpha},{opacity:1}],200)
  if(from)v.flight=animatePart(box,[{transform:from},{transform:'none'}],265)
  return
 }
 const now=performance.now()
 if(v.items[v.i].dur||d.revealed)return
 if(lastTap&&now-lastTap<265){
  clearTimeout(captionTap);lastTap=0;zoomPicture(e)
 }else{
  lastTap=now;clearTimeout(captionTap)
  captionTap=setTimeout(()=>{lastTap=0;if(v===viewer&&!panel.open)cleanMode()},260)
 }
}
screenBox.addEventListener('pointerdown',photoPointer)
screenBox.addEventListener('pointermove',photoMove)
screenBox.addEventListener('pointerup',photoRelease)
screenBox.addEventListener('pointercancel',photoRelease)
function photoKeys(e){
 if(!viewer||viewer.story||panel.open||lock.open||e.altKey||e.metaKey||e.ctrlKey||viewer.closing)return
 if(e.key==='Tab'&&screenBox.classList.contains('uncluttered'))cleanMode()
 if(e.target.closest('video'))return
 const k=e.key.toLowerCase()
 if(k==='c'||k==='с'){e.preventDefault();quickCaption()}
 if(k==='z'||k==='я'){e.preventDefault();zoomPicture()}
 if(e.key===' '&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();cleanMode()}
}
document.addEventListener('keydown',photoKeys,true)
function detailEvent(a,id,el){
 if(viewer?.closing)return true
 if(a==='grid'){changeDensity(id);return true}
 if(a==='caption'){if(panel.open)quickCaption();else readCaption();return true}
 if(a==='editCaption'){quickCaption();return true}
 if(a==='undoNote'){restoreCaption();return true}
 if(a==='backup'){notesTools();return true}
 if(a==='saveText'){saveText();return true}
 if(a==='loadText'){$('#notesUpload').click();return true}
 if(a==='photoMore'){viewerTools();return true}
 if(a==='playHere'){panel.close();let s=viewer.items,i=viewer.i;closeViewer(true);openViewer(s,i,true);return true}
 if(a==='zoom'&&viewer&&!viewer.story){if(panel.open)panel.close();zoomPicture();return true}
 if(a==='exit'&&viewer&&!viewer.story){dismissPhoto();return true}
 if(a==='jump'&&viewer&&!viewer.story&&+id===viewer.i){alignStrip(true);return true}
 if(a==='choose'&&viewer)$('video',screenBox)?.pause()
 return false
}
function pulseHeart(id){
 $$('[data-do="like:'+id+'"] svg').forEach(e=>animatePart(e,[{transform:'scale(.76)'},{transform:'scale(1.18)',offset:.55},{transform:'scale(1)'}],285))
}
function liftLayout(){
 if(view!=='home'||reduceMotion())return
 const art=$('.hero>img:not(.oldSlide)')
 if(art)animatePart(art,[{transform:'scale(1.035)'},{transform:'none'}],1000)
 const items=$$('.heroCopy>*')
 items.forEach((n,i)=>animatePart(n,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],410,55+i*50))
 animatePart($('.reel'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],370,195)
}

function changeDensity(id){
 const firstOnScreen=$$('.openTile',main).map(el=>[el.dataset.do,el.getBoundingClientRect()]).filter(([,r])=>r.width&&r.top<=innerHeight&&r.bottom>=0)
 const anchor=firstOnScreen.find(([,r])=>r.top>82)||firstOnScreen[0]
 layout=id;storage.put('layout',id);render()
 if(!anchor)return
 const same=$('[data-do="'+anchor[0]+'"]',main)
 if(same){
  const delta=same.getBoundingClientRect().top-anchor[1].top
  if(Math.abs(delta)>3)window.scrollBy?.({top:delta,behavior:'instant'})
 }
 if(reduceMotion())return
 for(const [key,old] of firstOnScreen){
  const cell=$('[data-do="'+key+'"]',main)?.closest('.tile')
  if(!cell)continue
  const b=cell.getBoundingClientRect()
  if(!b.width||b.bottom<0||b.top>innerHeight)continue
  const dx=(old.left+old.width/2)-(b.left+b.width/2),dy=(old.top+old.height/2)-(b.top+b.height/2)
  const sc=Math.max(.5,Math.min(1.7,Math.sqrt((old.width*old.height)/(b.width*b.height))))
  animatePart(cell,[{transform:'translate('+dx+'px,'+dy+'px) scale('+sc+')',opacity:.83},{transform:'none',opacity:1}],315)
 }
}


/* Keep the grid in chronological order. Fit the row to the original image proportions. */
const haze = {"0":"UklGRoQAAABXRUJQVlA4IHgAAACQBACdASoaABEAPsVUokqnpKMhsAgA8BiJYwC7AB6V4HZE3iKDje20WbNtQgAA/sP+pRBce2vd0SlfEScBXTLk+UJyF2fc7XVrXkg38xsdrrT054P7cgxOWpaGMCeFe8aaQcVigSCN12+3Y5EvMtV22R5axybAAAA=","1":"UklGRqgAAABXRUJQVlA4IJwAAADQBACdASoaABEAPsVWpk0npKOiKAqo8BiJZQCdMtDBef1Msa9DvqQx128t5b/zAAD+PJdWA3wlqGpmH0+evVsOCzW5foC2KCP9bCcbbBg422mw9TyTqo6/gfR2hFhfu4SElhJ/joWvVUNno1Vy6SqaAHgJJxBX/3R/eojKC08FJ9wnAjF9PhNWskHiOav5gDiubxpBUn1CCqxQCgA=","102":"UklGRpgAAABXRUJQVlA4IIwAAAAwBQCdASoaABEAPsVUo0wnpKMiMBgIAPAYiWMAsR+TganXCwsPjmaYzuZf7P1jBVYQwAD+xUML1RC1dZ2OtAiyq5+remGdMr7T+kkanLblBFLcXeaOhvod8jbUjg3gq8o3vEcPRX8590DRHnX0O3U9G4VRRxmTaDwCjSoOc1lBN63ffC3HVYdU0AAAAA==","104":"UklGRuYAAABXRUJQVlA4INoAAADwBQCdASoaABEAPsVSo0ynpKMiMBgIAPAYiWoAnTKEf3/PB02xxa838Py5Hg5VKXY3rGMCzcWiwADypVOVwTPVWipFiw6+YEbGavCAD7c0CZmseP5YJm82rFWzq6oiAJVjJ13cmn2hDLE21CS25QA7K97WzgUUlZtmBw9a/S3CZGRaou3rEi0j829qEoxzLlZO/35Hd7dZHoccmBH931+Qx1oMEhLeEocXa2MJz/kEoJ4milV9bmWHg42a812ZvPEqsKJ1+JWX3cir7mpb55u54W1SDKJD+ELgAA==","108":"UklGRtAAAABXRUJQVlA4IMQAAACQBQCdASoaABQAPsVapk6npSOiKAgA8BiJYwCw7BDhKVkzC/DKMbf+jD1xnC7hyoUT4h6KAAD+3rU1hyTF8oxfbjXTd8C+ifjndjtn7wp15vPpSI1M34Pp5evIpWHhi3w+mbajWoUttOO6jv8A6fPcB7G0UtMfaRbLWraBHwkEfUqI9vdWC1ZvwEitqWQAO4Swc3XS+yofQnnNndyOx9ENw7BfSpB0FzxkozUjqQ3OjOdtuzRcrNVc06jPM/UhNx6+AAAA","111":"UklGRsoAAABXRUJQVlA4IL4AAAAQBQCdASoaABEAPsVUpU0npKOiKAqo8BiJZACdMuN8n3+Bqq1KyDll89j5RQgUP6kAAPzL48BEtjf+OnZvCTMcWq9XZYF2bmdtyXn4eRWBJetelkjMR+p0pmxIKvxtMFsHXBhLEy75iNHX/YGl75o/Y+Crc/Wa8ZeyiEJG7p3T5BGIKuOyHNQQzfWo/uCq1JwH2Kjn5mLv6CMfYHmItN4tGEQ5JNPMglr2n8LVirzOn8nGWp+qHtjTX+GYWEAA","113":"UklGRroAAABXRUJQVlA4IK4AAABwBQCdASoRABoAPsVWoUwnpKMiMBgIAPAYiWMAyLjnyf4FsLeeQNAbmuemTDytOeXLK2AAAP7hcIwHtL80bBbaOZOzZU7BuMEWLGQ8EaFgvjtsCxueqWnF37hpt/7jZIKcLEMOfifBGHythG0/lKut/dzavgoN1ViemtdTMghn2Ri+R/VKXzujFEHz4KVQRXuKbSr1mmEg4gPV79HLZLctK4TQaIrQTG+ylSLnoAA=","114":"UklGRr4AAABXRUJQVlA4ILIAAACQBQCdASoRABoAPsVap06npSOiKAgA8BiJZQCdAdwLg7OfTxgZ/rElT0FtPF/YpvDgxNkxIAD+5bbvA4NP21/hB2SiJuntitFSyXX0bsIdTNS96I78BUNCFt/ejZ8K6CL3RcF2GmT39IqscSDfV6sCaeVG3BL7aynDww/Q7UhYyd4P5FYepYfP+M5PQfHJVi/aOCCejpMR/OhhdfWBgiBtynAN4vPw9WYZJ0SFO6dWIAAA","115":"UklGRt4AAABXRUJQVlA4INIAAABQBQCdASoRABoAPsVWpk0npKOiKAqo8BiJQBWDa/7QDb/wD6KxdQfiuhBkFgZxlUI8lLAA/vASd+w+as7+6PSkbOL2VHtQe70mX4SyCJ5st8uIS/3E2Ip6e//IWZdRHyD/5z3uJzLsWMsXDOS+/1MJj4s308Gt2U5yQpfgnN60fR3B9uav51R+PYsUe5EjzHB18UwNm92lDVLQ+Itnw1yZUTfJ39UwHdamcNSdhUH+UpICxGBiDurW22nVsgfOvo2v9uuyI6J7CKXP73LxbO4AAAA=","116":"UklGRsIAAABXRUJQVlA4ILYAAADwBACdASoRABoAPsVQoUqnpKMhsAgA8BiJZQC/Sf/gNoCzYQAKTZS3ZYpYKXYWP6QA/vAKuQmTYMMh3THMW9tR/jPq1UsRB7HrNzDO+/3aTB3FIL5xqPfYcounXfIeLfr2zyxv+WR/01PeSCtr0/jOcluc59D6dfQBa+gkYndr8UfiYpD3YP/YlqUCy6GYUY9Qeh/nPKWgS7FEwAFNMopqaqTExboUTcymFTcsqSZ9ckhIM67AAA==","118":"UklGRrgAAABXRUJQVlA4IKwAAADwBACdASoRABoAPsVUoUqnpKMhsAgA8BiJZQCsACK4v/X1AWi7JDXp+H+ttQEEVDAA/rfj7aT0mrH1YQCzwLmluuu8c8hKr6aJWjonSpqiOaAtSrBw57PQBHCBgblz6TLbzXxStkG8SgTV3ptAlN96V6lOhegsJ3pSz4JdUpHgyrRSa2BuwNlhXuNJPGXVDWlocvL1jgzchRw85T9orseZnxMeXYvcFGHKdsAA","12":"UklGRrwAAABXRUJQVlA4ILAAAADwBACdASoaABEAPsVSnksnpKKhsBgMAPAYiWgAuy83AOjVM18HsBg5YQzPQXyoSEgA/rFgxjkZfzFE5y31rLegU3aHfZ3arcgMVXoHm5ULERl4ujXWY6NwoyVgS8YIEpH2QgOWnqNRESFyD7xVLqEvsCo/UQ4xOlYACG/mCSs4eeVy+QBI2QBe8Enyh7C+34YeuzipsHmbntjPjamgisPXhK0LQeJyv+4bJkvdhqgAAA==","120":"UklGRsQAAABXRUJQVlA4ILgAAACwBQCdASoRABoAPsVapU6npKMiKAgA8BiJZQC0+f/l2AGBQsG51yUeGzYKnvbagkXM5PLxgAAA/t8ogjboXUD8wNWWJpyh3R+SH3qTN0IkXVx6EMcd67dN1AcptVrpxSkB4l/cHAEpfLxG2+iJJ/m3/RXQwF3shguhH1Ejb7e3WS048u349mkogcQnkdHGT5rjRbAUThhq25kZM+WkrGkOGETHUH+O/foRLsX0EGytIBHTldg4wAAA","122":"UklGRr4AAABXRUJQVlA4ILIAAAAwBQCdASoaABEAPsVSpEynpCOiMBgIAPAYiWUAwzcsE6WDOJfMJ9q6MZFdTqo84TmEwADwuYGiJlfgJfuxeUM3xj/STdL/pwJSfHswvXljvNgFsdnJOKSIncZs76MC9c0NqB0UgozTE2Y2HtqSX0guwIPSjUkc25Y9s1+o8WCdNM72RSEUcnf5ATXJmk48MuqbnBeu3KRSv5idW+XiJjGgh801PPBvVOgoqDCJy6wZOnAA","124":"UklGRuYAAABXRUJQVlA4INoAAACQBQCdASoaABQAPsVWpU0npKOiKAqo8BiJQBje5YJ04JQkwPfK0EZhN4k6Q/Li/c/JVfcgiAD4wgVEexh9xGwKvUpt8mFjfrn1c+nnO5584bqLVDYZUxHAEVHfhLbqu/ueLNHlk5BHyBU1XNrz1Wmi+VSYUMRWl5psFTyCf9qdRnOtFxJEUJPfCOhGvFZ0gRKuAk+H1yS14juPVVT5Yr4wKBU+dnZuDqQakSvvy+1bE1tuu03NTFxwj1QtQSbM9hF5JeDeiWF2vFz5MmrAvZpkJKWXiBVhG1zAAA==","125":"UklGRsoAAABXRUJQVlA4IL4AAAAwBQCdASoRABoAPsVWp00npKOiKAqo8BiJZwDG9A9rkTt+js4n+1Kr0NAvA4pBgsxAAAD+9FTDY9iLi8A4mHsFLgMm49JS6gJU5qHdwveJ6jcPEcfhHJXvhlT/+BjSGElJMbAFdHyho8x2K6fI0G56v98AeQ7An622B1ISKEvAL0mqY6rDoT9HEewmnWJCH4xzWEgVX0LOZ1ciErdm5kTZjOhAArGcblfZfQxRTcxwOVBKD/8BM7PFhGWFb8AA","130":"UklGRqwAAABXRUJQVlA4IKAAAABwBQCdASoRABoAPr1Om0qnJCIhsAwA4BeJYwCdMoM6AEFsVaKdBWknrEtOq1ExyY9WA6oAAP71mbVjoOTgJGg1+o2p+1M4RXw4bl3C6GyjxbmsK04h1msuy4bnrhUDx9XePkuPvqWoa87m3zEKap5IG5ei9OKDuVLZzVVttlf0zrBAK4qHuDrU1PeD4IVleNLnoRXvMKvig/a2jFNiAAAA","131":"UklGRggBAABXRUJQVlA4IPwAAACwBQCdASoaABQAPsVYo02npSMiKAqo8BiJZQCo9d3Lg7MuAaRl9mDJnPOqD4saKVzHyIYyQsAA/lp7JopIijS2Fzdshg9W5UhNBIlo5FeO28xMounMeVvySRzfYiBk5nS7apvjbrmS71iFjdWvEZtcbhNRAr3pfGUeKHahiLDk9EMvHATkSN4JeZjnXQuWhJgGGlssQyf56Wv+iFa0UVdJBPI+cMAa5DuVWB0rollmBoa7kGooXP8Tb3a1m1xl8/65hhe15dm8S2gPcmH0OBr646CwSQEPninO4qdNJXBNpLH1keZLfeYh1cwZ/OrFT7wOj2jJEgIRoblEAAA=","132":"UklGRuwAAABXRUJQVlA4IOAAAADQBQCdASoaABEAPsVYpU0npSOiKAqo8BiJQBhWUAS2wZX2fuxYPfsu7TYwSnIY67YgiUHWjY4AAP7sMBDqEnS6iIH9ttBDnHuIcoaz16tG8XWu7OXcnVO2eZGKcDRDeN6NbgQIzzrUL+ZoJHi8Tfl37bQloG6nb9oooYBLKMMNuRYWKUfH86PVSvqzMd9S9/Ffywsbd9Kjni00xLoMrGa7FB6Bc3jEdrJtkouYGgA2FzURA+JY9OvycNWRjkr+ild6voJepMpmD4mKs4nfxuZAjiR8K27ajwIQ2Hdl++AAAA==","134":"UklGRpoAAABXRUJQVlA4II4AAACwBACdASoRABoAPsVUo0wnpKMiMBgIAPAYiWUAzBwPDbVoNVXP+I6s/bqctEjAAP72k4okx7FY8q8zfs1ijHJz2q25Tvzr83pen4hv8xwZUsm1WVX0rVXZ+BgCo+qiEdZrY+nR79xDBZ1j3bI56MUrvSVVqcDygwuYJjb6CaN/XhZqg0E6UapJ0OYzSAAA","138":"UklGRuwAAABXRUJQVlA4IOAAAABwBQCdASoaABEAPsVYo02npSMiKAqo8BiJYwCdAYtKd/m6EDO1gwtEQz99XU/pjLqsR1VcAPKfE1nVwUCs1w0vobRhthWShd7pTMaMKe7ujzzL9p94uM8yH/8U/T6vjTrrgwBXfMyZZCuRm5f6Oszs/SVryhWA5wm6OeP6KKqR4UA2dGmLT65e2Gbwhkb06Qz3DiEZHGQQpKh2DatjP/wRsuHbRSB2eaPybpPfBx2ub36U1fzDBOEBXCXL2W7OEaKOL+zEPV0hoONmZdkh6r5UktMpzEzwVY+VNdQkRmFAAA==","139":"UklGRtwAAABXRUJQVlA4INAAAACwBACdASoaABEAPsVYpE0npSOiKAqo8BiJbAC+SYyUXGdc9fCHgjc8C5MIucnAAP7rr1faUxN+HgSPYF5u8YE9JPaDNLJCAylSwTZShhb3LZAPY7M1aYfI1CreSPzzxUs7jVJH78kAFsfbgtQrrRjRlcyQBKAGomMy7VVGYnvXCGZjeBz8rP3CDir+nfIptiCBK91D6smnnSOEPGkchD+tBbz5oJ972VBr14yQqTToIRx4hQJeubzm7Hxf0Swd5nO3qixCHFmArW+m9ubkz0AA","14":"UklGRvQAAABXRUJQVlA4IOgAAABwBQCdASoaABMAPsVWp00npKOiKAqo8BiJQBdgZdMMEzqDxMwzWNMN5hYVLEq+1wa7KJ24AP7G1+d9zeCOEs8OFaxDjogbToyql7/m2NxlecydgT/O7sY1Wh0DXW4LSnZpIxJ0a6PrpshgIYjT0ViuaXy7hQWk43jWQB+UR7zZWnTATm4ze7H6fW9iqCgFX52glfFj4SQdHCY+p1aFcCZhIZ8GvJZjA8WwijgPGJaECwoTkrcCGwYrq49+WN+SaRuW7zeBupRwich81ijyPFDBtoHNVxrU36RrwuOO9V3YsH05voDkAAAA","143":"UklGRswAAABXRUJQVlA4IMAAAADQBACdASoRABoAPsVWpE0npKOiKAqo8BiJQBdgAZOQlloRPiOh4iaTkOu2piEsAAD+6kcJgwVsEnuw2rEHBqRr7IJBlUq+FcDVPHWdIkMrNyaGu7pfM3vbztJQ/NgoJHXY/BTnNNFyXDQGrnBe9wghPoOwh3vJ3BxohEkbjPkaQGXyRHeiK/EafG5tB9Iz5hmBfw/nHu/jIPJPZp9cfXMgLYIwed/cxtNoBW7Wbgi5QCVYpSM+MXeqPNEcCGIAAAA=","144":"UklGRgwBAABXRUJQVlA4IAABAADwBQCdASoaABQAPsVUoUwnpKMiKA1Q8BiJZAC7Mxx868Il0MOQ8twg4iq7czI8oHDcjtBJZjrbwAD+zAopH1bwF1YyD6q98xDfVGh1okUTgFUZwLg5cgKtnDrPaJzL84o7vYhYhe/vDMiMUnXavkrZolKTj56i93Rn5mZ4HyFxutAiWZhouSd5+LyteJRqCuH32nieIMyA7W67clkcC7YcsVs+bFQ8oWFm+9cIDcQQyikL0rXo8Q9JpVA0JOoMsg2oCaWwbBbgVCX03H27iisnv/cehNQkJqee33cOoBAujuzJytKH6B9VKTKqhQijoUM3mHiVVMEz8d/QuSsOAAAA","147":"UklGRuQAAABXRUJQVlA4INgAAACwBQCdASoRABoAPsVSpEynpKOiMBgIAPAYiWIAnTLev1PAFbzHCOMFtlSsYxabrRuIvzI/2+AA/vaNnP34ykq7ejcjzpPK928Yy8cUvytqybEGcPRr3JJnJNiF9rGJiRbzFEIqAJ1qFFnnMZAcx8GlqsF44PCpO0pWl7eAe8GMQ9eXsO7/ddV4M96mq5L3xEvnTD8zM3jUO7TAt+GLcXgK8U/T7KI8IYmoBTZWufMu0Yl5Ddrs0QziR1gQj6b8deXspvWX59ONXc1Z4XTO+589jeIziG5AAAA=","148":"UklGRswAAABXRUJQVlA4IMAAAAAQBQCdASoaABEAPsVWo0wnpKMiMBgIAPAYiUATpBsUFQEXSZoGKqiM3YP7ao+9A3fAAP71ggj4uBsV7HWlgGZBZGwyGbavKCBmb+xv/RMt8HbvRNNeZYP2BYXPNH3p5TD19Seb4GUJORrTwxUk2NVnd/C6Ufs1efpespTxA3r1pMF6ai+lCtaT6/xlU5awlwcf+eFqm9pz3ggno6KJsq+n6xuJdfxD6arDgnxakkPrpIL8O0bB2D+W1Uu1FOXUAAA=","149":"UklGRuAAAABXRUJQVlA4INQAAADQBQCdASoRABoAPsVapk6npSOiKAgA8BiJZACdMoR+MPZbMwhakAS3R3TVQNys8oSx1qiLqJiAAPjfbI4SJZlxISs6yuS0cNPRqI/XpvoOG/C4NIcjCuQ3ErC3tRsOdgoCl28MG4YBn1Kj9/2l6GecEIn489Ccut5Hsh9vMfUyfzqWpYhbWRbF/v2HOlyRtC4MfCQDXKP9Xj2vEXIurIvXiDJqKMnQmnzQKYZeq+/VzLy8ZjIEbd42OUwKuYwR9AjPWYu+vdlHRRNYG3sbfUp6iGhsAA==","151":"UklGRhIBAABXRUJQVlA4IAYBAABQBgCdASoRABoAPsVQpEynpCOiMBgIAPAYiWwAnTlBUt40hBOpR9ABWgtbNnflxXNUYioHuizfkyc4AAD+8rVo3/h89YkOzM5sq1sj9mxdZ2uXe3zp38IErfTEv1CiAM+VM59KjUw5Y2L7YJr6Y43y9DzDP9Nwzr4ZU86upGAWyQZa0XKVTuEc8HDYpf5J1WAcozlxOIihIDuxYPeKBaPacE8xFBE/UMbXWRPALSN/sbta6ZleJhzm1bRErimtRGHxUR38w4yVVJ1M31Zh0xUGCQMXGHZV3mjJ9c+p69xVm5ERxsp022EWGDaovN5DRuKYklv4E9qt+OF1gZcYI3DFqEi6uwAA","153":"UklGRiQBAABXRUJQVlA4IBgBAABQBgCdASoRABoAPsVYo0wnpSMiMBgIAPAYiWwAnTLix58AxqhvRWAktReRBBT11q1XHRJlhN1ZZ4btAAD+4mzGy/AGX2z67uCR7DFyD/lFornYto84vszwm2ShEhyjRxLDUKiMdNvsBJwX0dkZ+8bKqXAqnJtskSZJ+1ilktG11SYNYSsTBn02Yl2HSV33PTz7WeBj6xAwQMUyVyUenkmgH+bRhJQ7SKKJXi306W9f8rO3BlOIbkzPwaZoeeS6O0DWut+mcGw6onVIgR4gaU8hMccNtgwSCsqH/cDjiZnhcCjksRMja98M1TfOmWBIShJ2y6aY0LT0z06wq7UDc4VmafCotLVrkC6ayZx0RlA+XzV0mpWMAAAA","154":"UklGRtQAAABXRUJQVlA4IMgAAABwBQCdASoRABoAPsVapU6npKMiKAgA8BiJZACdMtVEQrZS/4BwJSKVbeZqsBnRcjS4b6xQAP7tGm+FSDw6qb2ARq+KanqfX67orb5Q99p7Xk0Nk94xzQ2KMQ3emjMljYcm2ubPDGF38oTA8qv+RDIW+1UEdeFTfqgA+7C3Qcv2HAqd4upBJnLPRWPTVP2zDUYAupi5JR9QJ89UaCjnMg+c9fIkNJM+aQyvtZKTIpREcI7GoCfRX8AwQbJ4pBfaWy+z1oZKtgAAAA==","155":"UklGRvoAAABXRUJQVlA4IO4AAACwBQCdASoRABoAPsVYpE0npSOiKAqo8BiJZgCdMt4EAfKgUyBlFmI/IVEB56Zn5asnW7vyR1AA/AhCnUeo63y/FNEJ0Eql2t97IagyPdSMAlu39FpA+Z6mI1NqrtBMfjQrnuJcKMx6BlMG1aR4/g/it+R1FQu65oM6n/BtEDnP2RlOsUMPXLXk/D/siQ8FUJHlom8utM9UzlSHXE81xSLCkFUYUgVa5w6cKabQGJz7M/3SlEkwrUstoFx/Ld7xmioARyuqlMeVx4Q9ATBJRb2oXg8mCrGKydA2gzC6IsDT+LDvdubVX71RrmVelAAA","156":"UklGRvQAAABXRUJQVlA4IOgAAADwBQCdASoaABEAPsVOpEyno6OiMBgIAPAYiUAWI+i/QfgCCU1rwr7LwOo4Wg8rO8DNjZMPssDgAAD+h7bOSJS+DlAFPU9oIvEM6xAB4E+xYnTM64ufzW2e8kskCmGxy6w8nILY9CA7orcIjYxzc7U8xVqnxHvS0oShJmGvJa/ZG6hXy8086d8pWG7tDmg08KfJhxPuBc2G/BY5acEZlyYhnLnxZY4DNlw+eHiPNUgsSdeDuL7ev6vo/ToZF5jRKcWxNfwyyjdrxii1lyeijYT6l1QnZu4n0XcBjmyjlMG7V6uRvE+0QAAA","158":"UklGRuQAAABXRUJQVlA4INgAAAAwBQCdASoaABEAPsVYpE2npSMiKAqo8BiJQBOmWh3oJmQIXoD+taQfIusjFkvpnHN6YAD+n+iUc48w3twWdhpJyykNm3uXhPRsCD9wpUMxvXPvrcmN7hD8tvhUp770GHbjHwC8HIzVtxMljP+1XqWWmfcNnT9wyBuK9EGRYXmxdawztSax/sXQlN+S14marbnXm8DbIVHvMI1Ue0LwIL3Gel+v96m8KDgU37Y5c/J3BiSQzktuzK++gNzpRt3UehW0+2NSWAvUA6gdgUJzLboLR7Ar7OwQAAA=","16":"UklGRm4AAABXRUJQVlA4IGIAAADQAwCdASoaAA8APsVSpEqnpKOhsAgA8BiJYwCw7GlfZu8eB+i0hgAA/v7C1eWzmkBxJXR4LvP14bKsiUbAY2yeadxjQ6qYf8WuCJDIHxzppfTZK2nrX7gEQxvp1TSFYqAAAA==","161":"UklGRsAAAABXRUJQVlA4ILQAAAAwBQCdASoaABEAPsVYoUunpSMhsBgIAPAYiUAVhBg4/wCmzDmrIf1fGLi6MlDmRxxIwAD+z1INV1sjhd3b/FqPvSp/CUeX5y8X/6hs7u7ahe3bFJx1r6LUBTSv3UJ+J5QmBqbdF6I5H4pvy1s5Dq39WAlq8AHIq4p6ut0JC50Q5cz06/om7/4fwDaTaDoYTtZDHyTFkqrHlhS6MuHTrOgg+OKH75NCPH4dxnnS4uqqtF4AAAA=","163":"UklGRvIAAABXRUJQVlA4IOYAAACQBQCdASoRABoAPsVWp00npKOiKAqo8BiJZQDDRf/l2CLiCuf5OI5jxnzIj+BqxYTJ8HbMoAD+8zJQCqvoaCHCJvGveyfLoCOyDoQ6sJjUHcCaF+M5sJSyATUWdG77FyJTKWrFbzf/p35M1PuHCyWI8ce8FA10WX8kJPbWO+6MyH6+p+qb5goDegKMb0gS7DKn7VV/VcjT9jbrL3zOxO6T0lq0pInDNGTvSbjrYWuxA0NLok+j+p86hlYy4YZdnp/UGapPDcptL/y5/G4GVQwVDqNE2ymbvP7XMf1A1dwD7AjZqgAAAA==","164":"UklGRqAAAABXRUJQVlA4IJQAAADwAwCdASoaABEAPsVapk6npKMiKAgA8BiJQvGYRi8IorCt4zcCv5gAAP7wnQ8hXoavA7JzPmO5FrB3Ej+CTPRD8Fq+kxxGKMy98x9Ps8bWf2N8ud/6bZMH7nzi/e6GitsFIUL/ujytERUK+DRYs5xMFHLNsZMRAxChmFofZWCd7dRn+LRjz0juYkVbMukHn32xYAAA","166":"UklGRtgAAABXRUJQVlA4IMwAAACQBQCdASoaABEAPsVWpk0npKOiKAqo8BiJZACdMoR1SSAKEcHWAq8YX6TVsqJGRrvdEeHPmAD+7supmHit6IUGwKr7okPmBTPA22H6Qw7XYV53fsulecrwtdeRsOZxQoH5P/D13sqRWq9Qn9yRdaeGgkAIRtM8CjTOCKJZaaLY+By5kptGmzq4RWoFcB7RRIWrEYUJISOqA1nlA2RT2Ohyf39dqwSBIRY5wCKgB/VSM903Abg4IHgOGcFUvjRjCwqiMMQdgJSJGS5AAAA=","169":"UklGRhoBAABXRUJQVlA4IA4BAACwBQCdASoRABoAPsVQpEynpCOiMBgIAPAYiWYAnTLrrP9HrHtMAMO/2yTzVIFbYDx/2pSoZ7YA/uwPoJn+00igDcd6AoKnoXKySHq0nplX4g2RoMWofMB80B3j9MOuyEg1bj2G8pPHVoa8uLgnoC8b//bM/Asjo67A8bsc+QAtGjWn6axg6vaEsJrtML5hOprfYqpWE4KGcpDsm83utCQ/t5s07QegmGpJrt7t+5x85mNo3ry0RWno1naFS8zjNF1stlSXxJIM/ekF4syejhEyBfM01FzLfDavRrY5Hnf64JafHRpjrhzgyWAyF53HzxJis3MEPEUCIFrHq7Kmg7qyXWPNOqXDyMAUvdTgAAA=","17":"UklGRtwAAABXRUJQVlA4INAAAAAwBQCdASoaABEAPsVQoEqnpKMhsBgMAPAYiWQAsOwQ5ve3vVj3uoISEGtw5P/ZIaV0wAD+7ULz/tvkBrl8RXVOYRlIk5N+SYWflA+Gh9kNorIWpttQ3WmjyF8KnuWRalqqX8UyBxvg4GRIHBXgCQg2Fc2d50Bu8U9hbLzNBdEDeYFJ06JvyV+iYE4S7X8Ogem9Q3ExV4dODjhPcgxoSe+R9lb37428dBgJYTuv4EkeZX8G9+ZgCh7+puwUWSh7+o9NFhQZCurV3MGutF92gAAA","174":"UklGRjABAABXRUJQVlA4ICQBAADwBgCdASoVABoAPsVapk6npSMiKAgA8BiJbACdMoR5mPhsK6iASefHFr6lbS7tOEuT29xn41dGOPxdTLnuHcQAAP6jHbxIIRXq1Q2WiVJH/rTV64KNPJgHUvfHB9NLX+MyfBx6L3laVyVUE4vAPEpP724nHvzXjK+3l9QC5qThu1jyuTra2BOrHt8icch7n7llCHRnbmFUVdc6qmiBePFSrGLh5+/RlP7WqUMVTz+RGDwRHA/YKoCh/jvOxFxoHfpTsNBGiIYvc/AlVZIjMiD3Fc2LOpViOVNvV8yMIjh29mKCvFLSXGUVCXTDJ4xftRGcpwhxc5vuT5udRXCvinkTMIzlW6MfV5nbW+it/KIa36ds3uyuDUp3QDeerL7TafGawRAA","175":"UklGRtYAAABXRUJQVlA4IMoAAAAwBQCdASoWABoAPsVSokqnpKMhsAgA8BiJZACdIKnBpbGuLL/inBMBTaGrp+Uc9uTfwAD9h6d58weP6TNAAOqWvFVusdHRL3MWeA5mV9iJ/nDeQdI+Sr1eibbK4SpbNp7lR5w0Hrf1jS+Kwv4tF5gD1lJ2hBAabnopptuQvyHbpBwA5ly9iA30K9V8Pp5fS5GpIG3aLToKs+XDgE9hszKkyPkt4z2oiTQ+0JuQqKWj4SbXuK4rRYekvFFTMZrWTPsXEsBfG21dgAAA","176":"UklGRvoAAABXRUJQVlA4IO4AAACQBgCdASoaABEAPsVUpU0npKOiKAqo8BiJYgC7DiAI8BSaywNLu0SGMEtwGdr+chuFWPexIt/muuoLXnwAAP7uM0di2L0AgV0+Ym3Sc4W3akebQbIAGFloFHu32Qddx1BamdgOcEpyJp68NHA/uHmE9oXtURo1co0gcRuamckUl8iJpCAOodHgjZIMvSjQPj2R5tdnW3ylzEVuNVXCv5D+42T8Mn3okzm8xaxnTaNbX4E8GVRwqHl41XR9gpMhc0cKYJ5LdwlmDAEbIPyNPVeWiTzQQUc+5d8G98SYwTn4QWHhAYmgl0f9Mzr8iMAA","178":"UklGRvoAAABXRUJQVlA4IO4AAACwBQCdASoSABoAPsVQpEynpCOiMBgIAPAYiUAWo1p/QGk2mUNGKngctDN2nTWkTBhzkO43rAAA/qoTw9OMC1Nh+sjXDwoy7cae3OU0a+Cdwuu5u18uZKOpfOElpFbrhlHnjjKqJ3zrLQM1n+lqEY2i0WNHm0odIjsl0WF2vYPZPcxD2KPXzW002X9booQ1XaQUy0S4s0S4qA1cXVH7rXUX5BjcpYsNfSpHqiwu778GTmSNofQGOjIgux+Sr+fN/BOUASqWYCsNt5V302WxpRRgfUb2x+E4vPGDNBIGYSDdDY8v+B+WFHAvgMD9oUAA","18":"UklGRpAAAABXRUJQVlA4IIQAAABwBACdASoaABEAPsVQn0qnpKKhsAgA8BiJZQDDcBsvN7bmX1Bm/PXbhuf44AD+yP+6lxyOhuJEa4rjHfWAv3KmVw4Jb3CkT4D015l52Pp4smZGf1mOAGRRoLE5skwqHVO9yC905dIYMkNDWZAJG6r/6lwasBxE6gkFP/wf0Q1D/CSfgAA=","180":"UklGRrYAAABXRUJQVlA4IKoAAAAwBQCdASoaABEAPsVUokwnpKMiMBgIAPAYiUAEeZp/+BbsqJxUoh7EqPxZF8syj/WvAAD+zx8FOjVwzt7EIolorfhihzqAVcbcLsgzX+XfxE98r1LVo2tJ0dvKlyeH7m6iYzfFbXrhh0wNtc+7ghej9z6WeU1c7B0RVPcgvB5VRIJS+T06EVf9eyGpSOYmHnrtiV2UhZCyFCO3Iibx8AHCplIUPSFFPmAAAA==","181":"UklGRuYAAABXRUJQVlA4INoAAABQBQCdASoaABEAPsVWp0ynpKOiKAqo8BiJaACdMuI+Q+oa14Xn361KCWaGtnY/06kOoMAA/blFhClCGPkjc1IqoZL0rDvj2C20BXyFb6brRHn5MVwZqVGZfKv4a+YkSQfB1Rm5RqaBoaefnGx9F9muSZsjF8+vrhgqQ8uBAz9/DeVcM5uZm1or61LQ7UK+asm78ZrYaGzE+QYswc7DquZNtpZ3L3Egn0JVWDIraWdFJslo/6yLDtFEJ61zn+DSW7H8GnFDZygyHh1q55f6+SMbWCRcLafla4AAAA==","182":"UklGRhwBAABXRUJQVlA4IBABAADwBQCdASoaABQAPsVUp00npKOiKAqo8BiJbACdIKtJmWPY+4M9jOAFVqRK99UWPV3NXHvtt0hAoAD9478kCwVUdr17p5eDxPPKtl8pDW33i+nPdXa5+fVlLfxvYJES/iF9EuGD75eCSqcWEOek6oGSpAZ+hVaIE7cXN1yhec7NjXa4z6v78K7BhAWhVyeaDxsyh5+LuN/UJhKQnx0XLLEEZsXYJbJbz3J0p3U9wIwBzLIJQcCWCeykiGTYAM2gwcvcLGRC11lHvlsmveeT7WuXWIBHoBctKAOBYsk3eoL+Rd2zAGjmC9pmC2OakX6hxlR6F8gXX8A4wb+i7lO4S5Bh4vRqCXfHIptL8wIOCgAAAA==","183":"UklGRu4AAABXRUJQVlA4IOIAAADQBQCdASoaABgAPsVapk6npKMiKAgA8BiJQBYj6ZTl2pjLNHS/DqA6YQgyqb6A0ciJYp9oqJJgAP6PgtCbeys/AuwHYES+KKQDjNYwaNDaoPS7POELevx6WCsQacqWuiQli0djY7zUwvdfkfp1nH4dGmB6OdpAR7DE5OR19+iWshwNt/RlZNsErjPFd618/vLjTVAWgtIH+qAXUuDn3evl85PFMTF8BplF8PH3KZ55F8t/c3GOVcVbop1J0Q7awf2fu7SZBuG3g3E3ldq3JjQQ+aQhw2y/K9HHAANkAH2aIAAA","185":"UklGRswAAABXRUJQVlA4IMAAAAAQBQCdASoRABoAPsVWpU0npKOiKAqo8BiJYwCdMt8BgYFFIFaHPqwvG8InhcadQRDIAP5qMifGqyYkWBAaHyYlXqkjluI7rAqq2gmK7PeECq5M1nHvtpKNWxkmaRcSton9KcOGmruyavtfdj36lQIwepayo1ChiBhk1N3nn5vmoWGIr9gNLXW48ytSO0V4XGdzty7fXdzQ7IS/zUPAXmE/gBOgAPmveHVnma2MmOc5RRj0GXWcc4pOwXIM50AAAAA=","187":"UklGRiIBAABXRUJQVlA4IBYBAADQBQCdASoaABQAPsVYpE0npSOiKAqo8BiJZACsMoCpBM8O90PBj8NFx4lfEygqQsWyfNXEuj0IAOJwhEwD1I+eBf5PxjfDx6bQ1KI66GJQ8PHCtq9TS8m984/bLE1TjsaoVF1lxgqaCZkG7gs+Vd18O53BsSLXzd5/pzo8nrf2rtXmm0o17PX4tOVd6LPzz4aym7pg2nTOGGEsLC8A4y6DkoZvnnQbiriHxpf0APr0f/Max2/4O6rA9gzIvU3Bq4+6VOKTN1gGgF6tUTUj8cO02gyCWFqzUcf/X/oarw8SKjwoZwtpO0VWjrvB5kcLKZXavCapp2q/qIIPo7zCPWpdhDtUvhlPAOyZuZBrhWvNTfNwHPAAAA==","189":"UklGRsgAAABXRUJQVlA4ILwAAACQBQCdASoaABEAPsVWp00npKOiKAqo8BiJZACdMuN7K8AA86dM/To2MfcuxVuQ4o9orF/VsAD+m9D7n+sizAZ/D7b2FPUmP7xWmIw3B1byiujalVSfr4SpCnDwNpkMa0sNjyqeJ9TT/M/1vpLTXUWXy2ivccTmEfHLO2+v9Kl8FmFaNqA8LnurdGToHnusyV+GFQ2UgSX7V+8NE5LvQ5he0nb6KF06jLHyAJnCAgoYn09qmphcQdZltnDIAA==","190":"UklGRvgAAABXRUJQVlA4IOwAAACwBgCdASoRABoAPsVWpk0npKOiKAqo8BiJbACdMoR3GQv56NS6CgRwAQPeo4UCk0cOWrKO6s2zUU5BEw9OAADJbXVoHOaeN+XygYXt1y9Zl3mPjZ4wjAqPOt/PV7Jk4ChVc/6HLIAD0Jvt3qjLa57+teRw/elC0LCm1bfkn6LcdkIy8bsexAS+uBFZSTlDOyi9vw+dmNj3JQ3iTQkKNWLqy0DaZ3OJNuy3gSYB1Ac7kxQMqH5rh95ZKsioh0OaJm5azedIrzh3md87TwQlRPKwvn8uo77rdE9G3cmJRVAkWfaLcMUR5bNOvoAAAA==","191":"UklGRu4AAABXRUJQVlA4IOIAAADwBQCdASoaABQAPsVYo02npSMiKAqo8BiJbACdMoR8P7pxAgMBa3Oe9hYvDrqu24p4l2MoQ6ydcADylYBn6ODoBPQRAnr4o7n7RKaw0s0uBCB0AGNwTOKMe720wY2LqkvgLfYfO8hN1HCuoub3B0nTP8C9ez32YA/NRHreW9gI0+v4VlF2glnp1kklX5YU65OkXgRRkFwvxzwGC0pjwwEYMvbPi5cjmHq7oEMndCLrF6XjpF67dwcpCSWfsxbCfIOE+cRalZIW4O/r6i2p27onvZgBMJ8pR5D3dZbVyhZBMgAA","193":"UklGRigBAABXRUJQVlA4IBwBAABQBwCdASoUABoAPsVYok2npSMiKAqo8BiJbACdMt66eLb2zMYfcAqoUAHu6GvBX3crmIgEaPwAGQ3L543dDDmjl3pQAP5pBaPb0rqQow/GhonAqH66ypCpXLVh8gTLon2Gjsxq3YGgVVc4VRhAWIwaH6XGAjwoj8MF9N8m4BuQM3kdyL76zY9cEfRn9dXetqdsLbHIXqc3aBF3ZAc7rDia3VynBO3RhZA/cfGzxdK/Q6S6QCFuNkZI/2TuAMrp1mPG0fe/IMVn2wBR26v4XJCQLVWa9y9Rkv38qOhiU67lzj7Mgq6rqaRSRz0XQXnM6e+25aiRCw3yNV3BaUWyBxFhDkNgMOy029pdgQqeKKfPikPtRNsDCcmQk5wAAA==","195":"UklGRggBAABXRUJQVlA4IPwAAACQBgCdASoRABoAPsVQpEynpCOiMBgIAPAYiWIAnTMajVW22XYLLEzgFuxwM7LbI8doZl5URipjtKTzP1YAAPuk5wZBqa/o+wElH/40CSgJWjALBm73MERzItwC4lvnDI3eaelS/N0QWNw4U3uXQhMAHAMiYRZ9QazyoWtj/dDZwnLUbzN8Xzt+G3oJJoOmA0x0A9cHyAG8MeeCdwUQr2oZ8YnmB8/i1ejqOybGqegfSF5leOMEqKf7GhzhueXIjbVvlmsy4TJl82nmVsDLisqgHzEQAdOzxiV936rcbwmH5anXnhrf7YyF9tTDIYeOdoaw9UCFPN0EWesJIAA=","2":"UklGRtwAAABXRUJQVlA4INAAAAAwBQCdASoaABEAPsVYokunpSMhsBgIAPAYiWMAuwAQ7h7sjdqZOD5tPNADDqSgNTEwAAD+8dXYMD7AWPRApswU1m7Ev3cqOtMZo5V95c/e3uc4s/YndNPpqajHzsVtSh+osFODD/J13UT6AZfZGIXZ2cl5rFPgbKMp542wixb5kKqGGiDdiuCKYaetOfkklN42f2sbgRAMNtDLfCU013ErtXdekm0gFE//lOLWu3FAvNf+be1bR+tGw9C9Ym22NxbRwx+Dumo0ZP1o4PAR4AAA","205":"UklGRgoBAABXRUJQVlA4IP4AAADwBQCdASoRABoAPsVQpEynpCOiMBgIAPAYiUAWo2ZfQGjpGLbMLa1eNRZRyg433P5OdxlQw2RcAAD+167G7kr6L8NS0iMvRQM06eZVfMz5cqjg0KozwQmIN5n1U0N9PwTM4NC/MbkVxzSGqNPFhWK+Iuml79s0bDAloduTHoU2Gv+WapfiaDREqkLSTw6mfhyRIWMUb4Q8tyxREClt7soG45uFF7ysAV6prCc8OD7xU8j8QWgagPn1sVmWPNTJ8U4I50AGrp/5tnjm9WxVonzzivu9CLbFtfU5quoiXIJ4BXupTGKgev6+43UTDJA+7wfIvqKfe13rD8kcsAAAAA==","206":"UklGRrgAAABXRUJQVlA4IKwAAABQBACdASoaAA8APsVQoUqnpKMhsAgA8BiJQBdgMZPbzqZaPChJIMxgmaHgAP7yqFLnOIhtr3di2SAOSjea97RHeAofKGqU+gw+dcnrvwMo9r/af4IWDKwjK4Z5csQzqnFoA3b4hH/c9k/NQKmO9/d0rpLWZftTLFaPl7cLlArf7Kvg+n76Sm6Gl5wJa+nGRH71AUAOqHxQqh79nOdsaDBBb2JdNX630qsUAAAA","207":"UklGRiYBAABXRUJQVlA4IBoBAABQBgCdASoaABEAPsVSo0ynpKMiMBgIAPAYiWoAsR7iJamAD4yy9PCQHY4gb0up7Bg+PQ5ykCPt7ry5gAD+YRAD6wtqyC4WyPTro+yxxPtqld8U1ElBCVtQjYWOnR36GiK8kFIMj7PeuYpKkzVMGjJHjTr6VOqLmO/vIvypyKxIobC4/xGGpMxJ7St35xM61ngAl3nm0PuOAM7r22TqWD7ShFO/L+xf8aEYhbjWf2YT5bGYxLaZBqtKpOY4EaYMcy+UZW22QM3vISJ6Q5hc15HjdUxR62SDRkxLCjCwDREGIZwDLClLVbuW9VqEzF2LoK9b+sdP/AyELdEhdYZumK+jj0WXoVUBhrrsUywVFr331jbgVf2aIZ/YAAA=","208":"UklGRi4BAABXRUJQVlA4ICIBAAAQBwCdASoaABMAPsVQo0ynpCMiMBgIAPAYiWwAnTKEdOBme8uz4DW18GJOf1v4l6TP4AMUPzCvlRmEGYxK+iEUwAD3ShHHXcBb6sZZUD9LTO+qmdC4vEEP2wtMzqapmcKJcjPJZr0V7XPyJ+uPa+nSB0HKScQ0NivOC3gRVH52bQWcBfDHG99Fhgu+/1+fY5eb06U0rvew3wckanULP0ozMnRduO1txtmoDA3yA7bjryHGzn3fFFOR6Oqxc8scsIzOcyK19SCcq0Z6Mbn6Mx4+QQkO2VeOYRkIdU2nN4nvVjYVWpKekDXnNrbqN8f0+uUQcdq8FPRcQ48Da+sebBPTjnfHHbK2y6bUCt8cX+UoiCyP3/mvQxfTxwlprxbiRQMAAA==","209":"UklGRrQAAABXRUJQVlA4IKgAAADwBACdASoaABEAPsVWpk0npKOiKAqo8BiJZQDA3BDgq0DANxBKxZKiAJSf4Zg90gAA/kBS619MP+itkKwi4Ti41lUzwUYmdnsJYhUhJailE/ACfbQr4+g8rLXhrK+Cs3RtBIhkba5UyjuP2cyLzXzRu5hqrYl6dgQZuMMe/bxrEk1yudkaQ+FIC5lHhGxxfCclCU54iRbOqfBeSEin9E6QFLgQSScAAAA=","21":"UklGRoQAAABXRUJQVlA4IHgAAACwBACdASoVABoAPsVSoUsnpKMhsAgA8BiJZQDE2CHYB58HIeEOSWUCej94bhSAAP7nrOBEUMl49XJJGe7qglGZfC8Dt70B1Ml7He1rzwS5QMHNfTZ7y80c8Q1hTQ3uS/2btY3JA7ZY/iO40D/kEYWotRhK8AxogAA=","210":"UklGRi4BAABXRUJQVlA4ICIBAABwBwCdASoaABEAPsVQo0ynpCMiMBgIAPAYiWwAnTKEcDeZ24YHHiAN4l9AAnVjeANaEiMcfmLzWs6EHg/sFOYIGmHVYAD+7d+fntl2c2oQLxU04G1Fufm2y50RhsTJvQ4H4cWmQC4TIfagq1Qh4HUVzwQOzHSa9LOOU+oCGgwoYZr8N9Ad2LiHJ2y1/+Gdt+72voHQp+b+Mmbm00a+s0Xnq6a24Z9MvUi7aLfnXJv6ZZHzWvjw3dR0scsrRpJ+1WnSDMzyB9tHSbcaxp8Q5q/fPG6jYxIdYFK0Q6K8dG2LrK2Mz84/xecsyiElAxiF60TlmrVkPXD158GUva5ZED3eIn2tcrkgC00DZnPrI8DPS1n8eU/FrFq94HI3B8a+b3JAAA==","212":"UklGRhYBAABXRUJQVlA4IAoBAABwBgCdASoaABEAPsVUo0wnpKMiMBgIAPAYiWIAnTKEf3dKPADfWMJMYxqxRezjJCl6LMwkbRb1ZLMtxjAA+WB/r8cUKPTEpCJ2b2BYr9m6JIVodYYxoXyHb2eHBXne7gbGc9HZbe+7jH8S46ZDoJP12xIPO9DpnLTttrL1ha5HHn06Gwdf+e4AdjEY1YhIB3MqlKMvnX07tvuB6CuahSphP2+Q9O//jXNMu+AA5vfhVc13U8xKYOxHqu4YUDyCt9rfO9UeWFHE3ljhBvH++2ftLDoO9m1L2liOSlxokfkc9hrNf/hnPCyyvtERAY6CiVZO0bUecNWKs7R3O/avgZUz+dE2Y4brIaAAAA==","214":"UklGRtAAAABXRUJQVlA4IMQAAACwBQCdASoaABEAPsVYpE2npSMiKAqo8BiJaACsMoAvQAu1TSLdl+u0ITnGHLjY60/4LTVeaZwA/mYHsXW9JzGs4LD8l3ZMYjg+w2uHhFVKC049SV9sy0Txoh9MGqDFBDjg992ZannzjYbn9pwSZfmqfE/T8Svel92HcrZKQZct/SNnXvKNzvhEDT3Irb0+6KgyOKNXEabprH+IDoCCPwbwJ2zs2HVn1WwB+/ZyOQetBzTOIQhIEomTuYQ7bx2o7TAN0AAA","215":"UklGRuAAAABXRUJQVlA4INQAAACwBQCdASoRABoAPsVWpU0npKOiKAqo8BiJZwDCgy5rogYvf/zL9NGhtYR5WcUCux/cPB6C0CAA/t31AOq9co7OBqhZPdVUCLAAlfL6JJj6dXb8wy/1g7hTdQJYmhR9C7oNR7lvofXAWjtiL9bj+p+iDHDvWXbza+eS6n4jJpHxmMZm+TeoW4BPWa+HIzVlCnYWmaZN/DHvPn6gk9YtV/Mo3wo+weetEr3+iE+fEUm8UMXnaVt6fYJdUDuXK9oJZJGYzgQEmMBmGXbebq/X9UFZ8wAAAA==","219":"UklGRvAAAABXRUJQVlA4IOQAAACQBgCdASoaABUAPsVQpEynpCOiMBgIAPAYiUAVhmriwBrkfAFUgGBfRKXUrweTG4VohlghINKhX4MpLZPgAP7QxE5wTf3tcbmx0JBnc7UPty+fqACTjDjaTjnF2qqqr2l5bdvou4DLA+mfiOoV62xIt7OJ2sDEY+VJKZSnZ7VJGVLyv1s0T5vTdOcHjbjpRAjGNZa0u/5n9/t/01XQvBxJ4qxP45P9GDiEWiEYvXZuEIFXr1TeW0g5pxfNev2gQU64RMNPipVBhP51MQvd7Yto7IJo4zr5pqTa+LDr5At82XL7gAA=","224":"UklGRswAAABXRUJQVlA4IMAAAABwBQCdASoUABoAPsVWnkqnpSKhsBgMAPAYiWQAsRvUgO3J4SHicEWD+f4ooAHdsybO7utAAP7nHq7sRsbyyJ9Z10QKsKThmYGytAGZruYE6UrBpa0XYToJG9bcPvkVEWRl51QdnRal94vGUqLffV12SP0lZSHvypABSWwcGTD+JDCncYpt+o6tcxYmagLq7PQDk0k7qtdrkmp3ZalvBGh20UHaZVlLOJ/vJ/d532lnXsm5jkoRBRRZ7O+5oKGGAAA=","225":"UklGRsoAAABXRUJQVlA4IL4AAAAwBQCdASoRABoAPsVWoUwnpKMiMBgIAPAYiWIAU8MDVMPzLbStxxcbyT1DfxOuUg6EAAD+rQOguEAnaVd+5Z/RoCzWhL+q+v0oa7MKZC3Kqlghrfj66FIGzrCJovKxOg2HieSzesyEhaF8tIC7oj98rFJAr48RhGxtQJon/YDuEH/kdknsZsixyIjSTbmVWUhssZdoRtQm+SdNKFxVm4TO+CmEk4IrBjSPf46+GHIV7XHu8EGFyAXsGyfWAAAA","226":"UklGRqYAAABXRUJQVlA4IJoAAADQBQCdASoRABoAPsVOoUqnpCMhsBgMAPAYiWMAnTLPNkhx0vekBpSOmGNyRPqH/E6Vk8CM0x+QAP6QQ58ilXYMCN8YykGoZvQX4JHRxJ1nrtV7JOgB4TFt54UoZdlzUita8yzVjDgSUBADITx8Akxft7RO4Uqpdt5/CoRb5nCFnj6VWCeq/b7l3nxczOXUkS/lQboxG65rwAAA","230":"UklGRvYAAABXRUJQVlA4IOoAAACwBQCdASoRABoAPsVSpEynpKOiMBgIAPAYiWwAtRrjfgAPgj1974NDke5HECyNUrG/HLMfvgAA/vDd6WNx/OsZPQMc/zse4N7lyyny5fDJziz5dFnPKsGQtuNs8OKQhoT/SU9pRVYXEdpe8rZ02txWXBZbZAiO1uqPoSA0pB93b9VborTY3MqKHd36P+QKD797mxGO9JQTbuniqUaekuw8bWsRkYS21ZyE5NXH6d2oWku0csEJjgYD+PzZ6LkEDT6SKclOgamIokDpgEEZjEulcelF36KVV31J3BLDmR2Aqh+DHfnxZI6sAAA=","231":"UklGRoYAAABXRUJQVlA4IHoAAACQBACdASoRABoAPsVYpU0npSOlqAqo8BiJQBibAiOePrFGqcYg2KexIfv8gMAA/vQdlcLhFC1jfB+OqJs/j16MtGtlLg+4k2xuVMTM2l4st/Oyx/giy19Xc03W2+g9XS2CABNjoOcGvxJRYK0uANJ9kbJslN6sWUAAAA==","232":"UklGRuwAAABXRUJQVlA4IOAAAADQBQCdASoaABEAPsVWpU0npKOiKAqo8BiJbACxDJu8CiqgDw/IXXimj0/pzMW//wRDEg/hyxYAAP7qQ+kzJpPzM077IpjL5B6Zs1ZXYqllnmcFGGilf/QOOXv7jeFDmCBZMLZWV23KtYZWS/xD+h0r66Fd/zda13N6r30/SQB74Lt3Pxu2/lv+VrfwOQ1bxl014fMqvQnBmXfluHYKFqAmEBdeyG1sQIhsyDIn8iPILKumV3xvb9+Xe4hLNUo6w/zuTZ21o8yrgD55IFbjYbV2TQV5WWLF4wymCaNI5oAAAA==","233":"UklGRvoAAABXRUJQVlA4IO4AAAAwBgCdASoUABoAPsVWp0ynpKOiKAqo8BiJQBTi5YMPEzuGIvCbFUxEABwTQIr0dKQ1P/W2s02dFgYAAP7J6ypI1QJByWpmReBRSJ+KKmk04OkwmyQQsPqHVd24Z3iMi6MVTC4vWwdQfUsSYn9KMQJqzEU2Of/mzUSrx0Zsw2JekWPWT6+eB5hMHLKL+QWtFfblaUyevUDRlJ4FlJBxkiysqfD25mLIAZLjAeJLZaX++0hAtcLO6hxfLlM77lFGJ5WPQqsrCgwzNnyi7tGsbZ1k9iLttvkmcnUAD6Xyvj5uTchz0XFgKOQiVmFkAAAA","234":"UklGRp4AAABXRUJQVlA4IJIAAACwBACdASoSABoAPsVYokwnpaMiMBgIAPAYiWMAsR9kAaoGnOuKtMNOJ0dRLvmAAP70nUSNgYr8VSbNWXKmJOuMsjEKgadksRjJAeCj591xowyPsKEDrVaK4HLuaBMS5YxI4s8lbBCB2lr4pNIblQtV/+agxYbozXhv7eGVx9SASOBJvg8sinCU5LzYnGfBJyhQAA==","235":"UklGRvAAAABXRUJQVlA4IOQAAAAQBgCdASoaABEAPsVWpU0npKOiKAqo8BiJYwCxDL887FIBHsW8Ae7nCq/59FqS8x3OtetoLs2c9IAA/vDa/yA2TELXQ3OQM2B8r/Rs6Ct7iFnhRO6ic98bRwmel4HcxoKWYiATiL6gkS6gspgl13QtA+9x3gdvyuOmTernnLOUMQS962QsUrXIWYy06zt4ne/wGtgct1A8clIOo+Ii/G32jca9BE2hMt/Pi6VVdBg/y0QTZaKTyAUm0cFKkPRRxLrj9kPmBUb68rOizIZt7hEY8XfkmFXmEsQbWD9tm0/FfZgAAAA=","236":"UklGRtQAAABXRUJQVlA4IMgAAAAQBQCdASoaABEAPsVWpk0npKOiKAqo8BiJQBOmXBWMxcLJ3WOo2ERWVNkgOZQYm3FAAP7Qxj5PrN7Lk0JbB87gK/RD7Iz4QEgXQe2429F0GqseaZzHpcWouzP0ruX5q9uWwTEtcwMrBS96KoSLNaElmGyMkKbNRkDHHWSxRnheX0Yx0gGrybJMn3J3a2ib7Zrh6/rwBaRJaZhIe/ij5po4TnhONCyOG+kifXC0jP9aNRSzq0DnkYjyTzjz2hzuhI9JQ8sdbyAAAA==","237":"UklGRtgAAABXRUJQVlA4IMwAAACQBQCdASoaAA8APsVQoUqnpKMhsAgA8BiJYwCdIBF6gKp9AB71TzsC6jrRXjfOrRH8XyoKAAD+TGY7Q6P6o9XQe3gRhYdxRXP1FJNW13ZOr2102tvUQ5R6rZD/6aumexc0v+uAJjS1yXS2n9SOIK7e3u80jKQ7y+TZrCmBnYGr1L6O7VA0WCSp1TWLrlo5EtXFlnh3y2Bp3WicgM+R0VY3wWOImQwAusps2sOX6Sm8K7zzuoj+QKjZqBP5icT4Lbezcn7L/OEvDAQAAAA=","239":"UklGRnAAAABXRUJQVlA4IGQAAAAwBACdASoaABEAPsVSokqnpKMhsAgA8BiJZQCCcAiuZC2nmPrEGqAzDAAA/vKedMoeGOwwvEkkBh43M8ZT9H32fG+1L8D0Pr4nUellGS7HsTgLyvmpdquijUJ6rhcq+UQAQAAA","240":"UklGRr4AAABXRUJQVlA4ILIAAACQBACdASoaABEAPsVSo0ynpKM/sBgIA/AYiUAX5zGHTDAHtXd8awP9e1OWRsAA/olH6QBEB7xdSSj8l876uvi76TeNW3O7gW/mcHaw0GakWUa2JI49FNzv9jIUntASQL2FmvucP3ad2Wfz4uXlvjX2oDlu7EXIEnvRJ1a+npiHFMFQEuREJgjQHKczbgu/pqOZZfhdFhHZ0+cVNPm/hmSqAfPYH22o5Xfd/f/9f9weQIwA","245":"UklGRs4AAABXRUJQVlA4IMIAAACwBQCdASoaABEAPsVWp00npKOiKAqo8BiJZQC2yYxsd2t2plstu6DvF6EVN5SB3ifAyn+SrAAA4nxBncqvbpBdeE4sljd7aSYDN0KLg7S5Ub1j3N+3pe7kvC16nWwzHHgzLDJ9ufx7JEfb5fJEthDDHsCu6/ROQJ9ge22wuV/ceq9JaHPX18AMT7NBA9iCg9L1W9ApDXPC/uuNJwdfi6//e2wR+/l4hmnyP11ZsvOrRfPPQpzjQ1AXo1EbHQDCk8kQAA==","250":"UklGRpoAAABXRUJQVlA4II4AAAAwBQCdASoaABEAPsVWpk0npKOiKAqo8BiJYwCdM1XBtR8bCgcfj1S+oKFF8dEHSfpAgAD+6ZwbJYOgUA5PD3jKJBlc3VHeQ0JgAkkfxGsUE9jte7ligEn6NqFJ50I3x7uCU/JDh6r3x74BOHtvrsfpSFVc2yTjA0z+4JmBcJGXnj6gsj/qMsZz2fioaAAA","251":"UklGRqgAAABXRUJQVlA4IJwAAAAQBQCdASoaABEAPsVYo0wnpSMiMBgIAPAYiWUAxo3/4Bwm3Wudj6Q3dR+K9qghsGwwAP7sLm31dynvlLFxrTTvNKBCcts1sy1FM8EqajOsclyYnjUSKvhjd/6W34+noSYQ1ojBI36SdaNgXlQsyJoSBQC6vtLIrLnvOIDtMykQAh8BZr3U1yjHnaPOBO+pQX2mtG0FTQEgHeAAAAA=","252":"UklGRgQBAABXRUJQVlA4IPgAAABQBgCdASoaABEAPsVQpEynpCOiMBgIAPAYiWIAgelv0oCEA1oBF/9f+G0+xqV3EmuMgtAi4N+UA3LuAAD+6fvx+NEp/K7fhvXtu6SLo0DUAQmEUZpQr6PTUKSGPPYSr2Ap7BdnEAvPDzKv1xp8NbO54TeCwYcM0I6LS+OVeJpBsPvW/sf9qYbE1DzIWLPC5eMP4CAoD2eB5oO8z6Hhi0D/hCK9wjSiLeHOoemxNNyWot/YQwtfXrfH/+rPWw6QiLkPfI8XrQ+QjghtR4jkYxiPVmwa2/BXlMlYmPQdGXABjxrVQeCBa6b+EoTaS0F4WXoGOTANioAAAA==","253":"UklGRrYAAABXRUJQVlA4IKoAAADQBACdASoaABQAPsVUoksnpKMhsAgA8BiJQBfnAtoiW/J9qqPaQ1i53B6R3E7YgAD+N+1ayr5Sc3VCO8AtXa8avnOngjsBHHK+h3vSRPF7IPGWy6rpTyORExWttiH737gjgiLYv3kluRIyTEL20mIVvQINR98JfYDFXBoRuBy7usXb++R7ye72Z305Pownm4GdScP5JWVY47jAU/gw2uOuWrtwF0ukHUCAAA==","256":"UklGRvQAAABXRUJQVlA4IOgAAACQBQCdASoUABoAPsVQo0ynpCMiMBgIAPAYiUAXYqAAp9wgYGTfLfzpLIv5IKb+zS2wDGR2ZAD+woRy5crSsDq+xSR+l0rtCkqbgNF6uZ23xvk7uq1IE1EkQhoMhaPahIrl1v1Kneo0ATUalsR20gdr1Lmos+2d5E+hZGWvODM3q85vNvn0A+fgkL4bqZfc994NxbAw3iGq9Aq0jD2nzvgfpG9/BjUpF/ugOtBpX0NopJR8aCXIy2PDzktZsyYC0tQud6EpbxQWxJtboXszrJLNuFMeC2M6hZJxuNL51x8NouESqcl+gAAA","258":"UklGRqgAAABXRUJQVlA4IJwAAABQBQCdASoUABoAPsVUokwnpKMiKA1Q8BiJZQALAAESCRI19ITPLP/91Nqc8EFmyPLADRAA/neSZzu30R6eQbtqRUKlZIAaNOifXZiD4FjKpc4JjGQvs0zYxP0pP4m+e5PzW7tKONiSUpDt6AWzqzJiSU3/P/lHiFkn2LxUnsLvdGFX45zGVo8SDVZoo6nSuVtdMw6tIJESPjeJkAA=","264":"UklGRiYBAABXRUJQVlA4IBoBAADwBQCdASoaABEAPsVWpk0npKOiKAqo8BiJYgCdMuIqHBAtnzQYKxNqdV9o81gNgHpcj6xgOAcFQAD+kSQRmvLE7tIi0TooZ21XD471sn+gIbI3lYDrTcQ691GlnM4J72d+UHAIJLpU1KR5HSiH+ZHnz3cRnQPMwH6bIgZmg2+Pv0oSn25Sa4B6vbmG5DMcUGoZH1QZT6CBwbT7kcSkzW+J6rCHr2b7Hv+QG+7fsGzC8cBi3/2QIXvZIGKCpxDM4paIOwgW0QhUftDl2ZDg0ihMIY3FxmPK1BIVElDmc9ISKnH82pnlDcAqKDo/4D/Xgx0ezXghr1Y4ob2tnKOzvXf0SnfDQU/h/M/1PDwv7/8DymEeTGboK4fJIAA=","266":"UklGRvQAAABXRUJQVlA4IOgAAACQBQCdASoaABEAPsVYpU0npSOiKAqo8BiJYwCdIJnReSv4W8xfl6jKTwmEADHPvq4M1nInAAD7pQqwEXOfo7ZP2VV2u332XhDs0FyINGYa6/wT8JxNwnmQpd1s6gFdWJdA6qndR49jn8zKvnqt8tKpCWZ2lHmkDd7Zq7q2KcIbAag6PonpA7Pdfdr072clbeufc/J01tnZh4mKmSsHMIaCmcUwOBs44WuEQBoTkaqkb2fsTOUfkcwJgwMI8XPtGXwCn6nxUGI/jY5p8PHnjNjD/3vsD2huBOzCfGSLwKPhQRCUTgLr0AAA","268":"UklGRsgAAABXRUJQVlA4ILwAAABQBACdASoaAA8APsVQoUsnpKMhsAgA8BiJQBdgMYYbzV7I1VlxL+2CiuUAAP3U82eRYwShHuxgTae9EtRLxNBqy9ODTLdrNuKatsioWRDQSg+wWSDoUn7QOUBIPOUEqwgAFsaJQXxGZF+qn4/p+OUBoB2o8JGTPHInVJED9W9743Lk4XF5RGBhXccQ29ipoEQ5QGm8f817m0vMps7BAmo085vsFVjZxfjSNa+ls74uLu/Yn8Lof7xdYTe8AA==","270":"UklGRt4AAABXRUJQVlA4INIAAACQBACdASoaAA8APsVOoUqnpCMhsAgA8BiJQBOkEnwV4m9sH5aeEKFZ6zYmD5AAzWvJk+F8eXRnbEKokr9gcB1Hjuc9N24C0FOI+3yD1V+9bU7FDYMRqQdNfF3AdIVfju25zQNW2TlxQjKLe93P0qHi6xUPQxEx9/sTfyvpxkxNainAZeqGGKqftbIiDD19I1blfW5lUCjlvao503nH8RBjI1y7rYnr+BpvJhle13MX07GY0cHR9rX+qLQWUzqR6JL4RQy9AQqgZUQSV3lhNbagAAA=","275":"UklGRjwBAABXRUJQVlA4IDABAADQBgCdASoVABoAPsVQpEynpCOiMBgIAPAYiWYAnTKDyg3AMYez/zm+fWEGF/mtTblLMK9Sn3O9BwXK+ogPtIAA/utqKF+CdSHNi/Z5L9xKbl6q6+o1dLgdOcz26DE/SEc6Ygk/h6bBsJufWCp5WyNTy39dOXCjOjeqvwYJBsZUF3i6B8GKVGKjR/sB7Uz9fv4kAPkQXV5JKbmbz30OAFo/0f/ioNvpT9JLkmeP4qaOpOA0yqLPX3wZfSFHRlafuaMTKCJudHYk9YUbCHQwu7eHRsTWnWzjm60d+u8WEEhS0SCB7LBHsIM/abfvtE5f3l265MpCMbS1wQ5owmN47xnq8ftGxNH5lhdmVbcuJ7565vUqbpBLi+YTrEcfH8BzokK0bTaMfcBHw062aZhzXAAA","276":"UklGRgIBAABXRUJQVlA4IPYAAAAwBgCdASoRABoAPsVUo0wnpKMiMBgIAPAYiUAXZmSWTk/92ZkGEF462VB4EuCChWgHI/eQ5HfRKGBsAP7v1OK+Y3vBuyhaiSeDkQ5EqeMyaf5o00XfJ2XdrijNGtlh5xpObrPUA6g7OB/PfjiGRz/mTlzE98B+7IFv8Fr0CSO9T7vffTWAfVrk+cw25EbFtnP9JZp/8vP6/pKDPEAsGtSS4ATjR0arboKVwJSa6GLBYErbee26/TUB/RZui8ObbgcEwyT9vg/cghgxW/OgsYaz5cg89GmX/pigxIL669PUjKrn8QhNHFf2etCGOYjTsRuLE2NAAAA=","277":"UklGRkgBAABXRUJQVlA4IDwBAACwBwCdASoUABoAPsVUo0wnpKMiMBgIAPAYiUAVhmZe8JAOeqUvHwEgBKp26scX5XySEYaKWr7mbzMbFayvPvF+Jrk073IAAP7qTJMnxSVjF2K3WssiffcaNSeh55TRpbcjcxD137YYcntHnZAGDfe/CbESeVH2xmFQIGst/sAkn7D4yo+IthTQhYqV6aRGc7Abo99Qft8vG8MIKwDNu1L06CeUdg0Dw4NRGFIBa5XYlNp0YpZ6J35RJaRVCO/uSNal5bAv2vv+JPdhsi1oWe3nrjijO9GknzbRPTeENt+0/LSNHtmkFccQheNmkk60tnMcZ2ggFzoBZbPHDEmEXiHZjpUcxlOVLksnTfb+RjzaA3UK8vP9JqvPZh+DF5uHfqDcz3fkofyM3GI4wdJ/5SvkS3VmJ4Ao4g5+dAAA","278":"UklGRtoAAABXRUJQVlA4IM4AAABQBQCdASoRABoAPsVQoUsnpKMhsAgA8BiJYwCxDTeJ/gPJBNijmThs9fyChAYl4x8OOlAA/ugiNGeGpS5DK8R+RBueXHlB/AFNNqpAmj6L98gfJH9B62s8X/enbe8NCuAJuRdJMiBjhu4RljjOoRZj2FkpKk480ShLZaAoxyFdnjroKQVimGIqD7Q0K5Li/5TnKfn3BYHFW0gpaB6kCcUYyFcA8VFNxTibZsFMdtQHwH4jRSYmzXoWkNK4cv3FzIGKnKlbub6sMF0GiAAAAA==","279":"UklGRsgAAABXRUJQVlA4ILwAAAAQBQCdASoRABoAPr1QnEqnJKKhsAwA4BeJZwDE2BuZ1yT2Nq4FtkreeJVgOzoJMIDgAP7qOPSjMBT3kqRSraukC0xavAalH1h4mdpxZs2nkpsLkQNZl/4JREf6JUYMLdPFdhzkv1dLA89Z8JoBcVVYi26FtldQs6DPPvTo0StHA7RQOMIrdIP/3+DJNvwbTE4XKqqg86i2LR2oufAgP1JBWWqXaHg53tHM+fRvWcu00R+2V5X+6wGo4FAAAA==","281":"UklGRvwAAABXRUJQVlA4IPAAAADQBQCdASoaABEAPsVWoUwnpKMiMBgIAPAYiWIAtujBSdgtiItQSz+p9luK5MMsk4C2ebueYIogAP12DzvhoKvfrG+RfcDfu/mJMA+H1HaquWss/aTrXwSIaOt60hpQfungZ1K6NkLy4ULs+y/fIou/Uc9XyiqmYB8ZQ9H8/ooOaG7YtPFVWsM6fyUaP1lLJwytvcB6ZznrOsavDYwCHyLIMIan1yYb619NwRdMTTSBF9FT7g/R4TeIYX/8U9/LmxqI3IrF0LDrlxt8Zj6KuvX8lozLi2BDbFRxzbxORQlMYw8Q1vGQ1vFdanW3JYyAAAA=","282":"UklGRggBAABXRUJQVlA4IPwAAACwBgCdASoaABEAPsVWpk0npKOiKAqo8BiJQBOnKCrmsUO/pGceAmfQy5oXFpl9/K4oyDO8yFcAc0GwMbL8YAD+Tz7HVtu8O2xddlf2fXqtGQWSvShCghIj/zciR/pMW3agIb8J+X5Upkw5XG+afIPRHLohhlHLinmN5PB6EYMj2k8qmJhtwr4+EwulfFEy0DeMRD7prqBnIGHKeoRChozDuVY1Ntv8K53uIcwEhKHudLV6bz+CGhuKI8nB/eU/LeSDKO5vVWkjsrA4fARSk9GBC6/ieNYfchwSCOEonelc7Tzrko08ElYoX/FAwUZqgDDgxu7pSA52sYEAAAA=","283":"UklGRvoAAABXRUJQVlA4IO4AAADwBQCdASoRABoAPsVYpE2npSOiKAqo8BiJYwCdMuJCHn/QNkABC3vk+75RKo0WlZsShF/11wJUIAD+7QkwkFwKoBfx8UxcD4YKb+DjFKjPd71oPR1aSurYT9pqS0fd7vnw8wo0Tq+cY8ZUDxwkoCvChFXjnol2kCi7wgayoJ4Xck0tmxuO8L6FgCZ3e39rccZyvIRBU69ujOhHLnKl4ufDDxHW8bp5ji8DZ+r45cj6FcyTun4AhUiSe+0X3R2/FSddnOsBS6tlGdN5az8d/FEIHvZ3c1GD8onsc7fP5rcLeaKhfptHzigNyljGwAAA","285":"UklGRtQAAABXRUJQVlA4IMgAAABwBQCdASoSABoAPsVYok4npSKiKAqo8BiJZACsHXiGe5FCclu5XvMQkCyHk6tRtKzECYgAAP7zXaZlhjyAejEBSGhZdqQDpwceRcvyXMCT1sXTXIhcE8dyrJ43v+Or/6AWaO0olUcm76t79S2ggDygcLLvq502WbYOp3yxQAZrlr5gexWQwuoGTcigz5G9SUij7I0MG567r0mqCAXkJx3ahPZa7SXSOpDzfwv+aUK62m9hBi3bVuqrCUNJEDHRN5UlPVLUkDygAA==","286":"UklGRuoAAABXRUJQVlA4IN4AAAAwBQCdASoaABEAPsVYokwnpSMiMBgIAPAYiWMAtOndwFT55qcgDzNwuXf9EjZIScnc4AD+0lUf1fgTWiv+EQYzxr3pj0DgS7+6ugPZ9++nhaVBhHMoIsCi8cqz83MxA6o0GP/4NZkBSFk/djeXsDQHcB7q31gI/66kke5V23WUhY6VT/dt5Shpo6kMY3A63RjouoKodgJoq03kh/PiBQbiR9RFKbN79MDmcHSAf4Avec3GbUNsjqSOfZqGqEbb55il/P4v8xqa/Jjt99eVQxLyz1SD/wlJaQ+BOgIAAAA=","288":"UklGRtoAAABXRUJQVlA4IM4AAABwBQCdASoaABEAPsVWoUwnpKMiMBgIAPAYiWMAVbmD1jvWsWmrsI/fpsYt4oApXhkCjXQAAP7o/za+/cwS1rreSjao3C2L2o8TYVHEAhrAbdnpyHhCxIcDj0AVPQBm/UuobLkcU5r6IOPNbg8cwCNDyn+7CrtSYun/Jqg/U7Jc6WecUx3cax7N4EPjgcOaHqvn3lAq85S3iv3iknA7jmGSWTMrtVP/YioRxJtElOTlbxK5cQMMZ2AgXVQoxhygxdZNaAAlBBRRVsY/WAAAAA==","29":"UklGRiIBAABXRUJQVlA4IBYBAACwBgCdASoVABoAPsVOo00no6MiMBgIAPAYiWwAnTKEdP/encqud6zKmRTk7rsIQrJELsyDqFkbWpfYNJiMcAD+8APkO46VdAgEivelTUKX2jryOEtbTEJ+uNTkw9Xye5St1APleQj6SO9+UraupHwIDRqF5UtBVuWh5sOLBkbUiDpeWeWNxZm11PgLqaEkcbQKpcV1bjfNlW/U5bJ/RQ6NAi0+MV69jAAVm57rwiDqZoLy5/oIsHB8wADYdOgulBLRyl33xyrnSMxrrSDvn/UdNVvV8/n5RDegFP/y5paD5dvL4X0adAJEo8BuJMggl7ND0e1V1U51KY/mEX2M6oi5FdE4FMJ9o5p90JLlRDnrtvRHIwwAAA==","290":"UklGRtYAAABXRUJQVlA4IMoAAACQBQCdASoaABEAPsVWpU0npKOiKAqo8BiJZQARFo7Ro2KZh0+dsB9wuSDpPxgV8WnNWLJogAD+umc0ghm31XLY1/AtWaBEmmku4UzdqZ7mTT89kXrOvODjQOvzLwjy0PrCbH4nor5pF5/zpbihx/GYfeFXybPc9oPsl7+YDjEcjblc7qdoBYNYSNrgMojO1kta9DFAiDQRD5R6GslcI9fEGx60WeNDopFrrqFATZxdJIm074ppfEjx1+cCUrKp60/Mh9qvWCQNKAAA","291":"UklGRgIBAABXRUJQVlA4IPYAAACQBQCdASoaABEAPsVQpEynpCOiMBgIAPAYiWUAA+QI1q8Zivx/f/RrF9MLWsFGhZ9IdK5cAAD33Y9E9nMX52b8crnQZ8CD5B8Qzj+4ok9WUZIKmjfvUeSP4pbIpuFzuJv4xBAXfVVn/xHWVx1aeetA+HXEgWxiYx2TYdZ7ojpvmch9kR27UcfI9Lz3pDcSL/b9yWTZ+3a/XCP/V8C5fAmo5jvBnntaeYzwKE681KQl9nqtT3oz6Mxo33/0xAtvroHjumMhAKvmruuB5i+QM6CKwu8aYfb2kjw9oaPW+2ftfiOf7U9SmFtnxujj7RJu5alkG5MAAAA=","293":"UklGRvgAAABXRUJQVlA4IOwAAAAQBQCdASoaABEAPsVWpU0npKOiKAqo8BiJaAC7KIAVyoaEL8RgIlqzy0nTlexTZ13oAM4U2U7tlf87fyYPaZkbBImu6NUiDmxptdbinVs6FXUo5hkcxHRPw3vcLiZsunTDYvZkLPyACaX0Outyjffxf+Vc47R/+kMmeaZbwv4ytXIYrFnJlha8IdJDdbuDWByRrzJhcr/DAm3W9raVUcMwZ/tHSgKfHOFeBn1RsN557iLCkMhsZ24cxCJwauRzCfRUG3UaUjam4LBGUBeorqUH1+1mcQG3UaVH+uy1nz5/h/g3oKe0Yf4N5rAAAA==","294":"UklGRpYAAABXRUJQVlA4IIoAAAAwBQCdASoaABEAPsVOn0qnpCKhsAgA8BiJZQCw7CIj0OM3n5T16ZIT/idZ/7gz5koWAAD+63KCncuBcSKTZlHEx8XfMgBLjbl411cH/nPZTDz4FTLsyCj/XaRteiWkudl8a9Cc/XsZjPbB3bKweJgZC5quOmlj6imNVYhx9zBtg9u5b1tHRBkcEAA=","296":"UklGRgYBAABXRUJQVlA4IPoAAADwBQCdASoTABoAPsVapk6npSOiKAgA8BiJYgCdMoM2TTAOuwHV0ZyJ3eTyrDDrvGDu3tym9oiJYADLCjhtj63F42Pqw/u06ayGOsOjGWv8OYar81l+st3u/BEoFsTa283vtQLcefvGmAZmhJsFXeur3LmPJbd0kxXl8/JEPRqzylpowMIsZ/X0ijUTywhmgOzlRYVPmwO6P7NbNmKJzHVegLsGLFHfW47KWePWop3eMKe/M9oPcW6jaWQw/HHYnyHY3JssTfLlUes0agDzsfQof4zc15zYsuFE7G9BrLVLjkxwe8+ZX1dVcx8MhCJTv0bhcKgz0E6oAAAA","299":"UklGRuoAAABXRUJQVlA4IN4AAABQBgCdASoSABoAPsVWoUwnpKMiMBgIAPAYiWcAwPdW0WAiyQvTjjDqp+S70ISTZo0DlsgR8YklJa5cAAD+3vFeTIwLplQsR4JaBnU6kEGsVCCFe9VqsHRNwbFe3Nx6ap4ys0VTctxraZbDbV41u54oYuacM1PrlJ8fdw6Pb0K9ZtoHpLpstjync9ypno3+4IUYlPKtxMODLr77kmMmzkcn3DH/GILsXPeV+7Ih8i8FNi+4+lkJy2eoBNSM08SwT8KDFRP3toFi46sl/sWfl/lzfrzsoIYkGY1PNxjyYAA=","3":"UklGRr4AAABXRUJQVlA4ILIAAABQBQCdASoaABEAPsFMpEqnpCOhsBgMAPAYCUAWI+X4NSUaeVobONGwa7+a0mwU2nVAHoAA/u/lh+ML5LrgeSBBRzmxQaQ6AKoUEK052xi7S/FJZ9h3B+0DFbyufMeMH15VrSu0yIWY/xhbyBnKpLf09PUTlXvuR/nVw9ASgJVG+h/GIqSpPjgAYsN59SgIzRLsZOwJAQmkJJUmd1InQDIbFHzcU/TfSrLpIgb0QDnAJ2AA","300":"UklGRtgAAABXRUJQVlA4IMwAAABQBQCdASoaABEAPsVYpE0npSOiKAqo8BiJQBgb0zme3DBRdT7TOCcheavrTDLOuv1QVvQA/UUc07PGOclaapuO4nHPaBnYqDCEg8v3vC9fokIsrf4BTtMybT98bdZxc+U4x1uIIx7k0CQtSlR7VvIR76xRKYd6Gq3wrjlanJ5JJ1TP62VVA9982iCYvvRCdhN18+vgV732jyu5oNa5uWwFDRDwr+E9HSlz137/v/8/1unE2HwKfnyMUHZCFAf2W8Wt0HrWCbIegCkAAAA=","301":"UklGRqIAAABXRUJQVlA4IJYAAABwBQCdASoRABoAPsVSokqnpKMhsAgA8BiJZQCuHB+FisgParzcsWaejKKre/8VWoyuUs8AAP7vS4rydV+sNPxMzt9+xZxF5MEQwEUQFu8TGkdp8DGW0l2RCLfvxZZ4E62FVPQUGjVyFTKlCvuvWbaE+0g8eQ95oa1zcVrM9hn+kN3DKCiXn8mklcsrIeGyTPydF8I0gAA=","302":"UklGRq4AAABXRUJQVlA4IKIAAABQBACdASoaAA8APsVQoksnpKMhsAgA8BiJQBYdg9Itv/FQpeNYYbvj9yVAAP7FgsPgcH2+1pMQ6JJQfGN6LdBwgMjofiV14K5baOhkU6SYODlGxrPLqOwI36/2fIvn0fcwkWE27HBT6EIBETmwZpBMj86iNUXJRpxLp9p64pCX7KEvOXbVAmWB4u0sLrte+8lanq88KTWKjZo7bkZB3DagAAA=","303":"UklGRrYAAABXRUJQVlA4IKoAAADQBACdASoRABoAPsVWp00npKOiKAqo8BiJZwCuHBEkw7HKICKH4WDGf9HGfpbiSAD+3oI/fQy5RJmSeWzOXjjDlpbig9y1poh3/eQSQ2j8v8GuwhJqgME6v33S7kfqg/6yNaSMtlKLDZEucKL35EMxFF5yiYbKh9gYv48CZ4hcQOtBI4H0N8/PSSL7MTJVQAo7hnyEDWqdXM6e/qOWM0snx0jfuxAdrMgwAA==","304":"UklGRooAAABXRUJQVlA4IH4AAADwAwCdASoRABoAPsVap06npSOiKAgA8BiJYwC3uAzpxx2nLAjFCjgAAMkHph8yZtMk897c6MHXQKh8Atd7gN/Q8VkMsKmsxvI1yBbinJXk5yHGBVtgBO07mHYAkw9a2Nq3GYw0WsCOUYeHMbip93Bt5l9RCg1uLy/sBk3AAAA=","305":"UklGRtgAAABXRUJQVlA4IMwAAABQBQCdASoRABoAPsVYpE2npSMiKAqo8BiJZQDA3YxibtlIDKu5UF6AK1OPFe80pgTY2AAA/pwmRP08bULO9y7m2NJgCWyIv3W779fT53jAbwr/sH1op1VTYyICx8C4IjXcpPzM8qLG6kgeToc3NWWJPy/9Thr/xpyoHPt1Yd6NrrAXzCmd/ThsQArOAH4fFp9vvakL8xsLCsfkPxP6p1Qkqw0qrFl5l8TS23dQSIZxqun0+ShvnSkhLvtmPRSXfuotRakTgHwQAxW+AAA=","307":"UklGRswAAABXRUJQVlA4IMAAAAAQBQCdASoVABoAPsVWpU0npKOiKAqo8BiJQBOmUAXoAbTcBXDd3tHCgCOgp9TI7lwAAP7ZThPXDv27j0EnvN+iCc6I/qZBzAxxTLNqEhteBAVt15MUreYkZewr0qAAIJnsZyvaF4OC9VgdJngzQxoIsKjnUDK8fevqizdo056MOnFOHSnCZZWQ+u7RiivemN8ct6hcG+yc3orSwSREy47CCngsl358JdgSdB7iAoRuY/kYg+rvWRyxEk7rXTtOAgA=","309":"UklGRo4AAABXRUJQVlA4IIIAAADwBACdASoaABEAPrlMn0qnJCKhsAwA4BcJYwCw7CHh4fnJLIpdKrk+8vKiC0+h+AAA/u9FXhMoD9aUdgH/jTTaqcQ0uweFAo5aE2R84ZJrKf4lQdFgvR1A0UO2MDscQ8DRIuNfh97pVapb7PcZngXH6BsVE7wQLBy9u4ioTFTQNSgA","31":"UklGRvQAAABXRUJQVlA4IOgAAABwBQCdASoRABoAPsVSoUsnpKMhsAgA8BiJbACdMoMuwJnz9ABu4uNfhD1bYaRszP5ahSsAAPx+W8ujFarj7NixMznravgXanv97BIANxP601UpP5gQTtxZ3KCgoBficgBMLd3mLGE8RR6mvTVu7puAj1OvxkvysnUak1qc3IsaLhfd7xIXeg634ZKfbcj0q1hSqovjmsotdDHcUK+BrezYnFt6RYf1XASAYcESKxhG0vlWmuw/ZX/exCVJpJybJMgSMR1+4ryyWxdCZ0wYvCfwGq6iv8snxlIOUJRA5V5WfQwb0NUuKAAA","311":"UklGRtYAAABXRUJQVlA4IMoAAAAwBQCdASoaABQAPsVYo0wnpaMiMBgIAPAYiWMAtRuOwYqFgQMgoRZZV543shiS8Dv5YAD+9e1TbsHiv9yCDXLcVCo/1Q7AmwhuaawcohyPZStNNh1ZqNrela6p8pwUNm1z2WJUQ8TRVPjUEiDiavrZ4jQBKgySSdQG+WRacdD4ffK7rhbfFCTQY6CoQ6aDUlwFNDTwIDUS+PbsiQkCjcdBCaI63J7B1/eAhhDiqo+dmXIRmWyArNHvrGD6JzhWQJlUP2jny46iKAAA","40":"UklGRgwBAABXRUJQVlA4IAABAABwBQCdASoVABoAPsVYok2npSKiKAqo8BiJQBlAMXmLfUm3FIwG1c8A7dJPqOvW5ysHaCwAAP7w/1BVEGpZhzNvVPrPpc0GtCJM4yIPFOPIbU3fOZzZYYGbBoDhPPxhF99xuPF/J50nbxapN3Ftbr3xLlJ9SlS5ygYBNMrJ0/5Tm0IncgQ6DuvrvXvTMUeVe+/Vr3vpeDfhAtIHxdWq2KoX/X1+eNVD5Cag5zr/0Ak7O6eW69zlmuIo3/UzefQF6z20VSCsfpY/3CTY6ZlWZeudtKhSjbIpwa8ao8i1t5c0ay9lVIV4LIwR8vH43f+6LUqR9IBXkMWWiQ1tpqBp8AAA","41":"UklGRhABAABXRUJQVlA4IAQBAAAwBQCdASoUABoAPsVSokqnpKMhsAgA8BiJZgCdAmwHWiQa8Dj9HtFfbRsTlSAWfZtPoAD9Q3ejPk3ONbV/dxOvFMFEvwcSosW3ZSOCls2ChqNcqNSaoNjUurxp9lBb8XYB498XWcHUWSBdkfXCysbUvDSAL6orX4+pgzGH/lajZSxLPBDdsrfeD2vRD7VhV+OZ134d+lmBKepxQtYl6jemiJNuAosBPHh4/WvX+1PmZOF6YVGLYQm2NbC0HC2Np4F/HeHhlAYQwkzNGRPWyXg9cBqkJiSV5GruOaDOhQguFKy/ZcNr/LYp8Zmp+JFgjOUNfs6YpKDq9auShzysCmkbngAAAA==","42":"UklGRkgBAABXRUJQVlA4IDwBAACQBwCdASoRABoAPsVWo0wnpKMiMBgIAPAYiWYAnTKDyDrVN/wAC7Sd3/fQTLB/ZCgagMkrnCC99R/awDveVwx7tArklAAA92EXg3FmKap2baz7w84BnhWLpMMZYlmSA9+inBcrDdmYw/xt4B4hUZAxsv2yVUFVTYOnC+vvT50Sq/ZtkFUVNOiHZpvc9hJ3mDR3Fkygvr1JU8L0CsI/qAZ78/KvqweHcbpl4zaBfT3kGD59wmuCi5XYoDslI4QGVSmTx8BAXHwEBvQoVAFPodCd03doAxLSeiXOvYIHnPTnK8ZCeDhogcktn1Vhd5C++NfUPI+Hjq+NKF/taVLnxUXOL3xBcjeh0DzIQ0GUlhnVWoj4eNfBp3beciC4GAT4nUBT5m85m2//4oamTCYXGG4/AL0IiHdrQFSQnAAA","43":"UklGRsgAAABXRUJQVlA4ILwAAAAQBQCdASoRABoAPsVYoUwnpSMiMBgIAPAYiWQAv+w0XeJaDshgJ7mxXhwHb3RKZ5IgAP74sx2q+U6JgdKsTdxNFvixvd3CycT0yE6xP5n32R9Anhf376cUfdmYcfWO/pCFXGJyXZ8ESD29abRaxFtxe58Ss62RvBi+Ec2zJb/eTpX9eWM+LybYTn40+d1h6j1yTg5XVheg41cc7Rbf+AtOQI4+5vYwVcEjm5YwXKZHyO/kvmEZAZdFLpNgAA==","44":"UklGRs4AAABXRUJQVlA4IMIAAABQBQCdASoaABQAPsVSokynpKMiMBgIAPAYiUAYG7GWThO8xWeWJ85TK3qepGjxF3h+6EAA/u/EIFJefM3VFD97IA8e5d3zrSeWuuaMoDE2eNtk0BwElA6mjffseIAsVt0dPJrSCqVwNKvqU6c5F5Flaf0Xn21puySu6w6FFeiGP5gkv0JnS89xWhCzAx75mLWeBzcaelpho5QvuBZnlFT3u6BKA/t3Ea09v1StK11EO1yNmJHi/7Y8ktciu+PNZlMAAA==","46":"UklGRiIBAABXRUJQVlA4IBYBAABwBgCdASoUABoAPsVOn0qnpCKhsAgA8BiJZACxHuOA2kgPcA85EuYhgBF7CHefqA/5hYDOItCXXFH5fgAA/UV9t6wGw6Ng2bxUvO2GV3m5F4sVXKbrxzM4VjBdsYVqLtfC8jaeahCN2N8452Ep5t9y4RRr55KY/8VHBfPGYR6kM7gl5q1aITgngAja0Z8/LPWRLC9+mjaYb3/knSBJSfJ0Aht9lM1SwV9D3ZFSVVhAskqSFVTTC2Lz9yNxufXGP8TS29PmdMhJk1o/tsaDydprSHO6EYFWFMvT1oOxsk/X7Trt/5RQ4pCaKmyfGwCPIajx50K0Mz7cLkIFNLXD0eBZ9BD8f9E55jtF+DOXyQ+mt/72QAAAAA==","47":"UklGRrAAAABXRUJQVlA4IKQAAABwBQCdASoaABEAPsVWo0wnpKMiMBgIAPAYiWMAwP0Aif4BuAVqnmBUWcwU74BH52fyvt0wAP72JUXGe/JE2rZMc+0nZUhJm7W21Yo9JPezjLwCwuSOYuMVpAUqUDfPQLKSCTySJxhX8AaZGvToqE4wXEY+Cx0smAy2Zb72kEh+TMfd3bZwNy+P25z2DpnK6Qn8kEATvhsULb2VY7spLS7QDgAAAA==","48":"UklGRuIAAABXRUJQVlA4INYAAACQBACdASoaABEAPsVWpk0npKOiKAqo8BiJZAC1CNigxAiV4mIEDoaBbSsbVcAA/nHANTY7xXqAE3duJFm9u3A1Mxaa97PG9Y4W+iUYW7r6PSdlcD+sOpK75DwVZdUzbQPwEABWXv6Fesv56cVAHBT83BjUKiyXWdwQmunpM/4UEPKWlHOz7h3Oo6UdXirdLtwAw3Oy1fl/c3XxL455Zia6yL0/aObEEAeBGIvh3yLQZgb+aatKM0HVx3a2Y75yfM04uVke2NnmGCnbrK0Qi/dnoMz4EYAA","51":"UklGRsgAAABXRUJQVlA4ILwAAAAwBQCdASoRABoAPsVYpE2npSOiKAqo8BiJQBbdK5AveXFDdGU74DOeeN5KGxnZrTLRgAD+9ZeLCPOnI1FyY3e4U54HV7QZJTJ/JJXCvdnamDFeKb84ZdjeHXTXA5d36XqfDFdSEGnxcSma9P9UYjcOyI/K0nJ43W5GPDHhj4CXrop678OlGMHncxgp4QT1X/pN9QBODOc+UI7E6602vw+rraArjWNdvnzzHCXZOsXHa6cpTL4vdcIfjOoAAA==","53":"UklGRtwAAABXRUJQVlA4INAAAACwBQCdASoaABEAPsVYpE0npSOiKAqo8BiJQBOmZDS4IYGlbfiZzUkE8jSlRmwgdgwvJHvU5gAA/uu4M8apncoRwmfROP7d/GCobMHuEpAbaRnbaanypsN69t4Rd/CpqcFGY1rfSWf/fiFVrfjiyvSpnYmIiP8gUDpPu4NaanP6K9DeWd73IswUJ39h9/IcugjSgLAu6Pj847eDOoF0Df4Jh+UZssWyITZ1WVvop3UZfgwNXV8pE6W8FL+R5NeA1C5UwPUA+4Om79gPQ7sRBSAA","6":"UklGRrYAAABXRUJQVlA4IKoAAADwBACdASoRABoAPsVSo0wnpKMiMBgIAPAYiWUAnQAQ560QeY8AHjg+X9i60zKc1UAA/fz/yb8tUz6LFB5iWW8wbSajsgaufh6+1gPk+Y5e0JiHgSalQnk/gP/COz12GZawGWczbMhDeXBz40B8w2vF8SLsVls5jP0FDcjLdPLe2Iqsmu+opvmYZbSYw2QcOKnR2PbPQaLnzEX7M6Yo4wZwwAYCUMEO5WmgAA==","60":"UklGRt4AAABXRUJQVlA4INIAAACQBQCdASoaABEAPsVQpEynpCOiMBgIAPAYiWgArDKDNGwlGkix6qWs2oelzg3FEpDlVWAcAAD+8QPgTPT1tUXFsyWOJNKm43n/mS6AwQ6PQSrM5uAHMIDVAP9djuKm+VuAEQXivMC4AY7nEBbaI1SWv5SwI68WbDOPtvZ9k9yE5D36n2hoFFEIcFNYSvzKC4kVOOMlgUj8V+tqIh3N6VYnSPyOTyVfQVVYfR8LN5ZHvJ8QSWranyIqWddBFfa0rs+i+2xjGOHFoY+/GiS0O9MmgAA=","61":"UklGRqQAAABXRUJQVlA4IJgAAACwBQCdASoaABEAPsVapk6npSOiKAgA8BiJYwC1GuI73CVDgJDQFM1s7KJyxNjEmRbZAYLDtwAA/vHPz8kca7nNvcwyuVuVHUwIXDTRu4QZs5QCtAkuRKYqgsCdcsksABNqn+QAf/z/y2fKHtiw8ZJ7Ns390P+IWYAQFF0X1gQwnT5T0iQ2D7nSPNK9WyyH4d2f7hUYlUUAAA==","62":"UklGRgABAABXRUJQVlA4IPQAAADQBQCdASoSABoAPsVWp00npKOiKAqo8BiJaADCr1Ds/zwBlVRS+mhUaSIGULBlzdj6zK74pioAAP7AUgbUUqHf62v2VGa/ziLta1btpfOuDG8BNUF51tnzX4fANBtVGGen1zDbX1sPf4XNNPpdvtQnrTuqjtNlEnZ3qxQOaAXIembTMLtwX/tXwoP8NXV5AFuifzuQjfC/628Vn/IGV88eWzX7+K4/Z27vqzOoYlElhsYAoJATnBA+fsDG+cF7f+0vj5+CpPHhv6zgXkV4ZDAjjqUlWzZQupGVwa0xueuEipHeMrimQ3Ci74hqjaYxaEKGNgAA","65":"UklGRrIAAABXRUJQVlA4IKYAAAAwBQCdASoRABoAPsVYo02npSMiKAqo8BiJQBig7/BaHDELekCal78nQibBhNOA+V6VgAD+9+vMmZ4YzZkhHUJcb++vbD3wiV8InvdS+sNqMlikljwBXyuOYMG+pFOWiOK1kOuG5yFW2loPLgIeg/1qJ3TLwVTXEr2ak31Rawh15UbaEmETrMvLWYbQlSjQgNwOpOqyVU9vfGHFOZG2vRx52a4ecAAA","68":"UklGRt4AAABXRUJQVlA4INIAAACQBQCdASoaABEAPsVWpE2npKOiKAqo8BiJYwDG9YxEaAUy4SLMEQ4vdtyWzAJzQD7xO0sZwAD+bAE6E+N7mc15biXhTyherQZR2qYbC8odzt3q7ni+UOVFF6Z67JHUYfclZZqf5jgRRp2LtT0FCTaE8QuqgfnE83COJp3ozKcko+mMrvWuoGjvOQRHmNX6Vx1a3uuDnE2XFX/P0lPt0PuhVuEkUF7CWM6c6enQBXWVF7Vd3s6hO59JoedovjiY//TGIWauN6uAa/Hv/qjp9RoAAAA=","7":"UklGRtwAAABXRUJQVlA4INAAAACQBQCdASoaABEAPsVOpE0no6OiMBgIAPAYiWQAnS/B8OgCyqkWpzRs9fBxRme3lwhgV180wAD+1Qm53Tv+MUiLbNAbdxCzEqUdCv8M+opBz22kf0QPjTWiehExxMyNfX0+/W4XPMuIqfoRYSCAwn6FTwI/yvwJI8zmbeArLsNpfGt89hY0v7OcUC/96uyt5ZHX3KXhgMUZy4N00giuLl1Ai9D0+Wtg/PtqtWuq/UuaP3gAZ86H1BF0xdblfjifsd/r+9KNJlHWvVCAqnfTAAAA","81":"UklGRtgAAABXRUJQVlA4IMwAAAAwBQCdASoaABEAPsVSo0ynpCMiMBgIAPAYiUAWI+Q0t+E0wc+5ggNfnbNkqI0C2Wa2uAD+CwD4p4HkxSzlsuH9TP+JjdzqV3UNBlTZ3i2OD0K5xhJ6SQssHQidfwCvfQpVw/LJytr5ZxPPxwk7IRhOq116V2uY173DSoLpQ6Xs00OGAp6HadanEqT2adcJQ3zUSRJLf4LccStBFH3SeO8jhvC9UcWZ1bc89FbHIb6XEHpX0oldQpCbFZ94UUxI0DyOxiB9obcBS0cZoAA=","84":"UklGRtwAAABXRUJQVlA4INAAAAAQBQCdASoaABQAPsVYpE2npSOiKAqo8BiJYwAAKIXorXLuJWigdU/bQzMZn6UBZO8AAP7pRDlEAmsut9ngvPJdVpeAtWhjIKLVeUbaLKe+SEuz2IfPsJmwTyAF1FbN0WeIu20Q++8ZArqfKYcB9vnmeVgAPe5V6NghtkOdZIF9OtVk5y/Cx+MauzECG0hXovUvu8gk13pEdN4bQgdI/VXlnfv5N3k0wz60eTLumYI9Ct5Ci7qbG4/h+uEASupl7gXDpbco5gLdyidRWVplYAAA","85":"UklGRrwAAABXRUJQVlA4ILAAAADwBACdASoaABEAPsVWpE0npKOiKAqo8BiJYwC/OA5Gv1shWdstaDTJA6IGm9Z/sIAA/r9hwYeyNzndksYjABPIH8rc1cJZMZfoWEdioRnVGUEkA10eDnz1WNKjwPt1/2Pj9YxPl7bzfzg7LXIv0ysh13FV8AMLo5+AeR9K2PKi04SufFrDsf87MRgVokS4PxjWHmCAcLwIR1BC1WlLpKLATLsZSJeGOojm+jNIAAAAAA==","87":"UklGRvQAAABXRUJQVlA4IOgAAABwBQCdASoaABEAPsVWpk0npKOiKAqo8BiJYwDInAgOWYNYTYNYAyEhSasLV+3cty5M3uCoAP7RYDVpgTYeqX3ebr2QRmtsEnc7LGDw0ZkZQ5XiM3wz64i4rwbdmw/+b5yuBEECw1bHx5qqS9m9zY+IyfyuT7AmqIzWhovNKc0f7J5p02wdV36Xhy6PAHk5setk23skPS37Fu2oZ6sxy5m66IGmIipz817J5dKALRmBEQ1VMoSMbVwiS1I4YRi8ixGnu7Q7Qaid9Gf/BdWwZm9Gf/BdWwZtAItpAm4emztkuQH3/fDj55AA","88":"UklGRtYAAABXRUJQVlA4IMoAAACwBQCdASoRABoAPsVSoUqnpKMhsAgA8BiJYwC1CIpJtt0AFG6bXXgukWSOdrvCfz6OSq+GAwAA/fA6defhMYe+9X84yILCeW9bNdNXIq/PWJlSIh2+z9LCFZOitNmqt8bKyE+5OHymaKyYHJXtTVB4jF18VZfvs1+NI3Hm+oDeBfPA0HNAISC4XmaHXPHgGucXzwS8ljb9NqV/5WzHlYskPUn0T9KL8J2kuvi4i6YWT1LKWTCJmAol4jp35PnbMo6nWQNo277CyoAA","90":"UklGRuIAAABXRUJQVlA4INYAAACwBQCdASoaABEAPsVYpE2npSMiKAqo8BiJYgC7MzLsrQ6AWHi7uaRcjeooLYxJGqb4iHtxeXAA/vTT1Bt4Xrizz7GoVHMqsXPstThHM5MD5IFqkmo/woKB07u29woNx8WS0gVw+KBr09n+uR/oLI+hm6NlWQ/Taw6Y8RwqeTMysS1R0nDfyNvMX4B3PbVxRoGn55ImhR7JLXepKrRKxsW7JwApRB5GKBq+H8AQTJ19+GyL4DiIsWYiqY4XlGgAuuBaOrgrfjozO9kp5K5iQ5Ftc4F7gAAA","91":"UklGRhwBAABXRUJQVlA4IBABAACQBgCdASoVABoAPsVSpEynpCOiMBgIAPAYiWIAuwMsHgBpNWhwmf/+f3L9PwP42HZarNIDpp5GADLk3LQAAP7RVlZuOf/ZtQcaf04T/pr7DTSe1abpyrJroQKMWmmNtrQ2hHmg1Cvo3GGW4YcIzV1krga+G8gdSJR2wTLaWaGwnVu5J1icBXITog9/3GlFmgYE3Zwrnx4S+rZRM33XgOOW4PvjIIIdB/+FEjEY4yT9ITKINo7sZY9n15DzMAwCgBIMJUQe9Fdqiw+OmSVmceUvNGijpa8sqLKyJZFoxnfzHLZioMNyOJ+sDw2dLrH9VSiGdGL+uSP0uMAsX9usaqZuebyS6sElJ7yMaErKoVAAAA==","93":"UklGRtYAAABXRUJQVlA4IMoAAABwBQCdASoaABEAPsVQo0ynpCMiMBgIAPAYiUAWI9pp4AB28Ty1x1FQxcGddYFff/MijLAAAPzs4pOKpYOxwChBiE9/IHyARmXRp43RCB1sunmd/hoVad+UnQJA0Ymk1nizAAd4dIhoXrT1J1WjFunxAplDQhUATHj9eijmB0RoeGPLFyIiTxCWclmP0IjUJ/acwhVDMDEKnSxYohXBld6/XOhsF9CAqLbWdYpW9A/EVPG7QzLMBDiI0wNPRYMHvTVFm2CnEa2FbAAA","97":"UklGRr4AAABXRUJQVlA4ILIAAABwBQCdASoUABoAPr1So0qnJSOhsBgMAOAXiUAYUAHsdIY162YmIbNVC+4hhzjIK1qbYpNAAP7KpywjKgDWLb+qw4Jr0yma6CVDZncGpiwVe9GyYRscFLwe425adBAOtbsvBMy4lmj7tw4GwQDIt/Hsc7/ue2StaNrkMvwNFZhaCTeq4Z8k/nExiIY1Uf+O7tC/izREiYlvKdQ2zWWcvuR2N2oLQQ/yPoNXzl2ghQD88jQA","98":"UklGRtIAAABXRUJQVlA4IMYAAADQBQCdASoUABoAPsVQo00npCMiMBgIAPAYiUAQOMiwnHAXKOH/xMSmwOGSkAbKGabfuTXQDDDAAP7EZX/fXR7qP48MvSyck4ycVswWIJCyn5QI2/2mQDCsOn+Rr5/39u+Ne3BvdpVAYJj9JU7vZS/iW82ODYt817bux/AJ00iCWt2ZYUJaSISMaB9bVXKlyF1ufgAtq8h5IZE2h+uIPtiKJcyJlytaSB/ejiRSy3K7CFkpttOQ1oe2PomNYZVRdTfri6Q2AAA=","99":"UklGRsIAAABXRUJQVlA4ILYAAAAwBQCdASoaABEAPsVWp0ynpKOiKAqo8BiJQBUjkAAX4vPfsIYx9oHPmSeu64pm7wuQAAD+7/0eU+qp+RFIwEYpGpMgDmpow4GTMr69JlFVcQckeyq0e+qWSRtOjty08N/RgnN+s3RYsFy6iKRbJvk12DsKq/65gG+jp+qmyvSQiKEiMJtX2cuc2fOxbkEIZtAYGTC9AqzNtdDROG5I+7lSysnZyXOeq7Nn7BZ20rTiMnWc+oIAAA==","v114":"UklGRr4AAABXRUJQVlA4ILIAAAAQBACdASoaAA8APsVQoUqnpKMhsAgA8BiJQBUegvVjRUF/Mim2vvmZcAD+3ak8vnLPwsRLsj81prtprE/OhwVWQ8JuvJaIwfpSS96kSoGVCWRZq6L/f4FazvxNPus/MZEcnFNQeiNd+p9f90Rm+pjQfqONJ75s5kOk82pyGVB2u4sUCP/yZyfosL0mDiLDPtMlan6Nq293E8U2UYRuxTFCLVG34znT3K1yfYPJfBjr0gAA","v1692":"UklGRr4AAABXRUJQVlA4ILIAAADwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJZgCdMoRwIrYApv/TXunV471bZR7oSAAA/ulbyzP3uHRmkU2qtRB5LyFrASlQLTxbAQ2PKZ2fk/jdsxD9c8i/hFQzkwNK9e9tdsSTTf+aZzsLx+Dsu35RCYGFJF6Qry2CqbMtuSdhxP+brsRIs+6cmnCk7mJNvslKiT6jkBGTrVUiGs7OqhbG+UX2P6d9xZfDnGEI0p43AAAA","v22730":"UklGRpIAAABXRUJQVlA4IIYAAACQAwCdASoaAA8APsVQoUqnpKMhsAgA8BiJZgCw7YrwtcQNlp+gAP7vThYVT6BE8kJcUZqr7Ok9/vkIQrsRECmaeBAJztdGnAdIVDQZT/sNcPmW0ln6uj6VaEIU/2otGHk5t56nP28RHIOdg5GqOL3WeAvy1mzKSCAsbtwdvhfLqDDnCwAAAA==","v2707":"UklGRsgAAABXRUJQVlA4ILwAAABQBQCdASoaAA8APsVQoUqnpKMhsAgA8BiJbACdMoR3BtA+gJAAUWQXlM9dj0o94cBiSgAA/u+YbqrIJFzcz+ZDKQ4IeUAX/5aP0ZOn/TsRF2lEfYWZoT6VONb7mwgl3/hSXL8DY3bE8MTVFdv5AVbOTAHI9K47hS1eU80JuVt7C317jdj+McqvMziAUlt6sdClX61IqdrXN74EyePT3gIGxX0vQR9WBMlDt+a/WRomL2AmQbYmA1J2S9wAAA==","v3009":"UklGRp4AAABXRUJQVlA4IJIAAAAQBACdASoaAA8APsVSoUqnpKMhsAgA8BiJQBgbg3FAFio2SMz93ngEQAD+TRoFK4lrbb4tpxXrBRcRUHz5BsmhHIuvbZSZe9/8KfFkBziHy+EjAN202z8kH6OwxfBd03mGl7sVf+5wv1RIaMc9Re72JWhmB26VaGpI7AgZJs1Tof/3zSdHen0BrgU8byygQKAAAA==","v3311":"UklGRrAAAABXRUJQVlA4IKQAAADQBACdASoaAA8APsVOoUqnpCMhsAgA8BiJZQAIEC59WrbJWvNVR9Le4YWpkgipAADMM2NnKE1G4z622Pb+iSqQP/cP0CW/r/uMKpnHyhVS576CJz5ytNROxXmMEdwKE/D/L/6e3o1MMgSX2pBp71+LLCtvuocXJiQuKFBZ28x0ZZd5MY9ILsPzVVG6VfN0z7JMgNgklBwW4VHFy6tEf5h9zAqgAA==","v3338":"UklGRuwAAABXRUJQVlA4IOAAAACQBACdASoaAA8APsVQoUqnpKMhsAgA8BiJYwC7BagR9OkACkSNuRJ75iETdWAA/kEv6ZdSmiPmcCV8Clftl3ssAF1PvHy9Yt3Jvp3ff3sXM3VBHai5w5w2sEp+Q/R73lQoFtZHajaTww5SJ3dPp8UHA8zg6n+ranzEKzmfswoSVB/cqdFSOkGVn8DPr/ClbjLt6Q0BySngZnOaYtbo62Nxlhfx9mkoFgoZVIwTOihE0/T/NlWRSZgRQCfm3FxIVNr19mA0ZBoHSqBGYghaNXmv6aZGqto1+8468RF74nQAAA==","v3352":"UklGRrYAAABXRUJQVlA4IKoAAAAwBACdASoPABoAPsVQoUsnpKMhsAgA8BiJZwC7Ad0jf/ZWujtQJFde5IAA/smByxtrC6Q6YnPZiqnKuQJ0rpl2xgUq0nJA7YCFrM9kJlN12YZpalJs624bcKddE8N3cepRHOlpR+XGHFlsyIduifZD6JD8N2G1S8O64VLDndtdj+zcxH/g9sDW6PGhrXm710tBj6YUmiKy4tKEt3atBCloWr2FM7s5hngAAA==","v3469":"UklGRvAAAABXRUJQVlA4IOQAAACwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJYgC0+f/i2GFZBtUt/ytWJHZqvKDAAP70Naq4/xT2at+Pu7Hs7WuhZ7/KA6nFtnxBaGDIECZJVOFF7IBG8p0a48AZeoSQMBcWPOIEtidGjSpl3y3JpTfprEvSQWE5FYBs5zsEUCqGphbqpJpF418f8JWS0qVxjnWxZ5rqLaBXnKyBAdv4Hea2caqgMtKv6+8Ie+F+uLbVLsL5tJ6CIVz1Z3rfszsgsAvuEloANjJu7QeqJFkXf4fmEOBG2VIeky1t1A1z/m5md3QAAAA=","v4064":"UklGRswAAABXRUJQVlA4IMAAAAAwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJYgCdAYsitmOkWRtqcVWSv7AA/u9bi6VWqZxKYAuESmMnJY9Cc6K16P9Cz2TrBGzGsJjt5ExUaJJdYpUsASgpWwrQ9cCBDkCGLS1NUadp4jC02bn7oAyd+74YB5S02+6WymaLQGFa8nTgcqw4vRlNDKhWSYIoLp0uCRuu6FoF/QyDS3+iGI+cHB+nmkrHE+W6PG/C4tnqf4n1GQguwFAvMAWftqbAAAA=","v40647":"UklGRp4AAABXRUJQVlA4IJIAAAAQBACdASoaAA8ALpFisViip6enh4CQSzAE6ZQAMAmMkXOIhM5oh7meAAD+95jI7phlvg9KhShTTOkddzA9MQT3o0CWOLcL1FtupsFFQK1bLWD47YvXIHAQT7LIFuD2VUPLnfL8vWa/ekbkBOviy4z7F6a75llbuQXQKvX5KG+DW4LJRUL0Byu0zMAQPzDGU8YAAA==","v4132":"UklGRpYAAABXRUJQVlA4IIoAAADwAwCdASoaAA8APsVQoUsnpKMhsAgA8BiJYwCsACPzkpAnS6hNf9QAAP5yMrWoO2ii7Tr4hxCmI+l/qNMZR8klxKSMHWGlB5ANfcWA6JCov2nXe1nmtEeYVO+TyiJ3srt8yAYVlx8PHAjZkZI8KnMyB53D44IMJ/gWQk9nYKA9NBiQFuO5xDBAAAA=","v4145":"UklGRvoAAABXRUJQVlA4IO4AAAAQBQCdASoaAA8APsVQoUqnpKMhsAgA8BiJbACdMoR4TsAQBsRIoaBI0KVY7zqusI2AAP6yPPUTSi7hv/EkzW11TXXyVYWnCGeRnYEGMb5rmbyXXoedrNTx0GtpOThifPJRsLU/Gj5IKKJXL1zFlwyOcOUax6FiA2dwPy6FFl/1SNBH575lyVoQmusViBJXzQoQQw3r1MIAi7/rxym5g9axQR1e3Xs+qrZ9fsqTY9/vin4xqkBK03nDIeMY/F3ViX29lWV8nd+4RYUPkPn52tm3ZZBQmyApar6o+9rN+7/6Zt/2aKLvZrr2v/IAAAAA","v4167":"UklGRt4AAABXRUJQVlA4INIAAADQBACdASoaAA8APsVOoUqnpCMhsAgA8BiJbACdMoAlrxfe0+Cv67Tv3bbgTprskAD+3pgOUldwiN5HGqAgqLTtd9a65edHN46JYUWTvl2b22zktYiISHEKSBR/CjmP294ceSu3AYGIaJqNMnTntAQ7r7e1nEpJ5o0UdXkayOEwapotYF/v4V/kB5xT30i9oxSM34SVQ2KGr2v53rYeCKyL3GYUe86KMre9YIq/jTCedv4wK6FE25N1jve2QcQEiQGCVQChoBx5dg1r+UB03AUQAAA=","v43141":"UklGRsgAAABXRUJQVlA4ILwAAADwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJYwCsBrALO0Yw1BvjGD/xkuaAHsBDpAAA/oi8Q4nTB6PeY+vGuQuBjdanlUEa6uP81IzkvpMH+qemlC8rNMr9y2hAsea8Kc0caVrXotiuzBT9NpgRHX1Ns04OI5mh5R6rZcUwN8L/mz/aQix8OsLW2/4oXTrwvqaLNXb/ggYVqdhWCtNVYJmcOzt6hbyaivS3KQYbxqUsP1jTAJm61RFhnAAAAA==","v43148":"UklGRnoAAABXRUJQVlA4IG4AAADQAwCdASoaAA8APsVQoksnpKMhsAgA8BiJZQC06CB4JIp6YeN6tAAA/unreCbOJEif9KUDeBYY4TWElUqQH+4QVSQ/azr0i3pTEzZFu5NF228274/5jEQKzBeQR27pG3vvXY3c0n5K2Ndq/7wAAA==","v4348":"UklGRuYAAABXRUJQVlA4INoAAABwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJQBhQMXcbGavost22e8TD+jyhGAD8K/GdR3NVKZecac0a9IxvV0vM5B9CXSIrN1f4ZyA50TXELC1oJkqv0b3TvzDTiHonF7d8ghY8p/e8RN2thhA1abKLYyojfIO5vk7acUsNVLTN+EFzHf66oXD0cVZaQVnvTt9PK341cpfWHA668iOUQSmgpxlruc5Yfwc6wK0co17h2Au0X/89iWh+gkZ6a1qfR/FFyI5xmjuONKSug6lPIShnix13tzzhxeFgAA==","v4353":"UklGRpIAAABXRUJQVlA4IIYAAABwBACdASoaAA8APsVSpEqnpKOhsAgA8BiJYwCdIHADA33IMJvUam5dDldUAAD+93unZjXRSYGkTK0aG4zm4hgorFSPxlkYLVWFrCi83Y4UKqn+Nj9BZH6278Knux0UbarF0WscE3ex2RVnpExLNoio0Ad7lJn0Dw+6vYAAio5Kxk4Yq9XAAA==","v43925":"UklGRsIAAABXRUJQVlA4ILYAAACwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJbACdLwAB0k+f23DSqld7WLpcHGAAAP5KtNw0zU5taN2JS28aCEfTDmDHYrW3E/FfMZjizb+/L5y5Gh+otiYQ5FMAZASt5gJi82Y80OTPfTJba2xRsZHix1TxWFBVvXS0bNo4GDa9hdIu4OOVGM/WHnDrqiX8Zcrspn8at0mXtTzefMs6l4cxx+lviG1WzB35TRDyU9GSYIeF1QAAAA==","v44496":"UklGRo4AAABXRUJQVlA4IIIAAAAQBACdASoaAA8APsVOoUqnpCMhsAgA8BiJbACdMoR3ACWMMlHIiY4R8AD2HsFuTYNSMDrO9EpHKVD2zarHRyJwzI2+dL4bgmsYKXzLZcPCMW9fZ3dg4ysx/vEjgcon4LGvySDSp8VeH+d2xv7Hten4U4ShFI1kawoSUUwzRvwGUGAA","v44579":"UklGRs4AAABXRUJQVlA4IMIAAADQBACdASoaAA8APsVOoUqnpCMhsAgA8BiJbACdMoR3AdCsyL49bhLeWpdBLGlEgAD+zE/gL5ka/DvfxiqS6YpZGeqR27mHyE/xJALCuhFKwoJbZTT0vkphFi75UdWR8axh8O4bx6p8ETcoZQ/pN76Jn6kZygej2UR/Zffv0oWAuzUkSEjUKQl7HeIS7tTTCfLI0UrKNW3vZGYkdhtCbbJiy4nJnutFwTXGZWEn/jlGXT3yPJdL+7tOL+pBjkQBAwegAA==","v48264":"UklGRqQAAABXRUJQVlA4IJgAAAAwBACdASoaAA8APsVQoUqnpKMhsAgA8BiJZQC7ACKVZ57+t5x2SecrahAA/sn/KUVhk6dDq37TwwKzXmuYtGVBHIaXNn+vfeT9UB5a4BufVBO0gFaVQNyY9epVJPL/vCPwVvewinqGVusikMWTWQ+EMQzA8pgvyGRuvAeB0yxYUv2aXOjOybGOde1/szYVQKeZ/jrzy5ogAA==","v50032":"UklGRpoAAABXRUJQVlA4II4AAABQBACdASoaAA8APsVQoUqnpKMhsAgA8BiJYgCdABxLnK4WjW+B228tEJYAAP7ALmDOHdXaZoYNCeJ0wLOGfgSrCU8fuGPkz4C34AGCVlNyJFpFq+fcmz2zStC9HQ7EKt4nbq+ukS34390VImV1V9IaZKED8h7/qLiKQmOuE44C1OkYRXxuA//akK8kVjAA","v50037":"UklGRogAAABXRUJQVlA4IHwAAABQBACdASoaAA8APsVQoUsnpKMhsAgA8BiJQBOmUAA6TNPnO4uhVAHlNrQAAMlIPyBbaD8TybuPBj39G7uPKF/R87m+WP1OB1K5sjJq7Oa7yviu8OSBml2Hm3+n1HHbw/b6i8WpRclAuBbM5powamcfNvAf+e2gDiFcAAAA","v50051":"UklGRqQAAABXRUJQVlA4IJgAAAAwBACdASoaAA8APsVOoUqnpCMhsAgA8BiJZgC7MoACDs/RRSErdh2NjYAA/rnxvzKgnk5vMNu7+6iKDIeShoq0u3QJI7v/L5zvCvMVOePGw7fEmHxu99CWi/ZEHiFpDLB8FiBaGZn6nw49iAYnUd9lDz53yQGg1J8JwxIBCDuN5flak7Q8DpbXW9affRRfjBZ5dAgpKIAAAA==","v51057":"UklGRsIAAABXRUJQVlA4ILYAAACQBACdASoaAA8APsVQoUqnpKMhsAgA8BiJYwAD5FIOAJg4Pjhr2Ly2yWOPjAAA/u9H14s1qHxp/yS9xdYCFmdGJZ+WUSn2Pg+5p1jR0SGK/WCUzk6EYItNpGEm2sPRdj/2+OGb8ySf/X6BiDppZk2JcP/W4mWINkqt+4FS+xzOFCQtgrVdrMldHlIfLyB//B6KOmwbSFqT8Fe4XdYqyf9l3zBbwbsdm8BqssvnamA5utK/5OyAAA==","v5110":"UklGRpAAAABXRUJQVlA4IIQAAAAQBACdASoaAA8APsVQokqnpKMhsAgA8BiJYgABHvDbhB7pvyo9DKAgAAD+/rfuuIFBm/r6M6zcCDz7+T1+9DaghlfFZgEGue/eYNvax3WE4/VI3SwzH23cjqnNfPObRfOaKf/V9gYz519Rb2w/hfBLb3VIAat2/YBRTAPpo/nb1xBAAAA=","v5111":"UklGRsIAAABXRUJQVlA4ILYAAABwBACdASoaAA8APsVQoUsnpKMhsAgA8BiJbACdMoAC/JBUCTUIyR9UPVUJAAD+05epsr7odtTyDyUP3i9jb1qujljCB9aHeJaX+qOoY+1vmYokuKl63ZMzFxz4tgCXmeQ295tkV40V73jOlW+q1ip8ClXmzOI7/rMtubcb9pj2vTqsbY5Vm4LWXpPCpS4ELA/eedeqUN0iQPII/n/hL8fYH2YKdeJje+yKH5N4t9BWfrC2gAAAAA==","v513":"UklGRqQAAABXRUJQVlA4IJgAAAAwBACdASoaAA8APsVOoUqnpCMhsAgA8BiJQBadBA3hxkM3D87TvCu/AAAA/vSYfw+86bI973EhfCSsEeXLcBkg2Odq8SO4gCv5OOidIoheDSAep0FXYqXK3KDNNvt9jlsiO3TlawB8PjfKnvKEYXby1kXlPdHMNwI8izZ0UXcRSHp5a1hhCnsg9TjLlE1M6bnoOI0WTAAAAA==","v51689":"UklGRs4AAABXRUJQVlA4IMIAAAAwBQCdASoaAA8APsVQoUqnpKMhsAgA8BiJbACdMoR8jfti13G+AcqMW3BuTlfQIxgsgAD9RMIR4n/uFPzv0mb98ndP1QvNAkOmSEvlOpuJLYqD5m6XEXMCHgbUxIVtBeK/uTNrgSF5iU/zMsdPDXbHQfLHAMIn4CCbbf89KoQqwC2sgKCRXQ503/vg6GW8wKN17UsQ02tqlM2KvApm1kh4M5kKUye8bVcz7/nh38oTr4bvGug6cLtao3syb7+ESLgAAA=="}
const rough=id=>'data:image/webp;base64,'+haze[id]
let mediaColumns=[],gridFrame,scrollInfo=null,driftTimer,stillTimer,lastY=0,stamp=0,driftJob,drifting=false
function solveRows(aspects,w,gap,large=false){
 const desired=w<520?(large?w*.72:w*.414):w<960?(large?w*.45:w*.275):Math.min(large?390:298,w*(large?.292:.191))
 const n=aspects.length,best=Array(n+1).fill(Infinity),next=Array(n)
 best[n]=0
 for(let start=n-1;start>=0;start--){
  let total=0
  for(let end=start;end<Math.min(n,start+9);end++){
   total+=aspects[end]
   const h=(w-gap*(end-start))/total
   const leftover=end===n-1
   const delta=Math.log(h/desired)
   let penalty=delta*delta*(delta<0?1.54:1)
   if(leftover&&delta>0)penalty=Math.min(penalty,.23+(end===start?.14:0))
   if(!leftover&&end===start&&w>900)penalty+=.25
   if(best[end+1]+penalty<best[start]){best[start]=best[end+1]+penalty;next[start]=end+1}
  }
 }
 let result=[]
 for(let i=0;i<n;i=next[i]){
  const stop=next[i],sum=aspects.slice(i,stop).reduce((a,b)=>a+b,0)
  let rowWidth=w
  if(stop===n)rowWidth=Math.min(w,Math.round(sum*desired*1.27+gap*(stop-i-1)))
  result.push({start:i,stop,width:rowWidth})
 }
 return result
}
function arrangeGrid(grid){
 const width=grid.clientWidth
 if(!width||grid._measured===width)return
 grid._measured=width
 const cells=$$('.tile',grid)
 if(!cells.length)return
 const asp=cells.map(t=>ratios[t.dataset.key]||1.5)
 const gap=parseFloat(window.getComputedStyle?.(grid)?.rowGap)||8
 const groups=solveRows(asp,width,gap,grid.classList.contains('big'))
 const batch=document.createDocumentFragment()
 for(const row of groups){
  const band=document.createElement('div')
  band.className='pictureBand'
  if(row.width<width)band.style.maxWidth=row.width+'px'
  for(let i=row.start;i<row.stop;i++){
   const t=cells[i]
   t.style.setProperty('--shape',asp[i])
   t.style.flexGrow=String(asp[i]*4)
   band.appendChild(t)
  }
  batch.appendChild(band)
 }
 grid.replaceChildren(batch)
}
function layoutMedia(){
 mediaColumns=$$('.grid.natural')
 mediaColumns.forEach(arrangeGrid)
}
window.addEventListener('resize',()=>{
 cancelAnimationFrame(gridFrame)
 gridFrame=requestAnimationFrame(()=>{layoutMedia();measureScroll()})
})
/* The first available preview is tiny enough to display before decoding the photograph. */
function progressive(el,id){
 if(!el||!haze[id])return
 const holder=el.parentElement
 holder.style.setProperty('--micro','url("'+rough(id)+'")')
 holder.classList.add('waitImage')
 if(el.complete&&el.naturalWidth){holder.classList.add('gotImage');return}
 el.addEventListener('load',()=>holder.classList.add('gotImage'),{once:true})
}
function mountSurface(){
 layoutMedia()
 for(const img of $$('.openTile>img,.albumLive .poster>img,.motionVideo .poster>img')){
  const key=img.closest('[data-key]')?.dataset.key||img.closest('[data-media]')?.dataset.media
  progressive(img,key)
 }
 for(const img of $$('.cover>img'))progressiveCover(img)
 measureScroll()
}
function progressiveCover(el){
 const id=albums[+detail]?.cover
 if(!id)return
 el.style.backgroundImage='url("'+rough(id)+'")';el.style.backgroundSize='cover'
 if(!el.complete){el.classList.add('waitingCover');el.addEventListener('load',()=>el.classList.remove('waitingCover'),{once:true})}
}
function handleSharp(img,low){
 if(!img||!low)return
 const ready=()=>{
  if(!img.isConnected)return
  img.classList.add('sharp')
  if(reduceMotion()){low.remove();return}
  low.classList.add('dissolving')
  setTimeout(()=>low.remove(),340)
 }
 img.onerror=()=>low.classList.add('fallbackPrint')
 if(img.complete&&img.naturalWidth)ready()
 else if(img.decode)img.decode().then(ready,()=>{if(img.naturalWidth)ready();else low.classList.add('fallbackPrint')})
 else img.onload=ready
}
function sceneLight(id,story=false){
 const host=story?screenBox:$('.photoPaper')
 if(!host)return
 const back=document.createElement('div')
 back.className='lightBounce'
 back.style.backgroundImage='url("'+rough(id)+'")'
 const old=$('.lightBounce:not(.fading)',host)
 if(old){old.classList.add('fading');setTimeout(()=>old.remove(),550)}
 host.prepend(back)
 if(!reduceMotion())animatePart(back,[{opacity:0},{opacity:story?.04:.05}],410)
}
/* Only one cover or video may preview at any time. */
let wrist=null,blockCard=null,blockUntil=0,held=null
const liveSelector='.albumLive,.motionVideo,.openTile[data-video]'
const coverTours=[
 ['2','29','0','3'],['44','42','68','81'],['90','104','98','111'],['139','116','120','143'],['148','156','163','166'],
 ['174','181','193','178'],['206','212','214','231'],['235','232','245','253'],['268','270','285','288'],['294','290','305','311']
]
function stopPreview(instant=false){
 const p=wrist;if(!p)return
 if(p.touch&&p.started){blockCard=p.el;blockUntil=performance.now()+650}
 wrist=null
 clearTimeout(p.delay);clearTimeout(p.tour);clearTimeout(p.end)
 p.el.classList.remove('touring','hasClip')
 for(const node of $$('.peek',p.el)){
  node.classList.remove('arrived')
  const dispose=()=>{
   if(node.tagName==='VIDEO'){node.pause();node.removeAttribute('src');node.load?.()}
   node.remove()
  }
  if(node.tagName==='VIDEO')node.pause()
  if(instant||reduceMotion())dispose();else setTimeout(dispose,300)
 }
}
function startPreview(el,touch=false,e=null){
 if(!el||el===wrist?.el||viewer||panel.open||lock.open||choosing||document.hidden)return
 if(reduceMotion()||window.navigator?.connection?.saveData)return
 stopPreview(true)
 const state={el,touch,x:e?.clientX,y:e?.clientY,started:false}
 wrist=state
 state.delay=setTimeout(()=>{
  if(wrist!==state)return
  if(!el.isConnected||panel.open||screenBox.open||lock.open||document.hidden)return stopPreview(true)
  state.started=true
  if(state.touch)held=state.el
  if(el.classList.contains('albumLive'))coverTour(state)
  else playPreview(state)
 },touch?425:el.classList.contains('albumLive')?535:340)
}
function coverTour(p){
 const poster=$('.poster',p.el),g=albums[+p.el.dataset.do.split(':')[1]]
 const chain=coverTours[g.id].filter(id=>id!==g.cover).slice(0,3)
 p.el.classList.add('touring')
 let i=0
 function swapImage(){
  if(wrist!==p||!p.el.isConnected)return
  if(i>=chain.length){stopPreview();return}
  const pic=document.createElement('img')
  pic.className='peek';pic.alt='';pic.setAttribute('aria-hidden','true')
  pic.onload=()=>{
   if(wrist!==p)return
   const previous=$('.peek.arrived',poster)
   requestAnimationFrame(()=>{if(wrist===p)pic.classList.add('arrived')})
   if(previous)setTimeout(()=>previous.remove(),450)
   p.tour=setTimeout(swapImage,1550)
  }
  pic.onerror=()=>{if(wrist===p)stopPreview()}
  poster.appendChild(pic);pic.src=thumb(byID(chain[i++]))
 }
 swapImage()
}
function playPreview(p){
 const holder=$('.poster',p.el)||p.el
 const id=p.el.dataset.video||p.el.dataset.media,x=byID(id)
 if(!x?.dur)return stopPreview()
 const vid=document.createElement('video')
 vid.muted=true;vid.defaultMuted=true;vid.playsInline=true
 vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.setAttribute('aria-hidden','true')
 vid.className='peek';vid.preload='auto'
 vid.onplaying=()=>{
  if(wrist!==p){vid.pause();return}
  p.el.classList.add('hasClip');vid.classList.add('arrived')
  clearTimeout(p.end);p.end=setTimeout(()=>{if(wrist===p)stopPreview()},3800)
 }
 vid.onended=vid.onerror=()=>{if(wrist===p)stopPreview()}
 vid.src=asset('m/'+id+'.mp4')
 holder.appendChild(vid)
 vid.play().catch(()=>{if(wrist===p)stopPreview()})
}
main.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch'||saveData())return
 const target=e.target.closest(liveSelector)
 if(target&&!target.contains(e.relatedTarget))startPreview(target)
})
main.addEventListener('pointerout',e=>{
 const p=wrist
 if(p&&!p.touch&&p.el.contains(e.target)&&!p.el.contains(e.relatedTarget))stopPreview()
})
main.addEventListener('pointerdown',e=>{
 held=null;blockCard=null
 if(e.pointerType!=='touch')return
 if(e.isPrimary===false){stopPreview(true);return}
 startPreview(e.target.closest(liveSelector),true,e)
},{passive:true})
main.addEventListener('pointermove',e=>{
 const p=wrist
 if(p?.touch&&Math.hypot(p.x-e.clientX,p.y-e.clientY)>12)stopPreview(true)
},{passive:true})
document.addEventListener('pointerup',()=>{
 if(held){blockCard=held;blockUntil=performance.now()+580;held=null}
 if(wrist?.touch)stopPreview()
},true)
document.addEventListener('pointercancel',()=>{held=null;stopPreview(true)},true)
main.addEventListener('contextmenu',e=>{if(e.target.closest(liveSelector)&&(wrist?.touch||held))e.preventDefault()})
main.addEventListener('click',e=>{
 if(blockCard&&performance.now()<blockUntil&&blockCard.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();blockCard=null}
},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview(true)})
window.addEventListener('blur',()=>stopPreview(true))


/* Shared album cover and title, plus a short reveal of the first row. */
let sourceCard=null,sharedCover=null
function rememberSource(e){
 const target=e.target.closest?.('.albumLive,.hero,.card[data-do^="month:"]')
 sourceCard=target||null
}
document.addEventListener('click',rememberSource,true)
function captureAlbum(id){
 if(reduceMotion()||!document.body.animate)return null
 let box=sourceCard
 if(!box?.isConnected||!main.contains(box))return null
 if(box.classList.contains('hero')&&+id!==featured[hero])return null
 const source=$('.poster',box)||box
 const base=$('img:not(.oldSlide):not(.peek)',source)
 const pic=$('.peek.arrived',source)||base
 const title=$('h3,.heroName',box)
 if(!pic||!title)return null
 const rect=source.getBoundingClientRect()
 if(!rect.width||rect.bottom<=0||rect.top>=innerHeight)return null
 return {rect,source:pic.currentSrc||pic.src,title:title.getBoundingClientRect(),size:parseFloat(getComputedStyle(title).fontSize),corner:getComputedStyle(box.classList.contains('albumLive')?box:source).borderRadius,hero:box.classList.contains('hero')}
}
function coverFlight(info){
 const dest=$('.cover>img',main),title=$('.intro h1',main)
 if(!info||!dest||!title||!dest.animate)return
 const to=dest.getBoundingClientRect(),old=info.rect
 if(!to.width||!to.height||!old.height)return
 const wrap=document.createElement('div')
 wrap.className='flyAlbum'
 const image=document.createElement('img')
 image.alt='';image.src=info.source;image.style.objectPosition=getComputedStyle(dest).objectPosition||'center';wrap.appendChild(image)
 wrap.setAttribute('aria-hidden','true')
 document.body.appendChild(wrap)
 const corner=innerWidth<=720?'var(--round) var(--round) 0 0':'var(--round) 0 0 var(--round)'
 Object.assign(wrap.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',borderRadius:corner})
 const time=425
 const morph=animatePart(wrap,[
  {left:old.left+'px',top:old.top+'px',width:old.width+'px',height:old.height+'px',borderRadius:info.corner||'18px',opacity:1},
  {opacity:1,offset:.57},
  {left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',borderRadius:corner,opacity:0}
 ],time)
 const edge=title.getBoundingClientRect(),style=getComputedStyle(title),k=info.size/parseFloat(style.fontSize)
 const label=title.cloneNode(true)
 label.className='flyingTitle'
 label.setAttribute('aria-hidden','true')
 Object.assign(label.style,{left:edge.left+'px',top:edge.top+'px',width:edge.width+'px',fontSize:style.fontSize,fontWeight:style.fontWeight,lineHeight:style.lineHeight,color:style.color,letterSpacing:style.letterSpacing})
 document.body.appendChild(label)
 const from='translate('+(info.title.left-edge.left)+'px,'+(info.title.top-edge.top)+'px) scale('+k+')'
 const labelMotion=animatePart(label,[{color:info.hero?'#fff':style.color,opacity:.88,transform:from},{transform:'none',opacity:1,offset:.8},{opacity:0,transform:'none'}],time)
 animatePart(title,[{opacity:0},{opacity:1}],88,310)
 if(labelMotion)labelMotion.finished.then(()=>label.remove(),()=>label.remove());else label.remove()
 animatePart(dest,[{opacity:0},{opacity:1}],235,105)
 for(const node of $$('.intro>:not(h1),.back,.groupbar',main))animatePart(node,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],255,118)
 $$('.tile',main).slice(0,12).forEach((t,i)=>animatePart(t,[{opacity:0,transform:'translateY(17px)'},{opacity:1,transform:'translateY(0)'}],315,120+Math.min(i*23,140)))
 sharedCover=wrap
 if(morph)morph.finished.then(()=>wrap.remove(),()=>wrap.remove());else wrap.remove()
}
function scrollSnapshot(){
 return {shelves:$$('.belt',main).map(b=>[b.id,b.scrollLeft]),id:featured[hero]}
}
function restoreShelves(meta){
 if(!meta)return
 for(const [name,left] of meta.shelves||[]){const b=$('#'+name);if(b)b.scrollLeft=left}
 initBelts()
}
/* Scroll feedback appears only while moving, with no permanent timeline controls. */
function measureScroll(){
 document.body.classList.toggle('compactBar',scrollY>84)
 if(view!=='feed'&&scrollInfo)scrollInfo.classList.remove('visible')
}
function currentScrollDate(){
 let found=$$('section[id^="date"]',main)
 if(found.length){
  const line=Math.min(innerHeight*.43,400)
  const active=found.filter(n=>n.getBoundingClientRect().top<=line).pop()||found[0]
  return month(albums[Number(active.id.slice(4))])
 }
 const x=byID(document.elementFromPoint?.(innerWidth*.5,innerHeight*.45)?.closest?.('[data-key]')?.dataset.key)
 if(x)return month(group(x))
 if(view==='album')return month(albums[+detail])
 return ''
}
function endDrift(){
 drifting=false
 document.body.classList.remove('gliding')
 scrollInfo?.classList.remove('visible')
}
function senseScroll(){
 driftJob=0
 const now=performance.now(),delta=Math.abs(scrollY-lastY),velocity=delta/Math.max(12,Math.min(48,now-stamp))
 lastY=scrollY;stamp=now
 measureScroll()
 if(viewer||panel.open||lock.open||document.hidden||scrollY<45||!$('.grid',main)){endDrift();return}
 if(!drifting&&(velocity<1.18||delta>innerHeight*.95))return
 if(!drifting){drifting=true;document.body.classList.add('gliding')}
 const display=currentScrollDate()
 if(!scrollInfo){
  scrollInfo=document.createElement('div');scrollInfo.className='movingDate';scrollInfo.setAttribute('aria-hidden','true');document.body.appendChild(scrollInfo)
 }
 if(display&&scrollInfo.textContent!==display)scrollInfo.textContent=display
 scrollInfo.classList.toggle('visible',!!display)
 clearTimeout(driftTimer);driftTimer=setTimeout(endDrift,185)
}
document.addEventListener('scroll',()=>{
 stopPreview(true)
 if(!driftJob)driftJob=requestAnimationFrame(senseScroll)
},{passive:true})
/* Remember where the viewer ended, even if the next frame belongs to another month. */
function stageUnderlay(x,v){
 const el=photoOrigin(x)
 if(!el)return
 const r=el.getBoundingClientRect()
 if(!r.width)return
 if(r.top<77||r.bottom>innerHeight-(innerWidth<781?90:12)){
  el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  v.startY=scrollY
 }
}
function lastPosition(x,v){
 const target=photoOrigin(x)
 if(!target)return
 const r=target.getBoundingClientRect()
 if(r.width&&(r.top<72||r.bottom>innerHeight-(innerWidth<781?83:8))){
  target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
 }
 if(view==='feed'&&scope==='all')storePosition({id:x.id,year,mode})
}
function storePosition(record){try{sessionStorage.setItem('family-album-flow-position',JSON.stringify(record))}catch{}}
function restorePosition(){
 let p
 try{p=JSON.parse(sessionStorage.getItem('family-album-flow-position'))}catch{}
 if(!p||!byID(p.id)||!['all','video','photo'].includes(p.mode)||p.year&&!years.includes(p.year))return
 const target=byID(p.id)
 if(!group(target).date.startsWith(p.year||'')||p.mode==='photo'&&target.dur||p.mode==='video'&&!target.dur)return
 view='feed';scope='all';year=p.year||'';mode=p.mode;render()
 requestAnimationFrame(()=>{if(view==='feed')photoOrigin(target)?.scrollIntoView({block:'center',behavior:'instant'})})
}
window.addEventListener('pagehide',()=>{
 if(view!=='feed'||scope!=='all'){storePosition(null);return}
 const top=viewer?viewer.items[viewer.i]:null
 const cell=top||byID(document.elementFromPoint?.(innerWidth*.42,innerHeight*.44)?.closest?.('[data-key]')?.dataset.key)
 if(!top&&scrollY<50)storePosition(null)
 else if(cell)storePosition({id:cell.id,year,mode})
})
/* Controls recede after a pause. Keyboard focus and touch gestures take priority. */
function wakeControls(e){
 if(!viewer||viewer.closing)return
 if(e?.type==='pointerdown'&&dragData&&screenBox.classList.contains('resting'))dragData.revealed=true
 clearTimeout(stillTimer);screenBox.classList.remove('resting')
 if(e?.type==='keydown'||reduceMotion())return
 const fine=e?.pointerType!=='touch'&&window.matchMedia?.('(hover:hover) and (pointer:fine)').matches
 if(!fine&&viewer.story)return
 const session=viewer
 stillTimer=setTimeout(()=>{
  if(viewer!==session||viewer.closing||panel.open||lock.open||dragData||scrubState||document.hidden)return
  if(document.activeElement?.matches?.('button:focus-visible')&&screenBox.contains(document.activeElement))return
  if(fine&&screenBox.querySelector('.photoTop:hover,.photoFoot:hover,.vbar:hover,.vfoot:hover'))return
  if(!screenBox.classList.contains('uncluttered'))screenBox.classList.add('resting')
 },fine?3300:4900)
}
for(const ev of ['pointermove','pointerdown','pointerenter','keydown','focusin'])screenBox.addEventListener(ev,wakeControls,{passive:true})
panel.addEventListener('close',()=>wakeControls())
function stopAmbient(){
 clearTimeout(stillTimer);endDrift();clearScrubbing()
}


/* Finger-following filmstrip. While dragging we switch lightweight posters only. */
let scrubState=null,swallowedUntil=0,scrubRAF=0
function scrubBegin(e){
 const strip=e.target.closest('.filmStrip')
 if(!strip||!viewer||viewer.story||viewer.closing||e.button>0||e.isPrimary===false)return
 const tiles=$$('.filmItem',strip)
 if(tiles.length<2)return
 const stride=tiles[1].offsetLeft-tiles[0].offsetLeft
 if(!stride)return
 scrubState={pid:e.pointerId,start:e.clientX,x:e.clientX,idx:viewer.i,strip,tiles,stride,origin:tiles[0].offsetLeft+tiles[0].offsetWidth/2,rect:strip.getBoundingClientRect(),active:false,session:viewer}
}
function positionInStrip(s){
 return Math.min(s.tiles.length-1,Math.max(0,(s.x-s.rect.left+s.strip.scrollLeft-s.origin)/s.stride))
}
function showSmallFrame(s){
 const ratio=positionInStrip(s),index=Math.round(ratio)
 if(s.idx!==index||!s.placeholder){
  s.idx=index
  const x=s.session.items[index]
  if(!s.placeholder){
   s.placeholder=document.createElement('div')
   s.placeholder.className='stripGhost'
   $('.photoZone').appendChild(s.placeholder)
  }
  const image=document.createElement('img')
  image.src=thumb(x);image.alt=x.label
  s.placeholder.replaceChildren(image)
  const rect=$('.photoZone')
  const width=Math.min(rect.clientWidth,rect.clientHeight*ratios[x.id])
  s.placeholder.style.width=width+'px'
  s.placeholder.style.height=(width/ratios[x.id])+'px'
  if(x.dur)s.placeholder.insertAdjacentHTML('beforeend','<span>'+icon('play')+time(x.dur)+'</span>')
  $('.placeDate').innerHTML='<b>'+date(group(x))+'</b><small>'+group(x).place+' · '+(s.idx+1)+' из '+s.tiles.length+'</small>'
  $('.underPhoto').textContent=notes[x.id]||''
  $('.photoPaper').style.setProperty('--follow-color','url("'+rough(x.id)+'")')
 }
 if(s.near){for(const t of s.near)t.style.removeProperty('--focus')}
 s.near=[]
 for(let j=Math.max(0,index-2);j<=Math.min(index+2,s.tiles.length-1);j++){
  s.tiles[j].style.setProperty('--focus',Math.max(0,1-Math.abs(j-ratio)/1.68))
  s.near.push(s.tiles[j])
 }
 if(s.current!==s.tiles[index]){
  s.current?.classList.remove('underFinger');s.current=s.tiles[index]
  s.current.classList.add('underFinger')
 }
}
function scrubTick(){
 scrubRAF=0
 const s=scrubState
 if(!s?.active||s.session!==viewer)return
 const inset=Math.min(62,s.rect.width*.16)
 const room=(s.x<s.rect.left+inset)?s.x-(s.rect.left+inset):(s.x>s.rect.right-inset?s.x-(s.rect.right-inset):0)
 if(room){
  const before=s.strip.scrollLeft
  s.strip.scrollLeft+=Math.max(-12,Math.min(12,room*.22))
  if(before!==s.strip.scrollLeft)scrubRAF=requestAnimationFrame(scrubTick)
 }
 showSmallFrame(s)
}
function scrubMove(e){
 const s=scrubState;if(!s||s.pid!==e.pointerId)return
 s.x=e.clientX
 if(!s.active){
  if(Math.abs(s.x-s.start)<5)return
  s.active=true;s.strip.setPointerCapture?.(e.pointerId)
  s.strip.scrollTo?.({left:s.strip.scrollLeft,behavior:'instant'})
  const clip=$('.framed video');s.playing=clip&&!clip.paused
  clip?.pause()
  screenBox.classList.add('skimming')
 }
 if(!scrubRAF)scrubRAF=requestAnimationFrame(scrubTick)
}
function clearScrubbing(){
 const s=scrubState;scrubState=null
 cancelAnimationFrame(scrubRAF);scrubRAF=0
 if(!s)return
 s.placeholder?.remove();s.current?.classList.remove('underFinger')
 if(s.near)for(const t of s.near)t.style.removeProperty('--focus')
 screenBox.classList.remove('skimming')
 $('.photoPaper')?.style.removeProperty('--follow-color')
 if(s.strip.hasPointerCapture?.(s.pid))s.strip.releasePointerCapture(s.pid)
}
function scrubEnd(e){
 const s=scrubState
 if(!s||e.pointerId!==s.pid)return
 if(!s.active){clearScrubbing();return}
 const v=s.session
 const next=e.type==='pointercancel'?v.i:Math.round(positionInStrip(s))
 swallowedUntil=performance.now()+220
 clearScrubbing()
 if(v!==viewer)return
 if(v.i!==next){
  v.i=next;v.fromStrip=true;viewPhoto()
 }else{
  const x=v.items[v.i]
  $('.placeDate').innerHTML='<b>'+date(group(x))+'</b><small>'+group(x).place+' · '+(v.i+1)+' из '+v.items.length+'</small>'
  redrawCaption();alignStrip(true)
  if(s.playing)$('.framed video')?.play().catch(()=>{})
 }
 wakeControls(e)
}
screenBox.addEventListener('pointerdown',scrubBegin)
screenBox.addEventListener('pointermove',scrubMove)
screenBox.addEventListener('pointerup',scrubEnd)
screenBox.addEventListener('pointercancel',scrubEnd)
screenBox.addEventListener('dragstart',e=>{if(e.target.closest('.filmStrip'))e.preventDefault()})
screenBox.addEventListener('click',e=>{
 if(e.detail!==0&&performance.now()<swallowedUntil&&e.target.closest('.filmStrip')){e.preventDefault();e.stopImmediatePropagation()}
},true)
function setFootprint(x){
 const empty=!notes[x.id]?.trim()
 const header=$('.barRight')
 if(!header)return
 const stub=$('.blankPencil',header)
 const bareBefore=screenBox.classList.contains('noWriting')
 screenBox.classList.toggle('noWriting',empty)
 if(!empty&&stub)stub.remove()
 if(empty&&!stub)header.insertAdjacentHTML('beforeend',circ('caption','edit','Добавить подпись','blankPencil'))
 if(bareBefore!==empty&&$('.framed')?.dataset.file===x.id)sizePicture()
}
function textInSequence(v,first,stripMode){
 const where=$('.placeDate')
 const notesRow=$('.underPhoto')
 const anchor=v.story?$('.vfoot .caption small'):where
 const cap=v.story?$('.vfoot .caption strong'):notesRow
 const gap=stripMode?0:150
 if(first&&!v.story)for(const n of $$('.barLeft,.barRight,.photoStage>.circle,.filmStrip'))animatePart(n,[{opacity:0},{opacity:1}],205,95)
 if(anchor)animatePart(anchor,[{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'none'}],195,gap)
 if(cap&&cap.textContent)animatePart(cap,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],215,stripMode?40:gap+80)
}


render()
restorePosition()
liftLayout()

connectHistory()
