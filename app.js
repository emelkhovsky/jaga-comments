const $=s=>document.querySelector(s), el=id=>document.getElementById(id), emoji=['👍','❤️','🔥','👏','😁','👌','✅','👀','🎉','🤔','😂','🙏','💯','😊','🚀','💪',...'😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😋😛😜😝🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬😮😴😷🤒🤕🤢😎🤓😕😟🙁😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫😤😡😠😈']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=k=>figmaIcons[k]||'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>'
function btn(k,label,action,show=false,cls=''){return '<button class="'+(show?'':'ic ')+cls+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" data-act="'+action+'">'+(k?icon(k):'')+(show?esc(label):'')+'</button>'}
const item=(k,l,a,c='')=>btn(k,l,a,true,c)
const names=['Новикова Алена Федоровна','Константинопольский Пётр','Новикова Алена Федоровна','Константинополь Пётр Сергеевич','Константинополь Пётр Владиславович']
const avatar=()=>'<img class="avatar" alt="" src="avatar.png">'
const message='Сделать в комплексе с задачами на несколько значений, загрузка данных в справочники из файлов, загрузка из внешних систем, централизованные справочники (системные, которые используются в системе, но не дублируются при использовании)'
const sample={title:'Создание иерархических справочников в ШПП, абстрактном уровне-иерархия значений',status:'В работе',phase:'В процессе',space:'тестик',type:'Стандарт',desc:'',assignee:'Новикова Алена Федоровна',parent:'',due:'17 сентября 2026',comments:[
{id:1,u:1,time:'1 января 15:34',html:'изменил вес на 45'},
{id:2,u:2,time:'вчера 12:23',html:message.replace('на несколько','на вававв несколько')},
{id:3,u:0,time:'сегодня 20:44',html:message}
],history:[],attachments:[],links:[],todos:[]}
const storage='jaga-11345-figma', state=JSON.parse(localStorage.getItem(storage)||'null')||structuredClone(sample)
if(!localStorage.getItem(storage)){
let previous=JSON.parse(localStorage.getItem('jaga-18121-v1')||'null')
if(previous){state.comments.push(...previous.comments.filter(c=>c.id>6).map(c=>({...c,reply:c.reply>6?c.reply:null})));for(let k of ['draft','files','attachments','links','todos'])if(previous[k])state[k]=previous[k]}
}
const {comments}=state, menu=el('menu'), dlg=$('dialog'), editor=el('editor'),feed=el('feed'),split=el('split'),aside=$('aside')
feed.insertAdjacentHTML('afterend',btn('ArrowDown','К последнему сообщению','latest').replace('<button','<button hidden id="latest"'))
function lastButton(){
let b=el('latest')
b.hidden=!!panel||(state.reverse?feed.scrollTop:feed.scrollHeight-feed.scrollTop-feed.clientHeight)<60
b.style.bottom=(aside.clientHeight-feed.offsetTop-feed.clientHeight+8)+'px'
b.innerHTML=icon(state.reverse?'ArrowUp':'ArrowDown')
}
feed.onscroll=lastButton
new ResizeObserver(lastButton).observe(feed)
let editing,reply=state.reply,files=state.files||[],panel=0,range,toastTimer,selected,taskUpload=false
const get=id=>comments.find(c=>c.id==id), time=()=>new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})
function toast(t){clearTimeout(toastTimer);el('toast').hidden=false;el('toast').innerHTML='<b>✓</b>'+esc(t)+btn('X','Закрыть уведомление','hideToast');toastTimer=setTimeout(()=>el('toast').hidden=true,2600)}
function save(log){if(scenario)return;if(log)state.history.unshift(time()+' · '+log);try{localStorage.setItem(storage,JSON.stringify(state))}catch{toast('В браузере не хватает места. Изменения доступны до перезагрузки.')}}
function pop(target,html){menu.className="";menu.style.width="";menu.innerHTML=html;menu.hidden=false;let r=target.getBoundingClientRect();menu.style.left=Math.max(6,Math.min(innerWidth-menu.offsetWidth-8,r.right-menu.offsetWidth))+'px';menu.style.top=Math.max(6,r.bottom+menu.offsetHeight+8>innerHeight?r.top-menu.offsetHeight-5:r.bottom+4)+'px';target.closest('article')?.classList.add('open')}
function hide(){$('.pendingFile')?.classList.remove('pendingFile');clearTimeout(tipTimer);tip.hidden=sub.hidden=linkbox.hidden=true;menu.className="";menu.style.width="";menu.hidden=true;$('.open')?.classList.remove('open')}
function modal(title,html,cb,ok='Сохранить'){dlg.innerHTML='<form><h3>'+esc(title)+'</h3>'+html+'<div class="foot">'+item('',cb?'Отмена':'Закрыть','cancelModal')+(cb?'<button class="primary">'+ok+'</button>':'')+'</div></form>';dlg.showModal();dlg.querySelector('form').onsubmit=e=>{e.preventDefault();if(cb?.(dlg.querySelector('input,textarea')?.value.trim())!==false)dlg.close()}}
function ask(title,text,cb,long=false){let tag=long?'textarea':'input';modal(title,long?'<textarea>'+esc(text)+'</textarea>':'<input required value="'+esc(text)+'">',v=>{if(!v&&!long)return false;return cb(v)});dlg.querySelector(tag).select()}
function change(k,v){state[k]=v;save('Изменено поле «'+({title:'Название',desc:'Описание',status:'Статус'}[k]||k)+'»');task()}
const sections=['Комментарии','История','Связи','Вложения','Чек-лист','Учёт времени','Разработка']
const iconsNav=['MessageSquare','History','ListTree','PaperclipLarge','ListChecks','Clock3','CodeXml']
function task(){
el('head').innerHTML=icon('paw')+'<span class="muted">Яга(название пространства)</span>'+icon('ChevronRight')+'<span>JAGA-11345</span><span class="grow"></span>'+btn('Link','Скопировать ссылку','copy')+btn('PanelRight','Изменить размер карточки','full')+btn('EllipsisVertical','Действия с задачей','taskmenu')+btn('X','Закрыть карточку','close')
$('nav').innerHTML=[0,2,1,3,5,6,4].map(i=>btn(iconsNav[i],sections[i],'panel:'+i,false,i===panel?'active':'')).join('')+btn('Back','Развернуть панель','expand')
}

