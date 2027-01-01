'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
const main=$('#main'),panel=$('#panel'),screenBox=$('#screen'),lock=$('#lock'),pop=$('#float')
const icons={
 search:'<circle cx="10.8" cy="10.8" r="7.6"/><path d="m16.5 16.5 4.4 4.4"/>',
 heart:'<path d="M20.7 5.5a5.55 5.55 0 0 0-7.8 0L12 6.4l-.9-.9a5.55 5.55 0 0 0-7.8 7.9l8.7 8 8.7-8a5.6 5.6 0 0 0 0-7.9Z"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 play:'<path stroke="none" fill="currentColor" d="M5 4.5A1.8 1.8 0 0 1 7.7 3L21 10.5a1.75 1.75 0 0 1 0 3L7.7 21A1.8 1.8 0 0 1 5 19.5Z"/>',
 pause:'<path stroke-width="5" d="M7.5 5v14m9-14v14"/>',prev:'<path d="m14.8 5.8-6.2 6.2 6.2 6.2"/>',next:'<path d="m9.2 5.8 6.2 6.2-6.2 6.2"/>',down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',
 spark:'<path d="M10 4c1.1 6.6 2.2 7.9 8 9-5.8 1.2-6.9 2.6-8 9-1.3-6.4-2.4-7.8-8-9 5.6-1.1 6.7-2.4 8-9Zm8-2v6m-3-3h6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 feed:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m4 17 5-5 3 3 4-5 5 6"/><circle cx="8" cy="8" r="1.1"/>',
 albums:'<rect x="2.5" y="7.8" width="19" height="13.2" rx="2.6"/><path d="M5 5h14M8 2h8"/>',
 sets:'<path d="m12 2 10 5.5L12 13 2 7.5 12 2ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5"/>',
 video:'<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
 x:'<path d="M5 5l14 14M19 5 5 19"/>',plus:'<path d="M5 12h14M12 5v14"/>',check:'<path d="m4 12 5 5 11-11"/>',
 key:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 5v2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5M7 10h6m-3-3v6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 shuffle:'<path d="M3 5h2c6 0 7 14 13 14h3m-3-3 3 3-3 3M3 19h2c2 0 3-2 4-4m6-8c1-1 2-2 4-2h2m-3-3 3 3-3 3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',edit:'<path d="m16 4 4 4m-17 13 5-1L21 7a2.8 2.8 0 0 0-4-4L4 16Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 minus:'<path d="M5 12h14"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
}
const icon=(i,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(fill?'currentColor':'none')+'">'+icons[i]+'</svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(action,content,cls='',label='')=>'<button type="button" data-do="'+esc(action)+'" class="'+cls+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+content+'</button>'
const circ=(ac,i,label,cls='',filled=false)=>btn(ac,icon(i,filled),'circle '+cls,label)
const asset=p=>p
const logo="<svg class=\"mast\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 20941 1959\" width=\"1200\" height=\"112.258\" role=\"img\" aria-label=\"СЕМЕЙНЫЙ АЛЬБОМ\">\n  <title>СЕМЕЙНЫЙ АЛЬБОМ</title>\n  <path fill=\"#000\" fill-rule=\"nonzero\" d=\"M692 1959Q494 1959 337.5 1869Q181 1779 90.5 1608Q0 1437 0 1195Q0 952 91 780.5Q182 609 339 519Q496 429 692 429Q819 429 928.5 464.5Q1038 500 1123 568Q1208 636 1262 734.5Q1316 833 1333 959H1024Q1014 897 985.5 849.5Q957 802 914.5 768.5Q872 735 817 717.5Q762 700 698 700Q582 700 494.5 758Q407 816 358.5 926.5Q310 1037 310 1195Q310 1356 359 1466Q408 1576 495 1632Q582 1688 697 1688Q761 1688 815.5 1670.5Q870 1653 913.5 1619.5Q957 1586 985.5 1538Q1014 1490 1025 1429H1334Q1322 1533 1272.5 1628Q1223 1723 1141 1798Q1059 1873 946 1916Q833 1959 692 1959ZM1486 1939V449H2483V702H1791V1062H2431V1311H1791V1686H2485V1939ZM2672 1939V449H3140L3382 1133Q3397 1181 3416.5 1257Q3436 1333 3456 1421Q3476 1509 3493.5 1592Q3511 1675 3522 1736H3463Q3474 1676 3491.5 1593.5Q3509 1511 3529 1423Q3549 1335 3568.5 1258Q3588 1181 3603 1133L3841 449H4311V1939H4004V1237Q4004 1188 4005.5 1115Q4007 1042 4009.5 957.5Q4012 873 4014 787.5Q4016 702 4017 626H4036Q4017 709 3994 797.5Q3971 886 3947.5 969Q3924 1052 3903 1121.5Q3882 1191 3867 1237L3620 1939H3363L3112 1237Q3097 1191 3076 1122.5Q3055 1054 3031.5 971Q3008 888 2984 799.5Q2960 711 2939 626H2962Q2963 698 2965 783Q2967 868 2969.5 953.5Q2972 1039 2973.5 1112.5Q2975 1186 2975 1237V1939ZM4503 1939V449H5500V702H4808V1062H5448V1311H4808V1686H5502V1939ZM6980 1939H6668V1254Q6668 1203 6671.5 1122.5Q6675 1042 6681 943Q6687 844 6693 736H6732Q6672 858 6628 945.5Q6584 1033 6545 1105.5Q6506 1178 6457 1255L6030 1939H5689V449H6001V1164Q6001 1224 5997 1310Q5993 1396 5987.5 1490Q5982 1584 5975 1667H5943Q5982 1563 6020.5 1480Q6059 1397 6096.5 1329Q6134 1261 6169 1203L6640 449H6980ZM6309 311Q6211 311 6133.5 269.5Q6056 228 6010 157.5Q5964 87 5964 0H6139Q6139 63 6187.5 105Q6236 147 6309 147Q6381 147 6429.5 105Q6478 63 6478 0H6654Q6654 87 6608.5 157.5Q6563 228 6485 269.5Q6407 311 6309 311ZM7172 1939V449H7477V1051H8126V449H8432V1939H8126V1304H7477V1939ZM8822 972H9196Q9371 972 9498 1030Q9625 1088 9695 1195Q9765 1302 9765 1449Q9765 1599 9695.5 1709Q9626 1819 9498.5 1879Q9371 1939 9196 1939H8624V449H8929V1691H9196Q9321 1691 9391 1626Q9461 1561 9461 1446Q9461 1374 9429.5 1323Q9398 1272 9338.5 1244Q9279 1216 9196 1216H8822ZM10236 449V1939H9931V449ZM11719 1939H11407V1254Q11407 1203 11410.5 1122.5Q11414 1042 11420 943Q11426 844 11432 736H11471Q11411 858 11367 945.5Q11323 1033 11284 1105.5Q11245 1178 11196 1255L10769 1939H10428V449H10740V1164Q10740 1224 10736 1310Q10732 1396 10726.5 1490Q10721 1584 10714 1667H10682Q10721 1563 10759.5 1480Q10798 1397 10835.5 1329Q10873 1261 10908 1203L11379 449H11719ZM11048 311Q10950 311 10872.5 269.5Q10795 228 10749 157.5Q10703 87 10703 0H10878Q10878 63 10926.5 105Q10975 147 11048 147Q11120 147 11168.5 105Q11217 63 11217 0H11393Q11393 87 11347.5 157.5Q11302 228 11224 269.5Q11146 311 11048 311ZM12239 1939 12748 449H13148L13670 1939H13331L13092 1220Q13049 1081 13004.5 915.5Q12960 750 12911 554H12978Q12930 751 12888.5 917.5Q12847 1084 12806 1220L12576 1939ZM12557 1593V1354H13352V1593ZM13745 1939V1686H13785Q13860 1686 13901 1646Q13942 1606 13963.5 1509Q13985 1412 13999 1239L14064 449H15071V1939H14765V702H14340L14287 1334Q14271 1510 14235 1627Q14199 1744 14139 1812.5Q14079 1881 13993 1910Q13907 1939 13792 1939ZM15449 972H15823Q15998 972 16125 1030Q16252 1088 16322 1195Q16392 1302 16392 1449Q16392 1599 16322.5 1709Q16253 1819 16125.5 1879Q15998 1939 15823 1939H15251V449H15556V1691H15823Q15948 1691 16018 1626Q16088 1561 16088 1446Q16088 1374 16056.5 1323Q16025 1272 15965.5 1244Q15906 1216 15823 1216H15449ZM16540 1939V449H17519V699H16845V1058H17163Q17313 1058 17422.5 1107.5Q17532 1157 17591 1251.5Q17650 1346 17650 1482Q17650 1622 17591 1724.5Q17532 1827 17423 1883Q17314 1939 17163 1939ZM16845 1698H17119Q17230 1698 17293 1640.5Q17356 1583 17356 1485Q17356 1392 17293 1336.5Q17230 1281 17119 1281H16845ZM18445 1959Q18248 1959 18090.5 1869Q17933 1779 17841.5 1608Q17750 1437 17750 1195Q17750 952 17841.5 780.5Q17933 609 18090.5 519Q18248 429 18445 429Q18643 429 18800 519Q18957 609 19048.5 780.5Q19140 952 19140 1195Q19140 1437 19048.5 1608Q18957 1779 18800 1869Q18643 1959 18445 1959ZM18445 1688Q18561 1688 18647.5 1631.5Q18734 1575 18782 1464.5Q18830 1354 18830 1195Q18830 1034 18782 923.5Q18734 813 18647.5 756.5Q18561 700 18445 700Q18330 700 18243 757Q18156 814 18108 924.5Q18060 1035 18060 1195Q18060 1354 18108 1464Q18156 1574 18243 1631Q18330 1688 18445 1688ZM19302 1939V449H19770L20012 1133Q20027 1181 20046.5 1257Q20066 1333 20086 1421Q20106 1509 20123.5 1592Q20141 1675 20152 1736H20093Q20104 1676 20121.5 1593.5Q20139 1511 20159 1423Q20179 1335 20198.5 1258Q20218 1181 20233 1133L20471 449H20941V1939H20634V1237Q20634 1188 20635.5 1115Q20637 1042 20639.5 957.5Q20642 873 20644 787.5Q20646 702 20647 626H20666Q20647 709 20624 797.5Q20601 886 20577.5 969Q20554 1052 20533 1121.5Q20512 1191 20497 1237L20250 1939H19993L19742 1237Q19727 1191 19706 1122.5Q19685 1054 19661.5 971Q19638 888 19614 799.5Q19590 711 19569 626H19592Q19593 698 19595 783Q19597 868 19599.5 953.5Q19602 1039 19603.5 1112.5Q19605 1186 19605 1237V1939Z\"/>\n</svg>"
const all=albums.flatMap(g=>g.items.map((x,i)=>Object.assign(x,{group:g.id,pos:i})))
const mediaIndex=new Map(all.map(x=>[x.id,x]))
const byID=id=>mediaIndex.get(id),full=x=>asset('m/'+x.id+'.webp'),thumb=x=>asset('m/'+(x.dur?'':'s')+x.id+'.webp')
const group=x=>albums[x.group],rus=(date,opts)=>new Date(date+'T12:00:00').toLocaleDateString('ru-RU',opts).replace(/ г\.$/,'')
const date=g=>rus(g.date,{day:'numeric',month:'long',year:'numeric'})
const month=g=>{let s=rus(g.date,{month:'long',year:'numeric'});return s[0].toUpperCase()+s.slice(1)}
const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
const tabs={home:'Обзор',feed:'Медиатека',albums:'Альбомы',video:'Видео',sets:'Подборки'}
const count=items=>[items.filter(x=>!x.dur).length+' фото',items.filter(x=>x.dur).length+' видео'].filter(t=>!t.startsWith('0 ')).join(' · ')
const storage={get(k,d){try{return JSON.parse(localStorage.getItem('family-detail-1:'+k))??d}catch{return d}},put(k,v){try{localStorage.setItem('family-detail-1:'+k,JSON.stringify(v));return true}catch{return false}}}
let favorites=new Set(storage.get('hearts',['29','17','7','42','44','90','v4145','148','181','231','232','286','290','v3352']))
let custom=storage.get('sets',[]), layout=storage.get('layout',''), view='home', detail='', mode='all', hero=0,list=all, keyword='', sort='new',lastView='albums', toastTimer, viewer=null, frame, modalFocus

function notify(msg){clearTimeout(toastTimer);let el=$('#notice');el.textContent=msg;el.classList.add('up');toastTimer=setTimeout(()=>el.classList.remove('up'),2100)}
function tools(filter=true){return '<div class="tools">'+btn('pick',choosing?'Отмена':'Выбрать','action')+(filter?'<div class="segments">'+[['all','Все'],['photo','Фото'],['video','Видео']].map(([k,l])=>btn('mode:'+k,l,mode===k?'on':'')).join('')+'</div>':'')+circ('layout','grid','Вид галереи',layout?'active':'')+'</div>'}
function like(x,large=false){
 const liked=favorites.has(x.id)
 return btn('like:'+x.id,icon('heart',liked),large?'circle '+(liked?'on':''):'like '+(liked?'liked':''),liked?'Убрать из избранного':'В избранное')
}
const topBar=(html,tail='')=>'<div class="groupbar">'+html+tail+'</div>'
function filtered(items){return items.filter(x=>mode==='all'||(mode==='video'?x.dur:!x.dur))}
const pageHead=(name,sub='',right='')=>'<div class="pagehead"><div><h1>'+esc(name)+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'')+'</div>'+right+'</div>'
function collections(){
 return [
  {id:'fav',title:'Избранное',items:all.filter(x=>favorites.has(x.id))},
  ...custom.map(s=>({...s,items:s.ids.map(byID).filter(Boolean)})),
  ...rules.map(s=>({...s,items:ruleItems(s)})),
  {id:'people',title:'Обнимаемся',items:['2','1','17','6','43','98','181','178','156','158','296','299','293'].map(byID)},
  {id:'adventures',title:'Вместе в пути',items:all.filter(x=>group(x).tags.includes('путешествия'))},
  {id:'food',title:'За одним столом',items:['42','47','53','153','151','155','212','236','v513','268','264','270','266','278','277','285','286','279','283','288','v50037','281'].map(byID)},
  {id:'evening',title:'До заката',items:['7','3','v44496','81','v40647','v4353','175','225','231','239','253','234','307','309','311'].map(byID).filter(Boolean)},
  {id:'winter',title:'Согреваемся',items:all.filter(x=>group(x).tags.includes('зима'))}
 ]
}
function setCard(s){return btn(s.id==='fav'?'go:fav':'set:'+s.id,'<div class="poster collage">'+(s.items.length?s.items.slice(0,3).map(x=>'<img loading="lazy" src="'+thumb(x)+'" alt="">').join(''):'<div class="isolated">'+icon('heart')+'</div>')+'</div><h3>'+esc(s.title)+'</h3><small>'+(count(s.items)||'Пока пусто')+'</small>','card')}
function baseLibrary(){
 if(view==='album'){
  let g=albums[+detail];list=filtered(g.items)
  const text='<div class="intro"><div class="issue"><time datetime="'+g.date+'">'+date(g)+'</time><i></i>'+esc(g.place)+'</div><h1>'+esc(g.name)+'</h1><p>'+esc(g.desc)+'</p>'+
   '<div class="btns">'+btn('story:'+g.id,icon('play')+'Смотреть историю','primary')+btn('reel:'+g.id,icon('video')+'Все видео','bordered')+'</div></div>'
  const photo='<img src="'+full(byID(g.cover))+'" fetchpriority="high" alt="'+esc(byID(g.cover).label)+'">'
  const labels={search:'Поиск',recent:'Недавние',fav:'Избранное',set:'Подборка',journal:'Подписи',place:'Место',person:'Люди',tag:'По теме'}
  const from=tabs[lastViewData.view]||labels[lastViewData.view]||'Альбомы'
  const tags='<div class="tags storyTags">'+g.tags.map(t=>btn('tag:'+t,'#'+esc(t))).join('')+'</div>'
  const toolbar=topBar('<span class="muted">'+count(list)+'</span>',tools())
  return btn('backAlbum',icon('prev')+from,'back storyBack')+
   '<div class="cover storyCover" style="--focus:'+albumFocus(g)+'">'+photo+text+
   circ('cover:'+g.id,'feed','Сменить обложку','coverEdit')+'</div>'+toolbar+tiles(list,mode==='video'&&!layout?'movies':'')+tags
 }

 let back='',name='',items=[],extra='',cards=''
 if(view==='video'){
  name='Видео';items=all.filter(x=>x.dur)
 }else if(view==='fav'){name='Избранное';items=all.filter(x=>favorites.has(x.id))}
 else if(view==='set'){
  let s=collections().find(c=>c.id===detail)
  name=s.title;items=s.items;back=btn('go:sets',icon('prev')+'Подборки','back')
  if(s.rule)extra=btn('smart:'+s.id,icon('edit')+'Условия','bordered')
  if(s.ids)extra=btn('manage:'+detail,icon('edit')+'Изменить','bordered')
 }else if(view==='tag'){
  name='#'+detail;items=all.filter(x=>group(x).tags.includes(detail));back=btn('go:albums',icon('prev')+'Альбомы','back')
 }else if(view==='search'){
  name='Поиск';items=matching(keyword)
  extra=btn('search',icon('search')+esc(keyword),'bordered')
  cards='<div class="tags">'+allTags().map(t=>btn('tag:'+t,'#'+t)).join('')+'</div>'
 }else if(view==='recent'){
  name='Недавно добавлено';items=[9,0,1].flatMap(i=>albums[i].items)
 }
 list=view==='video'?items:filtered(items)
 let movies=view==='video', summary=movies?items.length+' видео · '+time(items.reduce((s,x)=>s+x.dur,0))+' мин':count(items)
 return back+pageHead(name,summary,'<div class="btns">'+extra+(list.length?btn('story:list',icon('play')+(movies?'Смотреть подряд':'Слайд-шоу'),'primary'):'')+'</div>')+cards+(movies?videoTools():topBar('<div></div>',tools()))+(list.length?tiles(list,movies?'movies':''):empty(items.length?'Попробуйте другой фильтр':view==='search'?'Совпадений нет':'Здесь пока пусто',items.length?btn('mode:all','Все материалы','bordered'):view==='search'?btn('search','Изменить запрос','bordered'):btn('go:feed','Выбрать кадры в ленте','bordered')))
}
function empty(title,html=''){return '<div class="isolated">'+icon('albums')+'<h3>'+title+'</h3>'+html+'</div>'}
function showPop(el,html){
 const box=el.getBoundingClientRect(),same=pop.firstElementChild?.dataset.owner===el.dataset.do
 pop.innerHTML='';if(same)return
 pop.innerHTML='<div class="pop">'+html+'</div>'
 let p=pop.firstElementChild;p.dataset.owner=el.dataset.do
 let x=box.left>innerWidth/2?box.right-p.offsetWidth:box.left
 p.style.left=Math.max(10,Math.min(x,innerWidth-p.offsetWidth-10))+'px'
 p.style.top=Math.max(8,Math.min(box.bottom+9,innerHeight-p.offsetHeight-12))+'px'
 if(document.activeElement===el&&window.CSS?.supports?.('selector(:focus-visible)')&&el.matches(':focus-visible'))$('button',p)?.focus({preventScroll:true})
}
function sheet(title,content){
 stopPreview(true)
 panel.setAttribute('aria-label',title)
 panel.innerHTML='<div class="sheet"><div class="row"><h2>'+esc(title)+'</h2>'+circ('closePanel','x','Закрыть')+'</div>'+content+'</div>'
 if(!panel.open)panel.showModal();panel.scrollTop=0
}
function allTags(){return [...new Set(albums.flatMap(g=>g.tags))]}
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[#.,-]/g,' ').trim()
function matching(q){return all.filter(x=>{
 let g=group(x),s=norm([g.name,g.place,g.tags.join(' '),notes[x.id]||'',(people[x.id]||[]).join(' '),date(g),month(g),x.label,x.dur?'видео ролики':'фото'].join(' '))
 return norm(q).split(/\s+/).every(t=>s.includes(t))
})}
function searchPanel(){
 const names=peopleNames(), places=unique(albums.map(a=>a.place.split(',')[0]))
 const chips=group=>group.map(q=>btn('prompt:'+terms.push(q),esc(q))).join('')
 const terms=[]
 sheet('Поиск','<div class="field lookup">'+icon('search')+'<input id="query" placeholder="Имя, место, год или подпись" autocomplete="off" aria-label="Поиск по альбому" maxlength="100">'+circ('cleanQuery','x','Очистить поиск')+'</div><div id="matches"></div>')
 const input=$('#query'), output=$('#matches'), clear=$('[data-do="cleanQuery"]')
 const recent=storage.get('searchWords',[])
 const groupHtml=(name,html)=>'<section class="searchGroup"><h3>'+name+'</h3>'+html+'</section>'
 const tagList=()=>'<div class="tags">'+allTags().map(t=>btn('tag:'+t,'#'+esc(t))).join('')+'</div>'
 const emptyQuery=()=>{
  terms.length=0
  const row=(name,group)=>group.length?groupHtml(name,'<div class="tags">'+chips(group)+'</div>'):''
  return (recent.length?groupHtml('Недавние'+btn('cleanRecent','Очистить','action'),'<div class="tags">'+chips(recent)+'</div>'):'')+
   row('Когда',years)+row('Кто на фото',names.slice(0,7))+row('Где',places.slice(0,6))+groupHtml('Темы',tagList())
 }
 function update(){
  const q=input.value.trim()
  clear.hidden=!q
  if(!q){output.innerHTML=emptyQuery();return}
  const found=matching(q)
  const direct=albums.filter(g=>norm(g.name+' '+g.place).includes(norm(q))).slice(0,3)
  const event=direct.map(g=>btn('foundAlbum:'+g.id,'<img src="'+thumb(byID(g.cover))+'" alt=""><span>'+esc(g.name)+'<small>'+date(g)+'</small></span>'+icon('albums'),'rowbtn')).join('')
  output.innerHTML=(event?groupHtml('Альбомы',event):'')+(found.length?
    groupHtml('Медиатека · '+found.length,'<div class="foundPics">'+found.slice(0,8).map(x=>btn('find:'+x.id,'<img src="'+thumb(x)+'" alt="">'+(x.dur?icon('play'):''),'',x.label+' · '+date(group(x)))).join('')+'</div>')+btn('results','Все результаты'+icon('next'),'primary allResults'):
    '<div class="noMatches"><b>Нет совпадений</b><p>Проверьте имя или укажите только год съёмки.</p></div>'+groupHtml('Попробуйте тему',tagList()))
 }
 input.value=view==='search'?keyword:''
 input.oninput=update
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&input.value.trim()&&matching(input.value).length){rememberSearch();dispatch('results')}}
 output.onclick=e=>{
  const el=e.target.closest('button')
  if(!el)return
  const a=el.dataset.do.split(':')
  if(a[0]==='cleanRecent'){e.stopPropagation();recent.length=0;storage.put('searchWords',[]);update();input.focus()}
  if(a[0]==='prompt'){e.stopPropagation();input.value=terms[+a[1]-1];update();input.focus()}
  if(['find','results','foundAlbum'].includes(a[0]))rememberSearch()
 }
 clear.onclick=e=>{e.stopPropagation();input.value='';update();input.focus()}
 update();input.focus()
}
function rememberSearch(){
 const q=$('#query')?.value.trim()
 if(!q)return
 const recent=storage.get('searchWords',[])
 storage.put('searchWords',[q,...recent.filter(t=>norm(t)!==norm(q))].slice(0,4))
}