function list(i){
if(i===1||i===5)return (i===5?comments.map(c=>c.time+' · '+names[c.u]+' · '+plain(c.html)).reverse():[...state.history,'10:00 · Задача создана']).map(x=>'<p>'+esc(x)+'</p>').join('')
if(i===6)return list(2)
if(i===7)return item('Eye','Примеры состояний','examples')+'<hr>'+item('RotateCcw','Сбросить ширину','resetWidth')+item('Trash2','Очистить обсуждение','clear')+item('RefreshCw','Вернуть пример','restore')
if(i===3)return state.attachments.map(fileView).join('')+comments.flatMap(c=>c.files||[]).map(fileView).join('')+item('Plus','Добавить файл','attachTask','blue')
let todo=i===4;return (todo?state.todos:state.links).map((v,j)=>'<div class="row">'+(todo?btn(v.done?'SquareCheck':'Square','Изменить состояние','toggle:'+j):icon('Link2'))+'<span class="grow">'+esc(v.text)+'</span>'+btn('X','Убрать','remove:'+i+':'+j)+'</div>').join('')+item('Plus',todo?'Добавить пункт':'Добавить связь','addrow:'+i,'blue')}
function width(w){
let atEnd=!state.reverse&&feed.scrollHeight-feed.scrollTop-feed.clientHeight<4
state.width=w;aside.style.setProperty('--width',w?w+'px':'380px');split.setAttribute('aria-valuemin','340');split.setAttribute('aria-valuemax',Math.max(340,el('layout').clientWidth-408));split.setAttribute('aria-valuenow',Math.round(aside.offsetWidth));if(atEnd)feed.scrollTop=feed.scrollHeight}
split.onpointerdown=e=>{split.setPointerCapture(e.pointerId);document.body.classList.add('drag')}
split.onpointermove=e=>{if(split.hasPointerCapture(e.pointerId))width(Math.max(340,Math.min(el('layout').clientWidth-408,aside.getBoundingClientRect().right-e.clientX+6)))}
split.onlostpointercapture=()=>{document.body.classList.remove('drag');save()}
split.ondblclick=()=>{width(null);save()}
split.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();width(Math.min(el('layout').clientWidth-408,Math.max(340,aside.offsetWidth+(e.key==='ArrowLeft'?20:-20))));save()}}
function plain(html){let d=document.createElement('div');d.innerHTML=html;return d.textContent}
// Examples use an isolated, non-persistent discussion so drafts survive switching.
let scenario='',previousDiscussion,uploadVersion=0,chooseAgain=null
const composer=el('composer')
const unavailable=['','Исключён','Деактивирован','Удалён']
const reasons=['','Пользователь был исключен из пространства','Пользователь был деактивирован в системе','Пользователь удалён']
const modes={'':'Моё обсуждение',empty:'Пустое обсуждение',years:'Разные годы',users:'Статусы участников',read:'Нет доступа к созданию',limited:'Нет доступа к правке и удалению',sent:'Файлы в комментариях',files:'Проверка файлов · демо',long:'Длинный комментарий и 7 файлов',thread:'Ответы и упоминания',picture:'Изображение в тексте'}
function scenarios(){
 return Object.entries(modes).map(([key,name])=>item(scenario===key?'Check':'',''+name,'demo:'+key)).join('')
}
function switchDemo(mode){
 if(!previousDiscussion&&files.some(f=>f.status))return toast('Завершите загрузку или уберите файл');
 if(!previousDiscussion)previousDiscussion={comments:[...comments],reply,editing,files,draft:editor.innerHTML,reverse:state.reverse}
 uploadVersion++;chooseAgain=null;scenario=mode;range=null;editing=reply=null;files=[];editor.innerHTML='';state.reverse=false
 let examples=structuredClone(sample.comments)
 const file=(name='Document.png',status='')=>({name,status,data:'avatar.png'})
 if(!mode){
   let saved=previousDiscussion
   examples=saved.comments;reply=saved.reply;editing=saved.editing;files=saved.files;editor.innerHTML=saved.draft;state.reverse=saved.reverse;previousDiscussion=null
 }else if(mode==='empty')examples=[]
 else if(mode==='years'){examples[0].year=2026;examples[1].year=examples[2].year=2027}
 else if(mode==='users'){
   examples=['Новикова-Совковская Алена-Мария Федоровна','Новикова Алена Федоровна','Мирова Анна Павловна','Удалённый пользователь'].map((author,status)=>({id:31+status,u:2,author,status,time:'вчера 12:23',html:message}))
 }else if(mode==='sent'){
   examples=examples.slice(1)
   examples.forEach(c=>{c.html='Прикрепляю макеты для обсуждения.';c.files=[file(),file('Карточка задачи с очень длинным названием для проверки расширения.png')]})
 }else if(mode==='files'){
   files=[file(),file('Document очень длинное название для проверки расширения.png','checking'),file('Document.png','rejected'),file('Document.png','loading')]
 }else if(mode==='long'){
   editor.textContent=Array(8).fill(message).join(' ');files=Array.from({length:7},()=>file());editing=3
 }else if(mode==='picture'){
  editor.innerHTML='Изображение в комментарии<br><span contenteditable="false" class="picture" style="width:70%"><img src="avatar.png" alt="Портрет" draggable="false"><i></i><i></i><i></i><i></i></span><br>'
 }else if(mode==='thread'){
   examples[0].files=[file()];examples[0].html=''
   examples[1].reply=1;examples[2].reply=2;examples[2].edited=true
   for(let i=1;i<=3;i++)examples.push({id:40+i,u:2,time:'вчера 12:23',html:'Загрузка из внешних систем '+mentionMarkup('Константинополь Пётр',i)})
 }
 comments.splice(0,comments.length,...examples)
 composer.classList.toggle('locked',mode==='read')
 editor.contentEditable=mode==='read'?'false':'true'
 document.body.classList.toggle('demoMode',!!mode)
 el('leaveDemo').hidden=!mode
 el('leaveDemo').textContent='Вернуться к обсуждению'
 showPanel(0);context();feed.scrollTop=0;editor.scrollTop=0
}
function authorName(c){return c.author||names[c.u]}
function unavailableIcon(){return '<span class="ghost"><svg viewBox="0 0 24 24"><path fill="white" stroke="none" d="M5 19V10a7 7 0 1 1 14 0v9l-3-2-2 2-2-2-2 2-2-2z"/><path d="M10 10v1m4-1v1" stroke="#858fa3"/></svg></span>'}
const styleKey=storage+'-date-position'
function setStyle(value){
 const position=['inline','flush'].includes(value)?value:'below'
 feed.dataset.position=position
 el('commentStyle').querySelector('input[value="'+position+'"]').checked=true
}
setStyle(localStorage.getItem(styleKey))
el('commentStyle').onchange=e=>{
 const atEnd=feed.scrollHeight-feed.clientHeight-feed.scrollTop<4
 const top=feed.getBoundingClientRect().top
 const anchor=[...feed.querySelectorAll('article')].find(a=>a.getBoundingClientRect().bottom>top)
 const offset=anchor?.getBoundingClientRect().top
 setStyle(e.target.value)
 if(!panel){
  draw()
  if(atEnd)feed.scrollTop=feed.scrollHeight
  else if(anchor)feed.scrollTop+=el(anchor.id).getBoundingClientRect().top-offset
 }
 localStorage.setItem(styleKey,feed.dataset.position)
}
function stamp(c,inline){
 const label=day(c)+esc(c.time)
 const edited=inline?label+'<i aria-hidden="true"></i>Изменено':'изменено · '+label
 return '<time title="'+esc(c.date||c.time)+'">'+(c.edited?edited:label)+'</time>'
}
function author(c){
 const status=c.status||0
 const name='<b class="'+(status?'removed':'')+'" data-full="'+esc(authorName(c))+'">'+esc(authorName(c))+'</b>'+badge(status)
 const meta=feed.dataset.position!=='below'?'<div class="byline"><div class="identity">'+name+'</div>'+stamp(c,true)+'</div>':name
 return '<div class="author">'+(status>1?unavailableIcon():avatar())+meta+'</div>'
}
function badge(status){return status===1||status===2?'<span class="badge" data-tip="'+reasons[status]+'">'+unavailable[status]+'</span>':''}
function mentionMarkup(name,status=0){return '<span contenteditable="false" class="mention '+(status?'removed':'')+'" data-tip="'+esc(reasons[status]||name)+'">@'+esc(status===3?'Удалённый пользователь':name)+'</span>'+badge(status)}
function quoted(c,inEditor=false){
 if(!c)return '<small>Комментарий удалён</small>'
 const f=c.files?.[0],title=inEditor&&editing?'Редактировать':esc(authorName(c))
 let text=plain(c.html).trim()
 let summary=!text&&f?icon('File')+esc(f.name):esc(text||'Изображение')
 return '<button class="quoted" data-act="jump:'+c.id+'"><b>'+(inEditor&&!editing?'Ответить '+avatar():'')+'<span>'+title+'</span></b><span>'+summary+'</span></button>'
}
function day(c){
 if(!c.date)return ''
 let [d,m,y]=c.date.split('.').map(Number),date=new Date(y,m-1,d),now=new Date(),yesterday=new Date()
 yesterday.setDate(now.getDate()-1)
 return (date.toDateString()===now.toDateString()?'сегодня':date.toDateString()===yesterday.toDateString()?'вчера':date.toLocaleDateString('ru',{day:'numeric',month:'long'}))+' '
}
function discussion(){
 let rows=state.reverse?[...comments].reverse():comments
 let years=rows.map(c=>c.year||Number(c.date?.split('.')[2])||new Date().getFullYear())
 let grouped=new Set(years).size>1
 return rows.map((c,i)=>(grouped&&years[i]!==years[i-1]?'<div class="year">'+years[i]+'</div>':'')+article(c)).join('')
}
const actionsKey=storage+'-action-style'
// Keep the toolbar inside the existing gap when the author or date is above it.
const actionObserver=new ResizeObserver(entries=>{
 const articles=new Set(entries.map(entry=>entry.target.closest('article')))
 for(const article of articles){
  const bar=article?.querySelector('.quickActions')
  if(!bar)continue
  const {left,right}=bar.getBoundingClientRect()
  const top=bar.parentElement.getBoundingClientRect().top-18
  const overlap=[...article.querySelectorAll('.author > :not(.byline),.byline > *')].some(node=>{
   const r=node.getBoundingClientRect()
   return r.bottom>top && r.right>left && r.left<right
  })
  bar.classList.toggle('underAuthor',overlap)
 }
})
function watchActions(){
 actionObserver.disconnect()
 if(feed.dataset.actions==='floating'){
  for(const node of feed.querySelectorAll('article > .bubble,article > .author,.byline > *'))actionObserver.observe(node)
 }
}
function applyActions(value){
 const mode=value==='floating'?'floating':'menu'
 feed.dataset.actions=mode
 el('actionStyle').querySelector('input[value="'+mode+'"]').checked=true
}
applyActions(localStorage.getItem(actionsKey))
el('actionStyle').onchange=e=>{
 hide()
 applyActions(e.target.value)
 if(!panel)for(const button of feed.querySelectorAll('article > .bubble > :is(.quickActions,.actions)')){
  const id=button.closest('article').id.slice(1)
  button.outerHTML=commentActions(get(id))
 }
 watchActions()
 localStorage.setItem(actionsKey,feed.dataset.actions)
}
function commentActions(c){
 if(feed.dataset.actions!=='floating')return btn('MoreVertical','Действия с комментарием','more:'+c.id,false,'actions')
 const replyButton=scenario==='read'
  ?'<button class="ic" disabled aria-label="Ответить" data-tip="Нет доступа на создание комментариев">'+icon('Reply')+'</button>'
  :btn('Reply','Ответить','reply:'+c.id)
 return '<div class="quickActions" role="group" aria-label="Действия с комментарием">'+replyButton+btn('Ellipsis','Ещё','more:'+c.id)+'</div>'
}
feed.addEventListener('scroll',()=>{if(feed.querySelector('article.open'))hide()})
function commentMenu(a,c){
 function action(iconName,label,act){
  let denied=act==='reply'?scenario==='read':c.u||scenario==='limited'||scenario==='read'
  if(!denied)return item(iconName,label,act+':'+c.id,act==='delete'?'danger':'')
  const reason=act==='reply'?'создание комментариев':(act==='edit'?'редактирование':'удаление')+(c.u?' комментариев других пользователей':' своих комментариев')
  return '<button disabled data-tip="Нет доступа на '+reason+'">'+icon(iconName)+label+'</button>'
 }
 const edit=action('Pencil','Редактировать','edit')
 const copyLink=item('CopyLink','Скопировать ссылку','copy:'+c.id)
 const entries=feed.dataset.actions==='floating'?edit+copyLink:action('Reply','Ответить','reply')+copyLink+edit
 pop(a,entries+'<hr>'+action('Trash2','Удалить','delete'))
}
const fileMessages={rejected:'Файл не прошёл проверку антивирусом',checking:'Файл проверяется антивирусом, это может занять время. Перезагрузите страницу.',loading:'Загрузка файла',failed:'Не удалось загрузить файл',size:'Максимальный размер файла — 3 МБ',quota:'Недостаточно места в браузере'}
function filename(name){
 let n=name.lastIndexOf('.')
 return '<span class="filename" data-full="'+esc(name)+'"><span>'+esc(n>0?name.slice(0,n):name)+'</span>'+(n>0?esc(name.slice(n)):'')+'</span>'
}
function attachment(f,i){
 let s=f.status,failed=s&&s!=='loading'&&s!=='checking'
 let left=failed?'<b data-tip="'+fileMessages[s]+'" class="failure">×</b>':s==='loading'?'<i class="spinner"></i>':icon('File')
 let action=failed?btn('RefreshCw','Загрузить ещё раз','retry:'+i):s==='loading'?'':s==='checking'?'<button disabled class="ic" data-tip="'+fileMessages[s]+'">'+icon('Download')+'</button>':'<a class="ic" data-tip="Скачать" href="'+esc(f.data)+'" download="'+esc(f.name)+'">'+icon('Download')+'</a>'
 return '<div class="attachment">'+left+filename(f.name)+action+btn(failed||s==='loading'?'X':'Trash2','Убрать файл','unfile:'+i)+'</div>'
}
function updateSend(){
 $('.send').disabled=scenario==='read'||files.some(f=>f.status)||(!editor.textContent.trim()&&!editor.querySelector('img,table')&&!files.length)
}
async function loadFiles(input,taskMode,inline=false){
 const dest=taskMode?state.attachments:files,version=uploadVersion
 const batch=[...input]
 const pending=batch.map((f,i)=>{
   let record={name:f.name,status:'loading'}
   if(!taskMode&&i===0&&chooseAgain&&dest.includes(chooseAgain))dest.splice(dest.indexOf(chooseAgain),1,record)
   else dest.push(record)
   return record
 })
 chooseAgain=null
 if(!taskMode)context()
 await Promise.all(batch.map(async(f,i)=>{
  const record=pending[i]
  if(f.size>3000000)record.status='size'
  else{
   const data=await new Promise(resolve=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>resolve(null);reader.readAsDataURL(f)})
   if(!dest.includes(record)||(!taskMode&&version!==uploadVersion))return
   if(!data)record.status='failed'
   else if(JSON.stringify(state).length+data.length>4600000)record.status='quota'
   else if(inline&&/^data:image\/(png|jpeg|webp|gif);/.test(data)){
    dest.splice(dest.indexOf(record),1)
    cmd('insertHTML','<span contenteditable="false" class="picture" style="width:100%"><img src="'+data+'" alt="'+esc(f.name)+'" draggable="false"><i></i><i></i><i></i><i></i></span><br>')
   }else{record.data=data;delete record.status}
  }
 }))
 if(taskMode){let bad=pending.filter(x=>x.status);for(let f of bad)dest.splice(dest.indexOf(f),1);if(bad.length)toast(fileMessages[bad[0].status]);save();task();draw()}
 else if(version===uploadVersion)context()
}
function retry(f){
 if(!f)return
 if(scenario==='files'){f.status='loading';context();setTimeout(()=>{if(files.includes(f)){delete f.status;context()}},900);return}
 chooseAgain=f;taskUpload=false;el('upload').click()
}
const sub=el('sub'),tip=el('tip'),linkbox=el('linkbox')
const palette=['Чёрный','Серый','Красный','Оранжевый','Жёлтый','Зелёный','Голубой','Фиолетовый','Розовый']
const shades=['#0e1117','#858fa3','#ff4747','#f77440','#ee9123','#0dbe69','#2f9aff','#7655f6','#e64488']
const backs=['transparent','#dadde3','#ffdadb','#ffe1d5','#fce9d2','#d1f3e3','#d7ecff','#e3ddff','#fad8ea']
function colorPanel(k){
 const bg=k==='hiliteColor'
 return palette.map((name,i)=>'<button data-act="fmt:'+k+':'+(bg?backs:shades)[i]+'"><span class="swatch" style="'+(bg?'background:'+backs[i]+';box-shadow:inset 0 0 0 1px #00000008':'color:'+shades[i])+'">A</span>'+(bg&&!i?'Прозрачный':name)+'</button>').join('')
}
function tablePanel(){
 return '<strong>Добавить таблицу</strong><label><input type="checkbox" checked>Заголовок-строка</label><div class="matrix">'+Array.from({length:100},(_,i)=>{let x=i%10+1,y=Math.floor(i/10)+1;return '<button aria-label="'+x+' × '+y+'" data-act="grid:'+x+':'+y+'"></button>'}).join('')+'</div><output>0X0</output>'
}
function fit(node,x,y){
 node.style.left=Math.max(5,Math.min(innerWidth-node.offsetWidth-5,x))+'px'
 node.style.top=Math.max(5,Math.min(innerHeight-node.offsetHeight-5,y))+'px'
}
function subpanel(target){
 let [type,k]=target.dataset.act.split(':'),table=type==='table'
 sub.className=table?'tablePick':'palette'
 sub.innerHTML=table?tablePanel():colorPanel(k)
 sub.hidden=false
 const r=target.getBoundingClientRect()
 let x=r.left,y=r.top-sub.offsetHeight-4
 if(menu.contains(target)){
  let m=menu.getBoundingClientRect()
  x=m.right+sub.offsetWidth+5<innerWidth?m.right:m.left-sub.offsetWidth
  y=m.bottom-sub.offsetHeight
  menu.querySelectorAll('.current').forEach(el=>el.classList.remove('current'));target.classList.add('current')
 }else x=r.right-sub.offsetWidth
 fit(sub,x,y)
}
function matrixOver(b){
 let [,x,y]=b.dataset.act.split(':')
 sub.querySelectorAll('.matrix button').forEach((e,i)=>e.classList.toggle('lit',i%10<x&&Math.floor(i/10)<y))
 sub.querySelector('output').value=x+'X'+y
}
function addTable(cols,rows,header){
 const makeRow=t=>'<tr>'+('<'+t+'><br></'+t+'>').repeat(cols)+'</tr>'
 cmd('insertHTML','<table class="richTable"><tbody>'+(header?makeRow('th'):'')+makeRow('td').repeat(rows-(header?1:0))+'</tbody></table><br>')
 let table=editor.querySelector('table.richTable:last-of-type')
 if(table)focusCell(table.querySelector('th,td'))
}
function focusCell(cell){range=document.createRange();range.selectNodeContents(cell);range.collapse(true);restore()}
function openFormatting(a){
 let rows=commands.slice(count).map((t,i)=>((count+i===10||count+i===8)&&i?'<hr>':'')+item(...t).replace('</button>',(/^(table|color)/.test(t[2])?'<span class="grow"></span>'+icon('ChevronRight'):'')+'</button>')).join('')
 pop(a,rows);menu.className='formatOptions'
 let r=a.getBoundingClientRect();fit(menu,r.right-menu.offsetWidth,r.top-menu.offsetHeight-3)
}
function emojiPicker(a){
 const grid=arr=>'<div class="emojiGrid">'+arr.map(x=>'<button class="ic" aria-label="'+x+'" data-act="smile::'+x+'">'+x+'</button>').join('')+'</div>'
 const recent=state.recent?.length?state.recent:['😯','😲','😖','🤠','😔','🤯','😏']
 pop(a,'<small>Недавние</small>'+grid(recent)+'<small>Все эмодзи</small>'+grid([...new Set([...emoji,...'😚😙🥹🥳🤩🙃😇😍😛😜🤪😝🤫🤭🫠🫢🫡🤔🤐🫥😶🫤😳🥵🥶😡🤬😤🥲🤗👋🤝👏🙏🤟✊🤞👈👉👆👇✋💚💛💙💜🧡🖤🤍💔🌟✨🎁🎂🐾🐱🐶🌻🌿🍀☀🌈🍎🍉🍕🍰💡📌✅❌❗'])]))
 menu.className='emojiPanel';let r=a.getBoundingClientRect();fit(menu,r.right-menu.offsetWidth,r.top-menu.offsetHeight-5)
}
function chooseEmoji(v){
 state.recent=[v,...(state.recent||['😯','😲','😖','🤠','😔','🤯','😏']).filter(x=>x!==v)].slice(0,7)
 cmd('insertText',v)
}
let hoveredLink,linkTimer,tipTimer
function showLink(a){
 if(scenario==='read'||dlg.open)return
 clearTimeout(linkTimer)
 hoveredLink=a
 linkbox.innerHTML='<a href="'+esc(a.href)+'" rel="noopener noreferrer" target="_blank" data-tip="Открыть в новой вкладке">'+esc(a.getAttribute('href'))+'</a>'+btn('Link2Off','Удалить ссылку','unlink')+btn('Pencil','Отредактировать ссылку','editLink')
 linkbox.hidden=false
 const r=a.getBoundingClientRect()
 fit(linkbox,r.left+(r.width-linkbox.offsetWidth)/2,r.top-linkbox.offsetHeight-6)
}
function editLink(a){
 const sel=range?.toString()||''
 let initial=a?.getAttribute('href')||(/^https?:\/\//.test(sel)?sel:'')
 modal(a?'Отредактировать ссылку':'Добавить ссылку','<label>Ссылка<input type="url" required placeholder="https://" value="'+esc(initial)+'"></label><label>Текст<input id="linkLabel" value="'+esc(a?.textContent||sel)+'"></label><small id="linkError"></small>',url=>{
  if(!/^https?:\/\/[^\s]+$/i.test(url)){el('linkError').textContent='Укажите адрес с http:// или https://';return false}
  const title=el('linkLabel').value.trim()||url
  dlg.close()
  if(a){a.href=url;a.textContent=title;draft()}
  else{restore();if(sel&&title===sel)cmd('createLink',url);else cmd('insertHTML','<a href="'+esc(url)+'">'+esc(title)+'</a>&nbsp;')}
 },a?'Сохранить':'Добавить')
}
function tooltip(a){
 let label=a.dataset.tip||a.title
 if(a.dataset.full&&a.scrollWidth>a.clientWidth)label=a.dataset.full
 if(a.classList.contains('filename')&&a.firstElementChild.scrollWidth>a.firstElementChild.clientWidth)label=a.dataset.full
 if(!label)return
 if(a.title){a.dataset.tip=label;a.removeAttribute('title')}
 clearTimeout(tipTimer)
 tipTimer=setTimeout(()=>{
  if(!a.isConnected||!a.matches(':hover')||a.closest('[hidden]'))return
  tip.textContent=label;tip.hidden=false
  let r=a.getBoundingClientRect()
  fit(tip,r.left+(r.width-tip.offsetWidth)/2,r.top-tip.offsetHeight-8)
 },350)
}
document.addEventListener('mouseover',e=>{
 const a=e.target.closest('[data-tip],[data-full],#toolbar [title],.quickActions [title],#linkbox [title],.attachment [title],#context [title]')
 if(a&&!a.closest('.locked'))tooltip(a);else if(a?.closest('.locked'))tooltip(composer)
 let link=e.target.closest('#editor a')
 if(link)showLink(link)
 if(e.target.closest('#linkbox'))clearTimeout(linkTimer)
 let opt=e.target.closest('#menu.formatOptions button')
 if(opt&&opt!==e.relatedTarget?.closest?.('button')){
  if(/^(table|color)/.test(opt.dataset.act))subpanel(opt)
  else{sub.hidden=true;menu.querySelector('.current')?.classList.remove('current')}
 }
 const cell=e.target.closest('.matrix button')
 if(cell)matrixOver(cell)
})
document.addEventListener('mouseout',e=>{
 if(e.target.closest('[data-tip],[data-full]')){clearTimeout(tipTimer);tip.hidden=true}
 if(e.target.closest('#editor a,#linkbox'))linkTimer=setTimeout(()=>linkbox.hidden=true,260)
})
document.addEventListener('focusin',e=>{if(e.target.matches('.matrix button'))matrixOver(e.target)})
document.addEventListener('scroll',e=>{if(e.target!==sub&&e.target!==menu){tip.hidden=linkbox.hidden=true}},true)
function onEditorKey(e){
 if(e.isComposing)return
 if(e.key==='Escape'&&(!menu.hidden||!sub.hidden||!linkbox.hidden)){hide();e.stopPropagation();return}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();editLink(getSelection().anchorNode?.parentElement?.closest('a'));return}
 if(!menu.hidden&&menu.className==='mentions'&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){
  e.preventDefault()
  let opts=[...menu.children],idx=opts.findIndex(o=>o.classList.contains('current'))
  if(e.key==='Enter'){opts[Math.max(0,idx)]?.click();return}
  opts[idx]?.classList.remove('current')
  let next=opts[(idx+(e.key==='ArrowDown'?1:idx<0?0:-1)+opts.length)%opts.length]
  next.classList.add('current');next.scrollIntoView({block:'nearest'});return
 }
 const cell=getSelection().anchorNode?.parentElement?.closest('td,th')
 if(cell&&e.key==='Tab'){
  e.preventDefault()
  let cells=[...cell.closest('table').querySelectorAll('th,td')],i=cells.indexOf(cell)+(e.shiftKey?-1:1)
  if(cells[i])focusCell(cells[i]);else end()
  return
 }
 if(e.key==='Enter'&&!e.shiftKey&&(!cell&&!getSelection().anchorNode?.parentElement?.closest('li')||e.ctrlKey||e.metaKey)){e.preventDefault();hide();send()}
}
function bindExtras(){
 el('leaveDemo').onclick=()=>switchDemo('')
 composer.prepend(el('context'),el('files'))
 aside.addEventListener('dragover',e=>{
  if(panel||scenario==='read'||!e.dataTransfer.types.includes('Files'))return
  e.preventDefault();e.dataTransfer.dropEffect='copy';aside.classList.add('dropping')
 })
 aside.addEventListener('dragleave',e=>{if(!aside.contains(e.relatedTarget))aside.classList.remove('dropping')})
 aside.addEventListener('drop',e=>{
  aside.classList.remove('dropping');e.preventDefault()
  if(!panel&&scenario!=='read'&&e.dataTransfer.files.length)loadFiles(e.dataTransfer.files,false)
 })
 editor.ondragover=e=>e.preventDefault()
 editor.ondrop=e=>e.preventDefault()
 editor.onpaste=e=>{
  e.preventDefault()
  if(e.clipboardData.files.length)loadFiles(e.clipboardData.files,false,true)
  else cmd('insertText',e.clipboardData.getData('text/plain'))
 }
 let resizing
 editor.onpointerdown=e=>{
  let pic=e.target.closest('.picture')
  if(!pic)return
  pic.tabIndex=0;pic.focus()
  if(e.target.tagName!=='I')return
  e.preventDefault();resizing={pic,start:e.clientX,size:pic.offsetWidth,side:e.target.matches('i:first-of-type,i:last-of-type')?-1:1}
  pic.setPointerCapture(e.pointerId)
 }
 editor.onpointermove=e=>{
  if(!resizing)return
  let {pic,start,size,side}=resizing
  pic.style.width=Math.min(editor.clientWidth-2,Math.max(40,size+(e.clientX-start)*side))+'px'
 }
 editor.onlostpointercapture=()=>{resizing=null;draft()}
 document.addEventListener('click',e=>{
  const img=e.target.closest('.text .picture img')
  if(img)modal(img.alt,'<img style="width:100%" src="'+esc(img.src)+'">')
 })
 el('upload').oncancel=()=>chooseAgain=null
 el('upload').onchange=e=>{loadFiles(e.target.files,taskUpload);e.target.value=''}
 editor.onkeydown=onEditorKey
}

function fileView(f){return '<a class="file" download="'+esc(f.name)+'" href="'+esc(f.data)+'">'+icon('File')+filename(f.name)+'</a>'}
function canRemoveFile(){return !['limited','read'].includes(scenario)}
function sentFile(c,f,index){
 const ref=c.id+':'+index
 const download=' href="'+esc(f.data)+'" download="'+esc(f.name)+'"'
 const image=/^data:image\/(png|jpeg|gif|webp);/.test(f.data)||f.data.endsWith('.png')
 const label=icon('File')+filename(f.name)
 const name=image?'<button class="fileLabel" data-act="view:'+ref+'">'+label+'</button>':'<a class="fileLabel"'+download+'>'+label+'</a>'
 return '<div class="attachment sentFile">'+name+'<span class="fileTools"><a class="ic" aria-label="Скачать" data-tip="Скачать"'+download+'>'+icon('Download')+'</a>'+
 (canRemoveFile()?btn('Trash2','Удалить вложение','askFile:'+ref):'')+'</span></div>'
}
function confirmFile(row,ref){
 row.classList.add('pendingFile')
 pop(row,'<div class="confirm fileConfirm"><b>×</b><div><strong>Удалить вложение?</strong><div class="row">'+item('','Удалить','removeFile:'+ref,'danger')+item('','Отмена','dismiss')+'</div></div>'+btn('X','Закрыть','dismiss')+'</div>')
 const r=row.getBoundingClientRect()
 fit(menu,r.right-menu.offsetWidth,r.bottom+menu.offsetHeight+8>innerHeight?r.top-menu.offsetHeight-4:r.bottom+4)
}
function removeFile(c,index){
 if(!canRemoveFile()||!c?.files?.[index])return
 const [removed]=c.files.splice(index,1)
 if(editing===c.id)files=files.filter(f=>f!==removed)
 if(!c.files.length&&!c.html.trim())c.html='Вложение удалено'
 save('Вложение удалено');draw();context();toast('Вложение удалено')
}
function article(c){
let mine=!c.u
return '<article id="c'+c.id+'" class="'+(mine?'mine':'')+'">'+author(c)+'<div class="bubble">'+commentActions(c)+(c.reply?quoted(get(c.reply)):'')+'<div class="text">'+c.html+'</div>'+(c.files||[]).map((f,j)=>sentFile(c,f,j)).join('')+(feed.dataset.position!=='below'?'':stamp(c,false))+'</div></article>'
}
function draw(bottom=false){
let y=feed.scrollTop
el('top').innerHTML='<strong>'+sections[panel]+'</strong>'+(!panel?btn('Sort',state.reverse?'Сначала старые':'Сначала новые','sort',false,state.reverse?'reverse':''):'')+'<span class="grow"></span><button data-act="collapse" title="Свернуть"><span>Свернуть</span>'+icon('Collapse')+'</button>'
el('composer').hidden=!!panel
feed.innerHTML=panel?'<div class="other">'+list(panel)+'</div>':comments.length?discussion():'<div class="empty">Комментариев пока нет</div>'
if(!panel)identifyMentions(feed)
watchActions()
feed.scrollTop=panel?0:bottom?(state.reverse?0:feed.scrollHeight):y;lastButton()
}