function editSet(id='',media=''){
 const existing=custom.find(c=>c.id===id)
 sheet(existing?'Изменить подборку':'Новая подборка','<form id="new"><input required placeholder="Название подборки" maxlength="42" value="'+esc(existing?.title||'')+'"><button class="primary">Сохранить</button></form>'+(existing?btn('removeSet:'+id,icon('trash')+'Удалить подборку','soft tint'):'<p class="muted">Добавляйте фото и видео кнопкой «+» во время просмотра. Подборка сохранится в этом браузере.</p>'))
 $('#new input').focus()
 $('#new').onsubmit=e=>{
 e.preventDefault();let title=$('#new input').value.trim();if(!title)return
 if(existing)existing.title=title
 else custom.unshift({id:'c'+Date.now(),title,ids:media?[media]:[]})
 storage.put('sets',custom);panel.close()
 if(screenBox.open)choose(media);else if(existing)render();else go('sets')
 }
}
function choose(id){
 sheet('В подборку','<p class="muted">'+esc(byID(id).label)+'</p>'+custom.map(c=>btn('include:'+c.id+':'+id,icon('sets')+'<span>'+esc(c.title)+'</span>'+(c.ids.includes(id)?icon('check'):icon('plus')),'option '+(c.ids.includes(id)?'on':''))).join('')+btn('newSet:'+id,icon('plus')+'Создать подборку','option')+'<p class="muted">Изменения видны на этом устройстве.</p>')
}
function setHeart(id,el){
 if(favorites.has(id))favorites.delete(id);else favorites.add(id)
 storage.put('hearts',[...favorites])
 $$('[data-do="like:'+id+'"]').forEach(b=>{b.outerHTML=like(byID(id),b.closest('dialog')!=null)})
 if(!screenBox.open&&view==='fav')render()
 pulseHeart(id)
}
function openViewer(items,index=0,story=false,loop=false){
 stopPreview(true);endDrift()
 if(!items.length||index<0||!items[index])return
 if(!viewer&&!restoring&&(!tracking||!history.state?.light))commitPage()
 modalFocus=document.activeElement
 viewer={items:[...items],i:index,story,paused:false,loop,startY:scrollY,from:items[index].id}
 if(!screenBox.open)screenBox.showModal()
 commitPage(tracking&&!history.state?.light)
 slide()
}
function closeViewer(skipBack=false){
 if(!viewer)return
 stopAmbient()
 const v=viewer,x=v.items[v.i],keep=!v.story,hadTile=!!photoOrigin(x)
 stopTracking();clearTimeout(savedTimer)
 cancelAnimationFrame(frame);viewer=null;screenBox.querySelector('video')?.pause()
 if(document.fullscreenElement===screenBox)document.exitFullscreen().catch(()=>{})
 screenBox.close();screenBox.innerHTML='';screenBox.className='';screenBox.style.removeProperty('--chrome')
 if(['fav','sets','set','home','journal','feed','album','person','search','video','place','recent','tag'].includes(view))render()
 const now=photoOrigin(x),prev=photoOrigin(byID(v.from))
 let focus=keep?(now||prev):null
 if(keep&&scrollY!==v.startY)scrollTo(0,v.startY)
 if(focus){
  const rect=focus.getBoundingClientRect()
  if(hadTile&&x.id!==v.from&&rect.width&&(rect.top<70||rect.bottom>innerHeight-70))focus.scrollIntoView({block:'center',behavior:'instant'})
  focus.closest('button')?.focus({preventScroll:true})
  if(now)lastPosition(x,v)
  if(now)animatePart(now,[{filter:'brightness(1.07)'},{filter:'brightness(1)'}],280)
 }else{
  const action=modalFocus?.dataset?.do
  const back=modalFocus?.isConnected?modalFocus:action?$$('[data-do]',main).find(el=>el.dataset.do===action):null
  back?.focus({preventScroll:true})
 }
 backFromLight(skipBack)
}
function step(dir){
 let v=viewer;if(!v||v.closing)return
 v.dir=dir
 if(v.story&&v.i+dir>=v.items.length&&!v.loop){storage.put('resume',null);closeViewer();notify('Просмотр завершён');return}
 v.i=(v.i+dir+v.items.length)%v.items.length;slide()
}
function togglePlay(){
 let v=viewer,video=$('video',screenBox)
 if(!v)return
 if(video){if(video.paused){video.play().catch(()=>{})}else video.pause()}
 else{v.paused=!v.paused;updatePause()}
}
function updatePause(){
 let b=$('[data-do="pause"]',screenBox)
 if(b&&viewer){b.innerHTML=icon(viewer.paused?'play':'pause');b.title=viewer.paused?'Продолжить':'Пауза';b.setAttribute('aria-label',b.title)}
}
function slide(){
 if(viewer)commitPage()
 if(viewer&&!viewer.story){viewPhoto();return}
 cancelAnimationFrame(frame);$('video',screenBox)?.pause()
 const v=viewer,{story,items,i}=v,x=items[i],g=group(x)
 remember(v,x)
 v.paused=false
 const stripStart=Math.max(0,Math.min(items.length-21,i-10)), stripItems=items.slice(stripStart,stripStart+21)
 screenBox.className=story?(v.loop?'story loop':'story'):''
 const prog=story?'<div class="progress">'+items.map((y,j)=>btn('jump:'+j,'<span style="width:'+(j<i?100:0)+'%"></span>','',y.label)).join('')+'</div>':''
 screenBox.innerHTML=prog+'<div class="vbar">'+btn('toAlbum:'+g.id,icon('albums')+'<span>'+g.name+'</span>','soft')+'<small>'+(i+1)+' / '+items.length+'</small><div class="btns">'+(story?circ('pace','clock','Темп слайд-шоу')+circ('pause','pause','Пауза'):(!x.dur?circ('zoom','zoom','Масштаб'):'')+circ('choose:'+x.id,'plus','Добавить в подборку')+circ('about','info','О кадре'))+like(x,true)+(document.fullscreenEnabled&&innerWidth>780?circ('full','full','Во весь экран'):'')+circ('exit','x','Закрыть')+'</div></div><div class="stage">'+(x.dur?'<video class="visual" playsinline muted controls autoplay poster="'+full(x)+'" src="'+asset('m/'+x.id+'.mp4')+'"></video>':'<img class="visual" draggable="false" alt="'+x.label+'" src="'+full(x)+'">')+(items.length>1?circ('prev','prev','Назад','prev')+circ('next','next','Дальше','next'):'')+'</div><div class="vfoot"><div class="caption"><strong>'+esc(notes[x.id]||'')+'</strong><small>'+date(g)+' · '+g.place+'</small></div>'+(story?'':'<div class="strip">'+stripItems.map((y,k)=>btn('jump:'+(k+stripStart),'<img alt="" src="'+thumb(y)+'">'+(y.dur?icon('play'):''),y.id===x.id?'on':'',y.label)).join('')+'</div>')+'</div>'
 sceneLight(x.id,true);textInSequence(v,i===0,false);wakeControls()
 let strip=$('.strip');if(strip){let curr=$('.on',strip);strip.scrollLeft=curr.offsetLeft-strip.offsetLeft-strip.clientWidth/2+curr.offsetWidth/2}
 let stage=$('.stage'),visual=$('.visual'),video=x.dur?visual:null
 if(video){
  video.onpause=()=>{if(viewer===v&&v.i===i){v.paused=true;updatePause()}}
  video.onplay=()=>{v.paused=false;updatePause()}
  video.onended=()=>{if(story&&v.i===i)step(1)}
  video.onerror=()=>{video.outerHTML='<p>Не удалось воспроизвести ролик</p>';if(story)setTimeout(()=>{if(viewer===v&&v.i===i)step(1)},2200)}
  video.play().catch(()=>{if(viewer===v&&i===v.i){v.paused=true;updatePause()}})
 }else{
  visual.onclick=e=>{if(story){if(e.clientX<innerWidth*.3)step(-1);else if(e.clientX>innerWidth*.7)step(1);else togglePlay()}else zoom(e)}
  visual.onpointermove=e=>{if(visual.classList.contains('zoom'))origin(e,visual)}
 }
 if(story){
  let elapsed=0,start=performance.now(),bar=$$('.progress span')[i]
  function tick(t){
   if(viewer!==v||v.i!==i)return
   if(!v.paused&&!panel.open&&!document.hidden&&(video||visual.complete))elapsed+=Math.max(0,Math.min(t-start,120))
   start=t
   let progress=video?(video.currentTime/(video.duration||x.dur)):elapsed/(speed*1000)
   bar.style.width=Math.min(100,progress*100)+'%'
   if(!video&&progress>=1){step(1);return}
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 if(!story&&document.activeElement===document.body)screenBox.focus({preventScroll:true})
 const next=items[(i+1)%items.length]
 if(!next.dur&&!saveData()){const pre=new Image();pre.fetchPriority='low';pre.src=full(next)}
}
function origin(e,el){let r=el.parentNode.getBoundingClientRect();el.style.transformOrigin=((e.clientX-r.x)/r.width*100)+'% '+((e.clientY-r.y)/r.height*100)+'%'}
function zoom(e){let im=$('.stage img');if(!im)return;if(e)origin(e,im);else im.style.transformOrigin='center';im.classList.toggle('zoom')}
function baseDispatch(action,el){
 const [a,id,key]=action.split(':')
 if(!['dates','layout','menu'].includes(a))pop.innerHTML=''
 if(panel.open&&!['include','newSet','removeSet','confirmRemove','results','find'].includes(a))panel.close()
 switch(a){
 case 'go':go(id);break
 case 'album':go('album',id);break
 case 'set':go('set',id);break
 case 'tag':go('tag',id);break

 case 'sort':sort=sort==='new'?'old':'new';render();break
 case 'top':scrollTo({top:0,behavior:reduceMotion()?'instant':'smooth'});break
 case 'mode':mode=id;render();revealGrid();break
 case 'turn':showBanner(hero+Number(id));break
 case 'banner':showBanner(+id);break
 case 'like':setHeart(id,el);if(!screenBox.open&&['sets','set'].includes(view))render();break
 case 'layout':showPop(el,'<small>Вид галереи</small>'+[['','Мозаика'],['small','Мелкая сетка'],['even','Ровные ряды'],['big','Крупные кадры']].map(([id,t])=>btn('grid:'+id,icon('grid')+t+(layout===id?icon('check'):''),layout===id?'on':'')).join(''));break
 case 'grid':layout=id;storage.put('layout',layout);render();break
 case 'dates':showPop(el,'<small>Перейти к событию</small>'+albums.map(g=>btn('date:'+g.id,icon('calendar')+month(g))).join(''));break
 case 'date':$('#date'+id)?.scrollIntoView({behavior:reduceMotion()?'instant':'smooth'});break
 case 'search':searchPanel();break
 case 'find':case 'results':{const query=$('#query').value.trim();panel.close();go('search',query);if(a==='find')openViewer(list,list.indexOf(byID(id)));break}
 case 'demo':sheet('Семейный альбом','<p>Десять вымышленных историй, 150 фотографий и 30 коротких видео без звука. Имена событий, даты и места условны.</p><p>Избранное, подборки и вид сетки запоминаются в этом браузере. Личный Google Диск не подключён.</p><p>Это открытая демонстрационная версия. Здесь нет личных снимков.</p><p class="muted">Фото — <a href="https://unsplash.com/" target="_blank" rel="noopener">Unsplash</a>, видео — <a href="https://mixkit.co/" target="_blank" rel="noopener">Mixkit</a>. Откройте кадр и нажмите «О кадре», чтобы увидеть первоисточник.</p>'+'<div class="btns">'+btn('review','Что оставить','bordered')+'</div>' );break

 case 'newSet':editSet('',id);break
 case 'manage':editSet(id);break
 case 'choose':choose(id);break
 case 'include':{
 let s=custom.find(x=>x.id===id);if(s.ids.includes(key))s.ids=s.ids.filter(x=>x!==key);else s.ids.push(key)
 storage.put('sets',custom);choose(key);break}
 case 'removeSet':sheet('Удалить подборку?','<p>Все фото и ролики останутся в альбоме.</p>'+btn('confirmRemove:'+id,'Удалить','primary'));break
 case 'confirmRemove':custom=custom.filter(c=>c.id!==id);storage.put('sets',custom);panel.close();go('sets');break
 case 'show':openViewer(list,list.indexOf(byID(id)));break
 case 'random':openViewer(albums[Math.floor(Math.random()*albums.length)].items,0,true);break
 case 'story':openViewer(id==='list'?list:albums[+id].items,0,true);break
 case 'reel':openViewer(albums[+id].items.filter(x=>x.dur),0,true);break
 case 'pause':togglePlay();break
 case 'toAlbum':if(view==='album'&&String(detail)===String(id)){closeViewer();break}closeViewer(true);go('album',id);break
 case 'prev':step(-1);break
 case 'next':step(1);break
 case 'jump':viewer.i=+id;slide();break
 case 'zoom':zoom();break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else screenBox.requestFullscreen().catch(()=>{});break
 case 'exit':closeViewer();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b){dispatch(b.dataset.do,b);return}
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}
 if(!e.target.closest('.pop'))pop.innerHTML=''
 if(e.target.closest('.hero')&&!e.target.closest('.reel'))go('album',String(featured[hero]))
})
document.addEventListener('keydown',e=>{
 if(lock.open||panel.open)return
 const menu=$('.pop',pop)
 if(menu&&!viewer){
  const keys=$$('button',menu), k=keys.indexOf(document.activeElement)
  if(e.key==='Escape'){
   const owner=menu.dataset.owner;pop.innerHTML=''
   $$('[data-do]').find(b=>b.dataset.do===owner)?.focus({preventScroll:true});return
  }
  if(['ArrowDown','ArrowUp'].includes(e.key)&&keys.length){
   e.preventDefault();keys[(k+(e.key==='ArrowDown'?1:-1)+keys.length)%keys.length].focus();return
  }
 }
 if(e.key==='Escape'&&!viewer){if(choosing)endPick()}
 if(viewer){
 if(e.target.closest('video')||viewer.closing)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 if(e.key===' '&&!e.target.closest('button')&&(viewer.story||$('.stage video'))){e.preventDefault();togglePlay()}
 if(!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='f')setHeart(viewer.items[viewer.i].id)
 }else if(e.key==='Escape')pop.innerHTML=''
 else if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k')){e.preventDefault();searchPanel()}
})
screenBox.oncancel=e=>{e.preventDefault();dismissPhoto()};lock.oncancel=e=>e.preventDefault()
document.addEventListener('scroll',()=>pop.innerHTML='',{passive:true})
window.addEventListener('resize',()=>pop.innerHTML='')
let gesture,suppressClick=false
document.addEventListener('click',e=>{if(suppressClick&&e.target.closest('.hero,.stage')){e.stopImmediatePropagation();e.preventDefault()}},true)
document.addEventListener('touchstart',e=>{
 const target=e.target.closest('.hero,.stage')
 gesture=e.touches.length===1&&target&&!$('.zoom',target)&&!e.target.closest('.heroCopy .btns,.stage button,.stopCover')?{x:e.touches[0].clientX,y:e.touches[0].clientY,hero:target.classList.contains('hero')}:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!gesture)return
 let dx=e.changedTouches[0].clientX-gesture.x,dy=e.changedTouches[0].clientY-gesture.y
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){suppressClick=true;setTimeout(()=>suppressClick=false,250);const dir=dx<0?1:-1;if(gesture.hero)showBanner(hero+dir);else step(dir)}
 else if(!gesture.hero&&dy>100&&dy>Math.abs(dx)*1.5)closeViewer()
 gesture=null
},{passive:true})