function jump(id){let a=el('c'+id);if(!a)return;a.scrollIntoView({block:'center',behavior:'smooth'});a.classList.add('flash');setTimeout(()=>a.classList.remove('flash'),1800)}
const commands=[['Paperclip','Прикрепить файл','attach'],['Bold','Жирный','fmt:bold'],['Italic','Курсив','fmt:italic'],['Underline','Подчёркнутый','fmt:underline'],['Strikethrough','Зачёркнутый','fmt:strikeThrough'],['Baseline','Цвет текста','color:foreColor'],['Highlighter','Цвет фона текста','color:hiliteColor'],['RemoveFormatting','Сбросить стиль','fmt:removeFormat'],['ListOrdered','Нумерованный список','fmt:insertOrderedList'],['List','Буллет-список','fmt:insertUnorderedList'],['Link2','Ссылка','url'],['Table','Таблица','table']]
let count=5
function toolbar(){
let w=el('toolbar').clientWidth
count=1
for(let n=1;n<=12;n++)if((n+(n<12?1:0))*36+32+80+(n>=9?9:0)+(n>=11?9:0)<=w)count=n
el('toolbar').innerHTML=commands.slice(0,count).map((x,i)=>(i===8||i===10?'<i class="divider"></i>':'')+btn(...x)).join('')+(count<12?btn('MoreVertical','Форматирование','format'):'')+'<span class="grow"></span>'+btn('Smile','Эмодзи','emoji')+btn('SendHorizontal',editing?'Сохранить':'Отправить','send',false,'send')
updateSend()
if(scenario==='read')el('toolbar').querySelectorAll('button').forEach(b=>b.disabled=true)
activeStyles()
}
function activeStyles(){for(let b of document.querySelectorAll('#toolbar [data-act^="fmt:"]'))b.classList.toggle('active',document.queryCommandState(b.dataset.act.slice(4)))}
new ResizeObserver(toolbar).observe(el('toolbar'))
function context(){
identifyMentions(editor)
let c=get(editing||reply)
el('context').innerHTML=c?'<div class="row">'+icon(editing?'PencilLine':'Reply')+quoted(c,true)+btn('X','Отменить','cancel')+'</div>':''
el('files').innerHTML=files.map(attachment).join('')
composer.dataset.tip=scenario==='read'?'Нет доступа на создание комментариев':''
toolbar();draft()
}

function draft(){if(!editing&&!scenario){state.draft=editor.innerHTML;state.files=files.filter(f=>!f.status);state.reply=reply;save()}updateSend()}
function reset(){uploadVersion++;chooseAgain=null;if(editing){editor.innerHTML=scenario?'':state.draft||'';reply=scenario?null:state.reply;files=scenario?[]:state.files||[]}else reply=null;editing=null;range=null;context()}
function linkify(){
let walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT),nodes=[]
while(walker.nextNode())if(!walker.currentNode.parentElement.closest('a,code,.unlinked'))nodes.push(walker.currentNode)
for(let n of nodes){
let parts=n.data.split(/(https?:\/\/[^\s<>"]+)/gi)
if(parts.length<2)continue
n.replaceWith(...parts.map((x,i)=>{if(!(i%2))return x;let a=document.createElement('a');a.href=x;a.textContent=x;return a}))
}}
function send(){
if($('.send').disabled||scenario==='read')return
linkify();let html=editor.innerHTML,c=get(editing)
if(c){Object.assign(c,{html,files,edited:true});reset();save('Комментарий изменён');draw();jump(c.id)}
else{comments.push({id:Date.now(),time:time(),date:new Date().toLocaleDateString('ru'),u:0,html,reply,files});editor.innerHTML='';files=[];reset();save('Добавлен комментарий');draw(true)}
editor.focus()
}
function end(){editor.focus();range=document.createRange();range.selectNodeContents(editor);range.collapse(false);restore()}
function restore(){editor.focus();if(range&&editor.contains(range.startContainer)){let s=getSelection();s.removeAllRanges();s.addRange(range)}else end()}
function cmd(k,v){restore();document.execCommand(k,false,v);draft();activeStyles()}
document.onselectionchange=()=>{activeStyles();let s=getSelection();if(s.rangeCount&&editor.contains(s.anchorNode)&&editor.contains(s.focusNode))range=s.getRangeAt(0).cloneRange()}
editor.oninput=()=>{if(!editor.textContent&&!editor.querySelector('table,img')&&editor.innerHTML==='<br>')editor.innerHTML='';draft();let p=getSelection();let q=mentionQuery();if(q)mentions(true);else hide()}

const mentionStyleKey=storage+'-mention-style'
function applyMentionStyle(value){
 const mode=value==='figma'?'figma':'compact'
 document.body.dataset.mentions=mode
 el('mentionStyle').querySelector('input[value="'+mode+'"]').checked=true
}
applyMentionStyle(localStorage.getItem(mentionStyleKey))
el('mentionStyle').onchange=e=>{
 applyMentionStyle(e.target.value)
 localStorage.setItem(mentionStyleKey,document.body.dataset.mentions)
 if(!menu.hidden&&menu.className==='mentions'){restore();positionMentions()}
}
// Earlier versions stored @names as blue spans without a mention class.
function identifyMentions(root){
 for(const span of root.querySelectorAll('span[style]:not(.mention),font[color]')){
  if(span.children.length||!span.textContent.startsWith('@'))continue
  const color=span.style.color||span.getAttribute('color')||''
  if(!['rgb(0, 85, 255)','rgb(20, 94, 246)','#0055ff','#145ef6'].includes(color.toLowerCase()))continue
  span.classList.add('mention')
  span.dataset.tip=span.textContent.slice(1)
 }
}
function positionMentions(){
 if(menu.hidden||menu.className!=='mentions')return
 const compact=document.body.dataset.mentions==='compact'
 const r=editor.getBoundingClientRect()
 menu.style.width=(compact?Math.min(300,r.width):r.width)+'px'
 menu.style.left=r.left+'px'
 menu.style.top=Math.max(0,r.top-menu.offsetHeight+(compact?-6:1))+'px'
 menu.querySelector('.current')?.scrollIntoView({block:'nearest'})
}
new ResizeObserver(positionMentions).observe(editor)
function mentionQuery(){let p=getSelection();return p.anchorNode?.nodeType===3&&!p.anchorNode.parentElement.closest('.mention')?p.anchorNode.textContent.slice(0,p.anchorOffset).match(/@+([^@\s]*)$/):null}
function mentions(typed){
let q=mentionQuery()?.[1]?.toLowerCase()||''
let rows=names.map((n,i)=>i!==2&&i!==1&&n.toLowerCase().includes(q)?'<button data-act="mention:'+i+':'+Number(typed)+'">'+avatar(i)+'<span><b>'+n+'</b><small>asdasf@example.com</small></span></button>':'').join('')
if(!rows)return hide()
pop(editor,rows);menu.className='mentions'
positionMentions();menu.querySelectorAll('b').forEach(b=>b.dataset.full=b.textContent)
}

async function copy(id){let url=location.href.split('#')[0]+(id?'#c'+id:'');try{await navigator.clipboard.writeText(url);toast('Ссылка скопирована')}catch{modal('Ссылка','<input readonly value="'+esc(url)+'">');dlg.querySelector('input').select()}}
function showPanel(i){panel=+i;document.body.classList.remove('collapsed');task();draw(true)}
function picker(a,arr,prefix){pop(a,arr.map((v,i)=>item('',v,prefix+':'+i)).join(''))}

const statuses=['К выполнению','В работе','На проверке','Готово'],priority=['Низкий','Средний','Высокий','Критический']
document.onmousedown=e=>{if(e.target.closest('#mentionStyle')&&!menu.hidden&&menu.className==='mentions')return;if(e.target.closest('#sub label,#sub input'))return;if(e.target.closest('#menu,#toolbar,#sub,#linkbox,#editor a'))e.preventDefault();else hide()}
document.onkeydown=e=>{if(e.key==='Escape'&&!dlg.open){if(!menu.hidden||!sub.hidden||!linkbox.hidden)hide();else reset()}if(e.key==='Enter'&&e.target.matches('[tabindex="0"][data-act]'))e.target.click()}
document.onclick=e=>{
let editingLink=e.target.closest('#editor a')
if(editingLink){e.preventDefault();showLink(editingLink);return}
let link=e.target.closest('.text a');if(link){link.target='_blank';link.rel='noopener noreferrer';return}
let a=e.target.closest('[data-act]');if(!a)return
e.preventDefault()
let [k,id,v]=a.dataset.act.split(':'),c=get(id)
if((k==='table'||k==='color')&&menu.contains(a)){subpanel(a);return}
const hasHeader=sub.querySelector('input')?.checked
hide()
switch(k){
case 'cancelModal':dlg.close();break
case 'expand':if(document.body.classList.contains('collapsed'))showPanel(panel);else{width(aside.offsetWidth>380?null:el('layout').clientWidth-408);save()}break
case 'hideToast':el('toast').hidden=true;break

case 'watch':state.watching=!state.watching;save();task();toast(state.watching?'Вы наблюдаете за задачей':'Наблюдение отключено');break
case 'taskmenu':pop(a,item('Link','Скопировать ссылку','copy')+item('History','История','panel:1')+item('Settings','Настройки комментариев','settings'));break
case 'add':pop(a,item('Paperclip','Файл','attachTask')+item('Link2','Связь','addrow:2')+item('ListChecks','Пункт чек-листа','addrow:4'));break
case 'addrow':ask(id==2?'Ключ связанной задачи':'Пункт чек-листа','',text=>{(id==2?state.links:state.todos).push({text});save('Добавлено · '+text);showPanel(id)});break
case 'toggle':state.todos[id].done=!state.todos[id].done;save();task();draw();break
case 'remove':(id==2?state.links:state.todos).splice(v,1);save();task();draw();break
case 'full':document.body.classList.toggle('full');task();break
case 'close':document.body.classList.add('closed');break
case 'reopen':document.body.classList.remove('closed');break
case 'collapse':document.body.classList.add('collapsed');break
case 'panel':if(+id===panel&&!document.body.classList.contains('collapsed'))document.body.classList.add('collapsed');else showPanel(id);break
case 'resetWidth':split.ondblclick();break
case 'copy':copy(id);break
case 'settings':pop(el('head').querySelector('[data-act="taskmenu"]'),list(7));break
case 'restore':case 'clear':modal(k==='clear'?'Очистить обсуждение?':'Вернуть исходное обсуждение?','Текущие комментарии и черновик будут удалены.',()=>{comments.splice(0,comments.length,...(k==='clear'?[]:structuredClone(sample.comments)));editing=reply=state.pin=null;editor.innerHTML='';files=[];context();showPanel(0)},'Продолжить');break
case 'latest':feed.scrollTo({top:state.reverse?0:feed.scrollHeight,behavior:'smooth'});break
case 'sort':state.reverse=!state.reverse;save();draw(true);break
case 'jump':jump(id);break
case 'more':commentMenu(a,c);break
case 'examples':pop(el('head').querySelector('[data-act="taskmenu"]'),scenarios());break
case 'demo':switchDemo(id);break
case 'retry':retry(files[id]);break
case 'unlink':{
 let text=document.createElement('span');text.className='unlinked';text.textContent=hoveredLink.textContent;hoveredLink.replaceWith(text);draft();break
}
case 'editLink':editLink(hoveredLink);break
case 'delete':if(!c.u){pop(el('c'+id).querySelector('[data-act^="more:"]'),'<div class="confirm"><b>×</b><div><strong>Удалить комментарий?</strong><div class="row">'+item('','Удалить','confirmed:'+id,'danger')+item('','Отмена','dismiss')+'</div></div>'+btn('X','Закрыть','dismiss')+'</div>')}break
case 'confirmed':if(!c.u){comments.splice(comments.indexOf(c),1);if(editing==id||reply==id)reset();save('Комментарий удалён');draw();toast('Комментарий удалён')}break
case 'edit':if(c.u||files.some(f=>f.status))return toast('Завершите загрузку или уберите файл');editing=c.id;files=[...(c.files||[])];editor.innerHTML=c.html;context();end();jump(id);break
case 'reply':if(editing)reset();reply=c.id;context();end();jump(id);break
case 'cancel':reset();break
case 'send':send();break
case 'emoji':emojiPicker(a);break
case 'smile':chooseEmoji(v);break
case 'mentions':mentions(false);break
case 'mention':{
 const selection=getSelection(),q=mentionQuery()
 if(q&&editor.contains(selection.anchorNode)){
  range=selection.getRangeAt(0).cloneRange()
  range.setStart(selection.anchorNode,selection.anchorOffset-q[0].length)
 }
 cmd('insertHTML',mentionMarkup(names[id])+'&nbsp;')
 break
}
case 'table':case 'color':subpanel(a);break
case 'grid':addTable(+id,+v,hasHeader);break
case 'format':openFormatting(a);break
case 'fmt':cmd(id,v);break
case 'url':editLink();break

case 'attachTask':case 'attach':chooseAgain=null;taskUpload=k==='attachTask';el('upload').click();break
case 'askFile':if(canRemoveFile())confirmFile(a.closest('.sentFile'),id+':'+v);break
case 'removeFile':removeFile(c,v);break
case 'unfile':files.splice(id,1);context();break
case 'view':modal(c.files[v].name,'<img style="width:100%" src="'+c.files[v].data+'">'+fileView(c.files[v]));break
}}
document.body.insertAdjacentHTML('beforeend','<div id="back">'+item('SquareCheck','Открыть JAGA-11345','reopen')+'</div>')
editor.innerHTML=state.draft||''
const gapKey=storage+'-composer-gap'
const gapToggle=el('gapToggle')
gapToggle.checked=localStorage.getItem(gapKey)!=='off'
aside.classList.toggle('withGap',gapToggle.checked)
gapToggle.onchange=()=>{
 const wasAtBottom=feed.scrollHeight-feed.clientHeight-feed.scrollTop<2
 aside.classList.toggle('withGap',gapToggle.checked)
 if(wasAtBottom&&!state.reverse)feed.scrollTop=feed.scrollHeight
 localStorage.setItem(gapKey,gapToggle.checked?'on':'off')
}
const backgroundKey=storage+'-input-background'
function applyBackground(value){
 const color=value==='white'?'white':'gray'
 composer.dataset.background=color
 el('inputBackground').querySelector('input[value="'+color+'"]').checked=true
}
applyBackground(localStorage.getItem(backgroundKey))
el('inputBackground').onchange=e=>{
 applyBackground(e.target.value)
 localStorage.setItem(backgroundKey,e.target.value)
}
bindExtras();width(state.width);task();context();draw(true)
function deepLink(){let id=location.hash.slice(2);if(get(id)){showPanel(0);jump(id)}}
window.onresize=()=>{
 if(!menu.hidden&&menu.className==='mentions')return positionMentions()
 for(const box of [menu,sub,linkbox])if(!box.hidden)fit(box,box.offsetLeft,box.offsetTop)
}
window.onhashchange=deepLink;deepLink()
document.fonts.ready.then(()=>{if(!location.hash&&!state.reverse)feed.scrollTop=feed.scrollHeight})
const outer=el('outerSplit')
outer.onpointerdown=e=>{outer.setPointerCapture(e.pointerId);document.body.classList.add('drag')}
outer.onpointermove=e=>{if(outer.hasPointerCapture(e.pointerId))document.body.style.setProperty('--outer',Math.max(0,e.clientX-6)+'px')}
outer.onlostpointercapture=()=>document.body.classList.remove('drag')
outer.ondblclick=()=>document.body.style.removeProperty('--outer')
