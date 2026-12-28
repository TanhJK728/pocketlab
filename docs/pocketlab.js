(() => {
'use strict';

// art
const glyphs = {
  table:'<rect x="2" y="5" width="20" height="14" rx="7"/><path d="M8 2v3m8-3v3M8 19v3m8-3v3M9 12h6"/>',
  history:'<path d="M3 11a9 9 0 1 1 2.4 7M3 5v6h6"/><path d="M12 7v5l3 2"/>',
  book:'<path d="M12 6c-3-2-7-2.5-10-1v14c3-1.5 7-1 10 1 3-2 7-2.5 10-1V5c-3-1.5-7-1-10 1Zm0 0v14"/>',
  plus:'<path d="M12 5v14m-7-7h14"/>', minus:'<path d="M5 12h14"/>',
  on:'<path d="M11 4 5 9H2v6h3l6 5ZM15 9q3 3 0 6m3-10q7 7 0 14"/>',
  off:'<path d="M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6"/>',
  speed:'<path d="M3.3 18a10 10 0 1 1 17.4 0ZM12 14l5-6M6 12h.5M9 8h.5"/><circle cx="12" cy="14" r="1"/>',
  gear:'<path d="M9 7h12M3 7h2m10 10H3m18 0h-2"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  award:'<path d="M6 3h12v5c0 6-3 8-6 8S6 14 6 8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v4m-4 1h8"/>',
  cards:'<rect x="10" y="5" width="11" height="16" rx="2" transform="rotate(10 15 13)"/><path d="M7 18 5 18 2 5l8-2 1 2m2 7 2-2 2 2-2 2Z"/>',
  chip:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M4.9 4.9l2.8 2.8m8.6 8.6 2.8 2.8m-14.2 0 2.8-2.8m8.6-8.6 2.8-2.8"/>',
  records:'<path d="M8 6h13M8 12h13M8 18h9M3 6h.5M3 12h.5M3 18h.5"/>',
  eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  hide:'<path d="m3 3 18 18M7 7q-3 1-5 5 7 10 15 5m-7-12q7-2 12 7l-2 3M10 10q-3 5 4 4"/>',
  exit:'<path d="M10 3H5q-2 0-2 2v14q0 2 2 2h5m-1-9h12m-5-5 5 5-5 5"/>',
  pie:'<path d="M10 3v11h11A9.1 9.1 0 1 1 10 3Z"/><path d="M14 2v8h8q-1-7-8-8Z"/>',
  bars:'<path d="M4 19v-6m6 6V5m6 14V9m5 10H2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  fold:'<path d="M4 5h8a2 2 0 0 1 2 2v7m-4 5H5a2 2 0 0 1-2-2V6m6 5 12 9m0-7-7 7"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  raise:'<path d="m5 12 7-7 7 7M5 19l7-7 7 7"/>',
  fast:'<path d="M3 5v14l9-7Zm10 0v14l9-7Z"/>',
  back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3"/>',
  users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2m0-17a4 4 0 0 1 0 8m2 2q5 1 4 7"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  start:'<path d="m7 4 12 8-12 8Z"/>'
};
function icon(id,w=18){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+glyphs[id]+'</svg>'}
const suits=[
'M16 1 C12 7 2 11 2 19 C2 26 10 28 14.5 23 Q14 28 10 31 H22 Q18 28 17.5 23 C22 28 30 26 30 19 C30 11 20 7 16 1Z',
'M16 30 C13 26 1 18 1 10 C1 1 11 -1 16 8 C21 -1 31 1 31 10 C31 18 19 26 16 30Z',
'M16 1 A8 8 0 0 0 10 14 C-1 10 -3 28 8 27 Q13 27 14.5 23 Q14 28 10 31 H22 Q18 28 17.5 23 Q19 27 24 27 C35 28 33 10 22 14 A8 8 0 0 0 16 1Z',
'M16 0 Q20 8 29.5 16 Q20 24 16 32 Q12 24 2.5 16 Q12 8 16 0Z'
]
function suit(i){return '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="'+suits[i]+'"/></svg>'}
const logo='<svg class="logo" viewBox="0 0 46 44" aria-hidden="true"><rect x="5" y="6" width="27" height="34" rx="6" fill="#153931" transform="rotate(-15 18 23)"/><g transform="rotate(12 27 22)"><rect x="13" y="3" width="28" height="36" rx="6" fill="#0b9671" stroke="white" stroke-width="2.3"/><path transform="translate(17.5 11) scale(.59)" fill="white" d="'+suits[0]+'"/></g></svg><span class="wordmark">Pocket<span>Lab</span></span>'
const ranks='23456789TJQKA'
function card(id){
 const s=Math.floor(id/13),r=id%13===8?'10':ranks[id%13]
 return '<div class="card suit'+s+'" aria-label="'+['黑桃','红心','梅花','方块'][s]+r+'"><div>'+r+suit(s)+'</div>'+suit(s)+'<div>'+r+suit(s)+'</div></div>'
}
function mini(id){return '<b class="mini suit'+Math.floor(id/13)+'">'+(id%13===8?'10':ranks[id%13])+suit(Math.floor(id/13))+'</b>'}
function cards(pair){return pair.map(card).join('')}
function coin(c='gold'){return '<i class="coin '+c+'"></i>'}
function chips(value,cls='gold'){return '<span class="chipstack">'+Array.from({length:value},(_,i)=>'<i style="--i:'+i+'" class="coin '+cls+'"></i>').join('')+'</span>'}
function stacks(money,bb){
 return '<span class="stacks">'+(money>3*bb?chips(Math.min(4,Math.ceil(money/(10*bb))),'blue'):'')+chips(Math.min(6,Math.ceil(money/(bb*.62))))+(money>bb?chips(2,'red'):'')+'</span>'
}
// Ten original table portraits. Shared outline and palette keep the small icons legible.
function portrait(id){
 const bg=['#f5bdab','#f9d884','#9edfd5','#d9c4fb','#bfe4fb','#ffc1cd','#b4daac','#a8c7ff','#ffd29b','#e2c5fc','#c9eee0','#dfebe8'][id]
 const dark='#302725',light='#fff5dc'
 const path=(d,f='none',s=2.6,c=dark)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'"/>'
 const oval=(x,y,a,b,f=dark,s=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+dark+'" stroke-width="'+s+'"/>'
 const both=shape=>shape+'<g transform="translate(100) scale(-1 1)">'+shape+'</g>'
 const eyes=(x,y)=>both(oval(x,y,3.7,5)+oval(x+1,y-1.8,1.3,1.6,'white'))
 const cheeks=(x,y)=>both(oval(x,y,5,2.9,'#fa9480'))
 const smile=(y)=>path('M43 '+y+'q3 5 7 0 4 5 7 0m-7 0v-4')+oval(50,y-5,4.4,3)
 const shirt=(c)=>path('M18 111Q22 75 50 78Q78 75 82 111',c)+path('M34 82Q50 108 66 82',light)
 const glasses=both(path('M15 44h32q1 22-17 17-11-2-12-13Z','#253438')+path('M24 48h8','none',2,'#fff'))+path('M47 48h6')
 const head=(color)=>oval(50,53,36,31,color,2.8)
 let p=''
 switch(id){
  case 0:
   p=shirt('#f06645')+path('M16 42Q10 5 18 11L37 24Q51 20 63 24L83 11Q91 8 84 43C106 104-8 101 16 42Z','#ffedcc')+both(path('M20 34 19 20 30 28','#f79577',0))+path('M35 26q15 22 30-1Q48 20 35 26','#ee984a',0)+both(path('M10 48l10 5-11 4M9 60l10-2-7 9','#ee984a',0))+eyes(34,52)+cheeks(27,62)+smile(65)+both(path('M16 61 5 58m12 7L7 68','none',2))
   break
  case 1:
   p=shirt('#5589b0')+both(oval(23,32,15,15,'#b7794d',3)+oval(23,32,8,8,'#764324'))+head('#b7794d')+oval(50,63,18,14,'#ffe3b4')+smile(66)+eyes(34,50)+both(path('M24 39q5-4 10-1'))+path('M28 25Q37 2 60 10L71 21','#5885ad')+path('M23 24q19-7 55-6l3 8q-33 1-56 6Z','#8fb6dd')
   break
  case 2:
   p=shirt('#fbac35')+path('M25 21Q26 2 43 10Q60-4 72 14Q91 9 90 31Q107 37 93 54Q105 75 85 77Q86 95 66 88Q50 106 33 88Q13 96 13 75Q-3 71 7 53Q-4 35 13 30Q9 16 25 21Z','#bc5624')+both(oval(25,32,10,10,'#feb743',2))+oval(50,54,31,31,'#ffbe45',2.6)+oval(50,68,17,11,'#fff0c7')+glasses+smile(68)
   break
  case 3:
   p=shirt('#9955c8')+both(path('M21 45C0-7 32-15 41 33','#fffaf1')+path('M27 34Q17 1 32 22L36 35','#f8b4b3',0))+oval(50,58,36,28,'#fffaf1',2.8)+cheeks(25,65)+eyes(35,56)+smile(66)+path('M73 37Q65 14 57 26Q56 37 73 37Q93 40 88 25Q85 19 73 37Z','#ff687c')+oval(73,34,4,4,'#ff967f',2)
   break
  case 4:
   p=shirt('#1d7f78')+path('M14 43C9 14 36 8 46 27L54 27C68 5 93 20 86 43Q111 83 50 86Q-10 83 14 43Z','#91ce61')+path('M16 67q34-18 68 0-7 17-34 17T16 67','#dfecaa',0)+both(oval(31,35,11,12,'#fff9e8'))+eyes(32,36)+cheeks(26,53)+path('M31 56Q50 73 69 56')
   break
  case 5:
   p=shirt('#ca6d7d')+both(oval(24,28,14,15,'#332f33',3))+head('#fffaf4')+both(oval(32,52,10,13,'#302d33')+oval(35,49,3,4,'white'))+smile(67)+cheeks(26,67)+path('M36 25Q47 6 66 13Q50 28 36 25','#65ac74')+path('M37 24 55 17')
   break
  case 6:
   p=shirt('#cb5740')+head('#f8ce86')+both(path('M31 27Q14 16 5 45Q3 71 21 64Q35 47 31 27Z','#97522e'))+eyes(36,49)+oval(50,61,16,12,light)+path('M42 65Q42 83 50 81Q58 83 58 65Z','#f3847d')+smile(65)
   break
  case 7:
   p=shirt('#384159')+head('#354257')+path('M50 46C11 5 3 82 50 82S89 5 50 46Z','#fff',0)+eyes(34,51)+cheeks(28,62)+path('M40 60 50 55 60 60 50 68Z','#ffab42')+path('M24 25Q38-4 69 12L78 28Z','#ef6758')+path('M18 25Q44 17 81 25L82 33Q48 27 19 33Z','#ff9486')
   break
  case 8:
   p=shirt('#239889')+path('M13 44 11 12Q13 4 36 24H64Q87 3 89 12L87 44 94 57Q78 81 50 86Q22 81 6 57Z','#f67e32')+path('M10 57Q31 54 50 70Q69 54 90 57Q76 78 50 84Q24 78 10 57Z','#fff3d2',0)+both(path('M18 36 17 18 31 28','#663528',0)+path('M25 42l12 4'))+eyes(33,51)+smile(70)
   break
  case 9:
   p=shirt('#714778')+path('M18 40 12 16 37 25Q50 18 63 25L88 16 82 40Q99 85 50 87Q1 85 18 40Z','#a07861')+both(oval(32,52,18,19,light,2.4)+oval(32,52,8,10)+oval(34,49,3,3,'white'))+path('M42 63 50 57 58 63 50 73Z','#ffac43')
   break
  case 10:p='<path d="'+suits[0]+'" transform="translate(19 17) scale(2)" fill="#117c60"/>';break
  default:p=oval(50,36,17,17,'#92a8a3')+oval(50,92,32,30,'#92a8a3')
 }
 return '<svg class="portrait" aria-hidden="true" viewBox="0 0 100 100" style="background:'+bg+'" stroke-linejoin="round" stroke-linecap="round">'+p+'</svg>'
}


// game
const $=selector=>document.querySelector(selector)
const fmt=n=>n.toLocaleString('en-US')
const pct=x=>(x*100).toFixed(1)+'%'
const plus=n=>(n>0?'+':'')+fmt(n)
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
const streets=['翻牌前','翻牌','转牌','河牌']
const streetsEN=['Preflop','Flop','Turn','River']
const categories=['高牌','一对','两对','三条','顺子','同花','葫芦','四条','同花顺']
const labels={sb:'小盲',bb:'大盲',bet:'下注',raise:'加注到',check:'过牌',fold:'弃牌',call:'跟注'}
const players=Array.from({length:10},(_,i)=>i)
const base={tourney:false,count:6,bb:10,depth:100,interval:5,anon:false,selected:[]}
// Independent local records. The byte limit counts two bytes per JS code unit.
const prefix='pklab3.',historyLimit=1024*1024
const memoryNames=['单场记忆','永久记忆','渐进遗忘']
const memoryHints=[
 '只在本场学习，换桌后从头开始。不会读取或改写长期记忆。',
 '跨场记住你的打法，每次交手的权重相同。',
 '跨场记住你的打法。与同一位对手每同桌 40 手，旧观察的权重减半。'
]
function rawLocal(key){try{return localStorage.getItem(prefix+key)||''}catch{return null}}
function readLocal(key,def){try{return JSON.parse(rawLocal(key))??def}catch{return def}}
function writeLocal(key,value){try{localStorage.setItem(prefix+key,JSON.stringify(value));return true}catch{return false}}
function removeLocal(key){try{localStorage.removeItem(prefix+key);return true}catch{return false}}
const prefs={sound:false,coach:true,speed:1,memory:2,saveHistory:true,...readLocal('settings',{})}
Room.init(prefs)
if(![0,1,2].includes(prefs.memory))prefs.memory=2
function savePrefs(key){
 // Another window may have changed a different preference.
 const stored=readLocal('settings',{})||{}
 return writeLocal('settings',{...stored,[key]:prefs[key]})
}
function occupied(key){return (rawLocal(key)?.length||0)*2}
function bytes(n){
 if(!n)return '0 KB'
 return n<historyLimit?Math.max(.1,n/1024).toFixed(1)+' KB':(n/historyLimit).toFixed(2)+' MB'
}

// New replays omit engine internals. Old records keep their original layout.
function packReview(s){
 const hands=s.hands.map(x=>({
  number:x.number,street:x.street,board:x.board,showdown:x.showdown,
  players:x.players.map(p=>[p.stack,p.hole,p.total,+p.folded,+p.out]),
  scores:x.scores,best:x.best,pot:x.pot,pots:x.pots.map(p=>({amount:p.amount,winners:p.winners})),
  payouts:x.payouts,refunds:x.refunds,
  log:x.log.map(a=>[a.seat,a.street,a.type,a.amount,a.to,+a.allIn,a.note])
 }))
 return {...s,hands,format:2}
}
function unpackReview(s){
 if(s.format!==2)return s
 return {...s,hands:s.hands.map(x=>({...x,status:'done',
  players:x.players.map(([stack,hole,total,folded,out],seat)=>({seat,stack,hole,total,folded:!!folded,out:!!out})),
  log:x.log.map(([seat,street,type,amount,to,allIn,note])=>({seat,street,type,amount,to,allIn:!!allIn,note}))
 }))}
}
let past=[],temporary=null,storeMessage=''
function savedList(){
 const text=rawLocal('history')
 if(text===null)return null
 if(!text)return []
 try{
  const records=JSON.parse(text)
  if(!Array.isArray(records))return null
  return records
 }catch{return null}
}
function refreshList(){
 const saved=savedList()
 past=temporary?[temporary]:[]
 if(!saved&&rawLocal('history'))storeMessage='本机复盘无法读取，已保留原记录。'
 for(const item of saved||[]){
  try{
   const s=unpackReview(item)
   if(!Array.isArray(s.ids)||!Array.isArray(s.hands)||!s.hands.length||
     s.hands.some(x=>!x.players?.[0]?.hole||!Number.isFinite(x.payouts?.[0])||
       !Number.isFinite(x.players[0].total)||!Array.isArray(x.log)))throw Error('Invalid replay')
   past.push(s)
  }catch{storeMessage='有旧记录暂时无法读取，原记录已保留。'}
 }
}
function persistReview(item){
 const entries=savedList()
 let message=''
 if(!prefs.saveHistory)message='已关闭复盘保存。本场只在本页临时保留。'
 else if(entries===null)message='无法写入本机存储。本场只在本页临时保留。'
 else {
  const text=JSON.stringify([packReview(item),...entries])
  if(text.length*2>historyLimit)message='本场复盘超出 1 MB 存储上限，仅在本页临时保留。已有复盘均已保留。'
  else try{localStorage.setItem(prefix+'history',text)}
  catch{message='浏览器存储不可用或空间不足。本场只在本页临时保留。'}
 }
 item.notice=message
 temporary=message?item:null
 storeMessage=message
 refreshList()
}
refreshList()

// Persistent modes share observations, choosing lifetime or decayed counts.
// Session-only play reads/writes a separate table of temporary counters.
let permanent=Learning.clean(readLocal('memory',[])),localBank=Learning.clean(),heat=[]
let memoryVolatile=false,rivalBank=Learning.clean(readLocal('rivalMemory',[])),rivalVolatile=false
function memoryBank(){return session.rivalry?rivalBank:session.memory===0?localBank:permanent}
function resetLocalLearning(){localBank=Learning.clean();heat=Array(10).fill(0)}
function observeCompleted(x){
 for(const p of x.players)if(p.seat&&!p.out){
  const id=session.ids[p.seat]
  heat[id]=Learning.heatAfter(heat[id]||0,net(x,p.seat)/x.big)
 }
 if(x.players[0].out)return
 const persistent=session.memory!==0
 if(session.rivalry&&!rivalVolatile)rivalBank=Learning.clean(readLocal('rivalMemory',[]))
 else if(!session.rivalry&&persistent&&!memoryVolatile)permanent=Learning.clean(readLocal('memory',[]))
 const bank=memoryBank()
 for(const p of x.players){
  if(!p.seat||p.out)continue
  const id=session.ids[p.seat]
  const v=Dealer.view(x,p.seat)
  v.observer=p.seat
  v.shownWeak=x.showdown&&!v.players[0].folded&&x.scores[0]!=null?Cards.category(x.scores[0])===0:null
  v.selfShownWeak=x.showdown&&!p.folded&&x.scores[p.seat]!=null?Cards.category(x.scores[p.seat])===0:null
  Learning.add(bank,id,Observations.measure(v))
 }
 if(session.rivalry){
  const saved=writeLocal('rivalMemory',bank)
  if(!saved&&!rivalVolatile)toast('本次宿敌记忆只在当前页面保留。')
  rivalVolatile=!saved
 }else if(persistent&&!writeLocal('memory',bank)){
  if(!memoryVolatile)toast('记忆无法保存，仅在当前页面使用。')
  memoryVolatile=true
 }else if(persistent)memoryVolatile=false
}
function adjustmentSummary(s){
 return s.ids.map((id,i)=>{
  if(!i)return null
  const p=Bots.profiles[id],row=memoryBank()[id]
  const adjusted=Learning.tune(p,row,s.memory)
  const shifts=Bots.params.map(({key})=>[key,Math.round(1000*(adjusted[key]-p[key]))])
    .filter(([,x])=>x).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3)
  return {hands:row?.hands||0,shifts}
 })
}
function retireReplays(){
 temporary=null;storeMessage='';past=[];reviewS=null;unlockId=-1
 const leave=returnReview||session.ended&&page==='table'
 if(session.ended&&h){
  h=null
  session={...base,memory:prefs.memory,ids:[10],hands:[],ended:1}
  for(const id of ['arena','events','controls','coach','meta'])$('#'+id).replaceChildren()
 }
 if(leave)go('home')
}
function forget(kind){
 const ok=removeLocal(kind)
 if(kind==='memory'){
  permanent=Learning.clean()
  rivalBank=Learning.clean()
  rivalVolatile=!removeLocal('rivalMemory')
  resetLocalLearning()
  memoryVolatile=!ok
  return ok&&!rivalVolatile
 }else if(ok||!rawLocal(kind))retireReplays()
 return ok
}

let session={...base,memory:prefs.memory,ids:[10],hands:[],ended:1},h,stake,clock,handID=0,fast=false,finishing=false,draft,chosen,dialogView='',closeTarget=null
let cache=new Map(),audioDevice,alertTimer
const dialog=$('#dialog')
function toast(msg){const el=$('#notice'); el.textContent=msg;el.classList.add('show');clearTimeout(alertTimer);alertTimer=setTimeout(()=>el.classList.remove('show'),2650)}
function sound(type='action'){
 if(!prefs.sound)return
 try{
  audioDevice??=new (window.AudioContext||window.webkitAudioContext)()
  const ctx=audioDevice
  if(ctx.state==='suspended')ctx.resume()
  const osc=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime
  const [freq,duration]=({deal:[260,.07],turn:[710,.13],win:[925,.19]})[type]||[470,.065]
  osc.frequency.setValueAtTime(freq,at)
  osc.frequency.exponentialRampToValueAtTime(freq*.67,at+duration)
  gain.gain.setValueAtTime(.043,at)
  gain.gain.exponentialRampToValueAtTime(.0002,at+duration)
  osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(at+duration)
 }catch{}
}
function shuffled(list){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]}
 return a
}
function mode(s){return s.rivalry?'宿敌战':s.tourney?'锦标赛':'现金桌'}
function pid(s,i,full=false){return i===0?10:(s.anon&&!full?11:s.ids[i])}
function who(s,i,full=false){const id=pid(s,i,full);return id===10?'你':id===11?'玩家 '+i:Bots.profiles[id].name}
function av(s,i,full=false){return portrait(pid(s,i,full))}
function stackIn(s){return s.bb*s.depth}
function level(s){return s.tourney?Math.floor(s.hands.length/s.interval):0}
function blind(s){
 const lv=level(s)
 return Math.min(stackIn(s)*s.count,Math.round(s.bb*Math.pow(2,Math.floor(lv/2))*(lv%2?1.5:1)/2)*2)
}
const winners=x=>x.players.filter(p=>x.payouts[p.seat]>0)
const net=(x,i=0)=>x.payouts[i]-x.players[i].total
const balance=(s,i=0)=>s.hands.reduce((sum,x)=>sum+net(x,i),0)
function acted(){return h.log.some(a=>a.seat===0 && a.type!=='sb' && a.type!=='bb')}
function idle(){return session.ended||(!session.hands.length&&!acted()&&h.actor===0&&h.street===0)}
function gameOver(){return session.tourney&&h.status==='done'&&h.players.filter(p=>p.stack>0).length===1}
function showCards(x,i,full=false){return i===0||full||(x.status==='done'&&x.showdown&&!x.players[i].folded)}
function moveText(a){
 return (a.allIn?'全下 · ':'')+labels[a.type]+(a.amount?' '+fmt(a.type==='raise'?a.to:a.amount):'')
}
function relativeTime(t){return new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})}
function create(cfg,first=false){
 clearTimeout(clock)
 const ids=first?[0,4,6,3,8]:shuffled(cfg.selected.length?cfg.selected:players).slice(0,cfg.count-1)
 session={...cfg,memory:cfg.memory??prefs.memory,ids:[10,...ids],hands:[],started:Date.now(),ended:0,mindVersion:3}
 resetLocalLearning()
 finishing=false
 newHand(true)
 go('table')
}
function newHand(opening=false){
 const s=session, first=!s.hands.length, last=s.hands.at(-1)
 let stacks=first?s.ids.map(()=>stackIn(s)):last.players.map(p=>p.stack||(!s.tourney?stackIn(s):0))
 const live=stacks.filter(Boolean).length
 if(live<2||s.ended)return
 const after=(i,times=1)=>{while(times){i=(i+1)%s.count;if(stacks[i])times--}return i}
 // Follow the next big blind across eliminations, including heads-up transitions.
 const button=first?(s.count===2?0:s.count-3):after(last.bb,live===2?2:live-1)
 const big=blind(s)
 h=Dealer.start({stacks,button,small:big/2,big})
 h.number=s.hands.length+1;h.level=level(s)+1;h.before=stacks
 handID++;fast=false;stake=null;cache.clear()
 if(!finishing)sound('deal')
 if(!opening&&!finishing&&page==='table')refresh()
}
function archive(){
 const s=session
 if(s.ended)return
 clearTimeout(clock)
 finishing=false
 s.ended=Date.now()
 if(s.hands.length){
  if(s.rivalry&&s.hands.length===20){
   const scores=players.map(id=>Studio.stats(ui,id))
   saveProgress('rivalry',Studio.result(scores,s.ids[1],balance(s)))
  }
  s.profiles=s.ids.map(i=>Bots.profiles[i]||null)
  s.adjustments=adjustmentSummary(s)
  persistReview(s)
 }
}
function opponents(x){return x.players.filter(p=>p.seat&&!p.folded).length}
function track(view){
 const {board,players}=view, hand=players[0].hole, n=opponents(view)
 if(hand.length!==2||!n)return null
 const key=[hand.join('.'),board.join('.'),n].join('/')
 if(cache.has(key))return cache.get(key)
 let info
 if(!board.length){
  const row=Preflop.table[Cards.preflop(hand)], [value,wins,ties]=row[n], trials=Preflop.trials
  info={equity:value/trials,win:wins/trials,tie:ties/trials,loss:(trials-wins-ties)/trials,distribution:row[0].map(x=>x/trials),trials,exact:false}
 }else info=Cards.equity(hand,board,n,16000)
 info.n=n
 cache.set(key,info)
 return info
}
function cost(view){
 const pay=view.legal?.call||0
 const eligible=view.players.reduce((t,p)=>t+Math.min(p.total,view.players[0].total+pay),0)
 return {pay,eligible,odds:pay?pay/(eligible+pay):0}
}
function move(input){
 const seat=h.actor,view=Dealer.view(h,seat)
 let decision=input,meta
 if(seat===0){
  const {pay,odds,eligible}=cost(view)
  meta={pay,odds,eligible,pot:h.pot,n:opponents(view),eq:track(view).equity,
    locked:view.players.some(p=>p.seat&&!p.folded&&!p.stack)}
 }else{
  const id=session.ids[seat]
  const result=Mind.play(id,view,memoryBank()[id],session.memory,heat[id]||0)
  decision=result.decision
  meta={reason:decision.reason,bluff:!!decision.bluff,m:result.trace}
 }
 const entry=Dealer.act(h,decision)
 entry.note=meta
 stake=null
 if(!finishing)sound(h.actor===0?'turn':'action')
}
function bestFive(x,seat){
 const score=x.scores[seat],deck=x.board.concat(x.players[seat].hole)
 if(score==null)return []
 // Prefer the board when two equally ranked fives are possible.
 for(let a=6;a>0;a--)for(let b=a-1;b>=0;b--){
  const five=deck.filter((_,i)=>i!==a&&i!==b)
  if(Cards.score(five)!==score)continue
  const rank=c=>c%13+2,category=Cards.category(score)
  const frequency=c=>five.filter(d=>rank(c)===rank(d)).length
  const value=c=>((category===4||category===8)&&((score>>16)&15)===5&&rank(c)===14)?1:rank(c)
  return five.sort((a,b)=>frequency(b)-frequency(a)||value(b)-value(a))
 }
 return []
}
function done(){
 if(h.status!=='done'||session.hands.length>=h.number)return
 // Keep completed evidence only. No remaining deck is stored in any history.
 delete h.deck
 if(h.showdown)h.best=h.players.map(p=>bestFive(h,p.seat))
 session.hands.push(h)
 observeCompleted(h)
 if(!finishing&&h.payouts[0])sound('win')
 if(gameOver()||(session.rivalry&&session.hands.length===20))archive()
}
function step(){
 if(h.status==='advance'){Dealer.next(h);if(!finishing)sound('deal')}
 else if(h.status==='acting'&&h.actor>0)move()
 done()
}
function resume(){
 clearTimeout(clock)
 if(page!=='table'||dialog.open||session.ended||h.status==='done'||h.actor===0)return
 const delay=fast?45:Math.round((h.status==='advance'?780:890)/prefs.speed)
 clock=setTimeout(()=>{step();refresh()},delay)
}
function refresh(){
 clearTimeout(clock);done()
 render();resume()
}
function finishTournament(){
 if(!session.tourney||h.players[0].stack||h.status!=='done'||session.ended)return
 finishing=true
 const chunk=()=>{
  for(let i=0;i<96&&!session.ended;i++){
   if(h.status==='done')newHand()
   else step()
  }
  if(session.ended){render();summary(session)}
  else{$('#controls').innerHTML=`<div class="middle">正在完成第 ${h.number} 手…</div>`;clock=setTimeout(chunk,10)}
 }
 chunk()
}
function feedback(a){
 const {eq,odds,pay,n,pot}=a.note,delta=eq-odds
 if(a.note.locked&&n>1)return ['分开看主池和边池','已有对手全下，主池需要摊牌争夺。先确认每个池中仍在竞争的对手，再判断追加筹码能赢得多少。']
 const fair=1/(n+1),gap=(Math.abs(delta)*100).toFixed(1)+' 个百分点'
 if(a.type==='fold')return delta<-.025?['弃牌有依据','权益比跟注门槛低 '+gap+'。继续跟注需要额外的隐含赔率。']:delta>.045?['回看这次弃牌','对随机牌的权益高出门槛 '+gap+'。对方的下注范围有多强，足以让你放弃这手牌吗？']:['接近临界点','权益与跟注门槛接近，结合后位可能的加注和对手的下注范围判断。']
 if(a.type==='call')return delta<-.03?['跟注成本偏高','权益低于门槛 '+gap+'。'+(a.street===3||a.allIn?'回看对手的诈唬频率和你能击败的牌。':'估算后续成牌还能多赢多少筹码。')]:delta>.035?['跟注有赔率支持','对随机牌的权益高出门槛 '+gap+'。再检查对方的下注是否代表更强的范围。']:['接近临界点','权益与所需门槛相差 '+gap+'，对手的实际范围可能改变判断。']
 if(a.type==='check')return eq>fair+.20?['考虑价值下注','权益高于平均份额。回看有哪些更弱的牌愿意跟注，以及过牌能否诱导下注。']:['免费过牌','过牌保留摊牌权益。考虑下注能迫使哪些更强的牌弃牌。']
 const zero=pct(a.amount/(pot+a.amount))
 if(eq>fair+.16)return ['价值下注机会','你的权益高于平均份额。复盘下注尺度时，列出愿意支付这个价格的弱牌。']
 return ['检查施压效果',`假设被跟注就输，且无边池，需所有对手同时弃牌 ${zero} 才能保本。对照当时的牌面和人数。`]
}



// ui
function btn(action,text,cls='',args=''){return `<button class="${cls}" data-do="${action}" ${args}>${text}</button>`}
function ib(action,img,label){return btn(action,icon(img,20),'tool',`title="${label}" aria-label="${label}"`)}
function toggle(action,on,title){return btn(action,'','toggle'+(on?' active':''),`role="switch" aria-checked="${!!on}" aria-label="${title}"`)}
// The lobby pauses a live table. Only an explicit new session retires it.
let page='home',dispose=null,returnReview=null
const modeKeys=['academy','detective','rival','rivalry','challenge']
const volatile=new Map()
function readProgress(k,def){
 return volatile.has(k)?volatile.get(k):readLocal('lab.'+k,def)
}
function saveProgress(k,v){
 if(!modeKeys.includes(k))return false
 if(writeLocal('lab.'+k,v)){volatile.delete(k);return true}
 volatile.set(k,v)
 toast('浏览器未能保存进度，本次仅在当前页面保留。')
 return false
}
const ui={portrait,mini,card,cards,icon,fmt,toast,history,go,read:readProgress,save:saveProgress,
 home:()=>go('home'),back:()=>{
  if(!returnReview){go('home');return}
  const {s,index,from,origin}=returnReview
  go(origin)
  review(s,index,from)
 }}
function pageName(){
 const match=location.hash.match(/^#challenge\/(\d{4}-\d{2}-\d{2})$/)
 return match&&Lessons.validDay(match[1])?match[1]:null
}
function go(key,source){
 if(finishing)return
 if(key==='table'&&!h){
  create({...base,memory:prefs.memory},true)
  return
 }
 const day=key==='challenge'&&(Lessons.validDay(source)&&source<=Lessons.today()?source:Lessons.today())
 if(!['home','table',...Object.keys(Studio.titles)].includes(key))key='home'
 clearTimeout(clock)
 if(dialog.open)closeSheet()
 clearTimeout(clock)
 $('#notice').classList.remove('show')
 if(typeof dispose==='function')dispose()
 dispose=null
 returnReview=key==='whatif'&&source?.s?{...source,origin:page==='whatif'?'home':page}:null
 page=key
 const stage=$('#studio'),table=key==='table'
 $('#game').hidden=!table
 stage.hidden=table
 stage.replaceChildren()
 const hash=day?'#challenge/'+day:Studio.titles[key]?'#'+key:''
 if(hash!==location.hash)try{window.history.replaceState(null,'',location.href.split('#')[0]+hash)}catch{}
 document.title='PocketLab · '+(Studio.titles[key]||'德州训练室')
 window.scrollTo(0,0)
 renderTop()
 if(table){render();resume();return}
 const live=!session.ended
 if(key==='home'){
  Studio.lobby(stage,ui,live?{title:session.rivalry?'宿敌单挑':mode(session),detail:
   session.count+' 人桌 · 第 '+h.number+(session.rivalry?' / 20':'')+' 手 · 当前净变化 '+plus(balance(session))}:null)
  return
 }
 stage.innerHTML=`<div class="pl-title"><button data-do="studio-back" class="soft">${icon('left',16)}${returnReview?'回到复盘':'大厅'}</button>
  <h1>${Studio.titles[key]}</h1></div><section class="pl-work"></section>`
 const root=stage.lastElementChild
 if(key==='rivalry')Studio.rivals(root,ui,rivalBank,live&&session.rivalry?session.ids[1]:null)
 if(key==='academy')dispose=Lessons.academy(root,ui)
 if(key==='challenge')dispose=Lessons.challenge(root,ui,day)
 if(key==='detective')dispose=Detective.mount(root,ui)
 if(key==='whatif')dispose=WhatIf.mount(root,ui,returnReview)
}
function startDuel(id,confirm=false){
 if(!Number.isInteger(id)||id<0||id>9)return
 if(!session.ended&&!confirm){
  sheet('switch','开始新的宿敌战',`<p class="copy">${reasonForEnd()}</p>
   <div class="pair">${btn('close','取消','soft')}${btn('accept-duel','结束本场并开战','primary','data-i="'+id+'"')}</div>`,'small')
  return
 }
 archive()
 if(dialog.open)closeSheet()
 saveProgress('rival',id)
 create({...base,count:2,selected:[id],rivalry:true,memory:2})
}
function duelSummary(s){
 if(!s.rivalry)return ''
 const id=s.ids[1],r=Studio.stats(ui,id)
 return `<div class="pl-recap"><b>${duelTitle(s)} · 对阵 ${who(s,1,true)}</b>
 <p>累计 ${Studio.line(r)}　净变化 ${Studio.diff(r.net)}</p>
 ${btn('mode','宿敌档案'+icon('right',15),'soft','data-key="rivalry"')}</div>`
}
function duelTitle(s){
 return s.hands.length!==20?'未满 20 手，未计胜负':balance(s)>0?'你赢了本场':balance(s)<0?'对手胜出':'本场平局'
}

function renderTop(){
 $('#top').innerHTML=`<div class="bar"><button class="brand" data-do="lobby" aria-label="PocketLab 训练大厅">${logo}</button>
 <nav>${btn('lobby',icon('grid')+'训练大厅',page==='table'?'nav':'nav active')}${!session.ended||page==='table'?btn('table',icon('table')+'牌桌',page==='table'?'nav active':'nav'):''}${btn('history',icon('history')+'复盘记录','nav')}${btn('rules',icon('book')+'玩法规则','nav')}</nav>
 <div class="tools ${page==='table'?'':'pl-quiet'}">${Room.button(prefs)}${ib('audio',prefs.sound?'on':'off',prefs.sound?'关闭音效':'开启音效')}${btn('speed',icon('speed',19)+prefs.speed+'×','tool pace','title="调整对手行动速度" aria-label="调整对手行动速度"')}<i></i>${btn('setup',icon('plus',19)+'新牌局','primary new')}</div></div>`
}
function renderMeta(){
 const s=session
 $('#meta').innerHTML=`<div class="table-info"><strong>${icon(s.tourney?'award':'chip',20)}${mode(s)}</strong><i></i><span>盲注 <b>${fmt(h.small)} / ${fmt(h.big)}</b></span>${s.tourney?`<span>Lv.${h.level}</span>`:''}<i></i><span>第 <b>${h.number}${s.rivalry?' / 20':''}</b> 手</span></div>
 <div class="table-info">${s.ended?'<span>本场已结束</span>':btn('anon',icon(s.anon?'hide':'eye',16)+(s.anon?'匿名':'实名'),'plain','title="切换对手名字和头像"')+'<i></i>'+btn('exit',icon('exit',16)+'<span>结束本场</span>','plain','aria-label="结束本场"')}</div>`
}
const layouts={
 2:[[50,12]],3:[[21,24],[79,24]],4:[[9.5,53],[50,12],[90.5,53]],
 5:[[10,66],[25,17],[75,17],[90,66]],
 6:[[11,69],[16,26],[50,12],[84,26],[89,69]],
 7:[[12,72],[12,31],[36,13],[64,13],[88,31],[88,72]],
 8:[[14,74],[9,41],[25,16],[50,12],[75,16],[91,41],[86,74]],
 9:[[21,81],[8,57],[14,26],[37,13],[63,13],[86,26],[92,57],[79,81]],
 10:[[20,81],[8,56],[11,30],[28,15],[50,12],[72,15],[89,30],[92,56],[80,81]]
}
const narrowLayouts={
 2:[[50,12]],3:[[24,16],[76,16]],4:[[13,34],[50,12],[87,34]],
 5:[[14,68],[23,17],[77,17],[86,68]],
 6:[[15,68],[15,28],[50,11],[85,28],[85,68]],
 7:[[15,69],[15,31],[31,11],[69,11],[85,31],[85,69]],
 8:[[15,69],[15,30],[18,10],[50,10],[82,10],[85,30],[85,69]],
 9:[[13,83],[14,65],[15,30],[32,10],[68,10],[85,30],[86,65],[87,83]],
 10:[[13,83],[14,65],[15,30],[18,10],[50,10],[82,10],[85,30],[86,65],[87,83]]
}
function badge(i){
 const d=i===h.button?'D':'',blind=i===h.sb?'SB':i===h.bb?'BB':''
 return (d||blind)?`<span class="role">${d?'<b class="d">D</b>':''}${blind?`<b class="${blind}">${blind}</b>`:''}</span>`:''
}
function showSeat(p,idx,n,narrow){
 const i=p.seat, hero=!i, finished=h.status==='done', won=h.payouts[i]>0
 const [x,y]=hero?[50,89]:(narrow?narrowLayouts:layouts)[n][idx-1]
 const last=h.log.findLast(e=>e.seat===i&&e.street===h.street)
 let status=won?'+'+fmt(h.payouts[i]):p.folded?'弃牌':!p.stack?'全下':last&&last.type!=='sb'&&last.type!=='bb'?labels[last.type].replace('到',''):''
 if(finished&&!won&&!p.folded)status=h.showdown?Cards.name(h.scores[i]):''
 const show=showCards(h,i)
 const cls=(h.actor===i?' focus':'')+(p.folded?' folded':'')+(won?' won':'')+(hero?' hero':'')+(x>60?' east':'')
 const bet=p.bet&&!finished&&!p.folded
 const dx=hero?0:x<23?1:x>77?-1:0
 const dy=hero?-1:y<21?1:y>75?-1:0
 const placement=hero?'hero-wager':narrow?'narrow-wager '+(x<50?'lt':'rt')+(y<18?' upper':''):dy!==0&&!dx?'vertical '+(dy<0?'below':'above'):(dx>0?'west-bet':'east-bet')
 const hand=show?cards(p.hole):'<i class="back"></i><i class="back"></i>'
 return `<div class="seat${cls}" style="left:${x}%;top:${y}%">
  <div class="hole${show?' faces':''}">${hand}</div>
  <div class="tag">${hero?'':av(session,i)}<div class="identity"><strong>${who(session,i)}</strong><span>${coin()}${fmt(p.stack)}</span></div>${badge(i)}</div>
  ${status&&!hero?`<div class="action-label">${status}</div>`:''}
  ${bet?`<div class="wager ${placement}">${chips(Math.min(4,Math.ceil(p.bet/(h.big*.6))),p.bet>h.big?'red':i===h.sb?'blue':'gold')}<b>${fmt(p.bet)}</b></div>`:''}
 </div>`
}
let drawnHand=-1,drawnCards=0,drawnReveal=false,drawnAction=0
function renderTable(){
 const el=$('#arena'),narrow=el.clientWidth<620
 const seated=h.players.filter(p=>!p.out),n=seated.length
 const pos=seated[0].seat===0?seated:[null,...seated]
 const shown=pos.length
 const arrange=shown===11?10:shown
 el.className=(narrow?'narrow ':'')+(arrange>=8?'crowded ':'')+(arrange>=9?'packed ':'')+'n'+arrange
 let state=streets[h.street]
 if(h.status==='done')state=h.showdown?'摊牌':'本手结束'
 const slots=Array.from({length:5},(_,i)=>i<h.board.length?card(h.board[i]):`<div class="placeholder">${suit(0)}</div>`).join('')
 el.innerHTML=`<div class="felt"><div></div></div>
 <div class="center"><div class="pot">${stacks(h.pot,h.big)}<span>底池</span><b>${fmt(h.pot)}</b></div>
 <div class="board">${slots}</div><div class="street"><i></i>${state}<i></i></div></div>
 ${pos.map((p,i)=>p?showSeat(p,i,arrange,narrow):'<div class="spectate">观战中</div>').join('')}`
 const fresh=drawnHand!==handID
 if(!fast&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(fresh)el.querySelectorAll('.hole').forEach((e,i)=>{
   e.style.animationDelay=i*26+'ms'
   e.classList.add('dealing')
  })
  else if(h.showdown&&!drawnReveal)el.querySelectorAll('.seat:not(.hero) .faces').forEach(e=>e.classList.add('dealing'))
  el.querySelectorAll('.board .card').forEach((e,i)=>{
   if(i>=drawnCards){e.style.animationDelay=(i-drawnCards)*75+'ms';e.classList.add('reveal-card')}
  })
  if(!fresh&&h.log.length>drawnAction){
   const idx=pos.findIndex(p=>p?.seat===h.log.at(-1).seat)
   const wager=el.querySelectorAll('.seat, .spectate')[idx]?.querySelector('.wager')
   if(wager)wager.classList.add('put-in')
  }
 }
 drawnHand=handID;drawnCards=h.board.length;drawnReveal=h.showdown;drawnAction=h.log.length
}
function stakeOptions(l){
 const open=!h.street&&l.current===h.big, pot=h.pot+l.call
 const list=open?[[2,'2 BB'],[2.5,'2.5 BB'],[3,'3 BB']]:[[.33,'⅓ 池'],[.5,'½ 池'],[1,'满池']]
 return list.map(([mult,label])=>[clamp(Math.round(open?h.big*mult:l.current+pot*mult),l.minTo,l.maxTo),label]).concat([[l.maxTo,'全下']])
}
function stakeTitle(l){return (stake===l.maxTo?'全下':l.current?'加注到':'下注')+' '+fmt(stake)}
function renderControls(){
 const c=$('#controls'),s=session
 c.className='panel'
 if(s.ended){
  c.innerHTML=`<div class="endrow"><div><strong>${s.rivalry?duelTitle(s):gameOver()?who(s,winnersFinal(s))+' 赢得锦标赛':'训练结束'}</strong><div class="muted">共 ${s.hands.length} 手　净变化 ${plus(balance(s))}</div></div><div>${s.hands.length?btn('report','整场复盘','soft'):''}${s.rivalry?btn('duel','再战 20 手','primary','data-i="'+s.ids[1]+'"'):btn('setup','新牌局','primary')}</div></div>`;return
 }
 if(h.status==='done'){
  const result=winners(h).map(p=>who(s,p.seat)).join('、')
  const bust=!h.players[0].stack,watch=s.tourney&&bust
  const again=watch?'继续观战':bust?'重新买入 '+fmt(stackIn(s)):'下一手'
  const extra=s.tourney&&s.hands.length%s.interval===0?' · 下手盲注 '+blind(s)/2+' / '+blind(s):''
  c.innerHTML=`<div class="endrow"><div><strong>${result}${winners(h).length>1?' 分得':' 赢得'}底池 ${fmt(h.pot)}</strong>
   <div class="muted">${watch?'你已淘汰':'本手 '+plus(net(h))+'　累计 '+plus(balance(s))}${extra}</div></div>
   <div>${btn('last','本手复盘','soft')}${watch?btn('finish','模拟至冠军','soft'):''}${btn('next',again+icon('arrow'),'primary')}</div></div>`;return
 }
 if(h.actor!==0){
  const away=h.players[0].folded||!h.players[0].stack
  const msg=h.actor<0?h.street===3?'正在结算':'正在发牌':who(s,h.actor)+' 正在思考'
  c.innerHTML=`<div class="middle"><div><span class="thinking"></span>${msg}</div>${btn('fast',icon('fast',16)+(fast?'恢复速度':away?'快进到结算':'快进到我'),'soft')}</div>`;return
 }
 const l=Dealer.legal(h)
 const options=stakeOptions(l)
 if(stake===null)stake=options[1][0]
 const controls=l.canRaise?`<div class="bet-line">
 <div class="presets">${options.map(([v,label])=>btn('preset',label,'preset'+(stake===v?' chosen':''),`data-to="${v}"`)).join('')}</div>
 <div class="sizing">${ib('minus','minus','减小下注')}<input type="range" id="sizer" min="${l.minTo}" max="${l.maxTo}" value="${stake}" aria-label="下注总额">${ib('plus','plus','增加下注')}</div>
 <label class="value">${coin()}<input id="stake" inputmode="numeric" aria-label="手动输入下注总额" value="${stake}" maxlength="9"></label></div>`:'<div class="no-raise">当前只可跟注或弃牌</div>'
 c.innerHTML=controls+`<div class="acts">${btn('fold','弃牌','fold',l.canFold?'':'disabled')}${btn('call',l.call?(l.call===h.players[0].stack?'全下跟注 ':'跟注 ')+fmt(l.call):'过牌','call')}${btn('raise',l.canRaise?stakeTitle(l):'加注','primary raise',l.canRaise?'':'disabled')}</div>`
 if(l.canRaise)changeStake(stake,false,$('.preset:nth-child(2)'))
}
function changeStake(v,fromInput=false,selected=null){
 const l=Dealer.legal(h)
 if(!l?.canRaise||h.actor!==0)return
 stake=clamp(Math.round(+v||0),l.minTo,l.maxTo)
 const slider=$('#sizer');slider.value=stake
 slider.style.setProperty('--pc',100*(stake-l.minTo)/Math.max(1,l.maxTo-l.minTo)+'%')
 if(!fromInput)$('#stake').value=stake
 $('.raise').textContent=stakeTitle(l)
 const pres=[...document.querySelectorAll('.preset')],matching=pres.filter(el=>+el.dataset.to===stake)
 const target=stake===l.maxTo?pres.at(-1):matching.includes(selected)?selected:matching.at(-1)
 pres.forEach(el=>el.classList.toggle('chosen',el===target))
}
function ring(r){
 const share=r.win*100,tie=r.tie*100
 return `<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true">
 <circle cx="60" cy="60" r="52" stroke="#e9eeeb"/>
 <circle cx="60" cy="60" r="52" stroke="#f6bc52" pathLength="100" stroke-dasharray="${tie} 100" stroke-dashoffset="${-share}"/>
 <circle cx="60" cy="60" r="52" stroke="#119872" pathLength="100" stroke-dasharray="${share} 100"/>
 </svg><div><strong>${(r.equity*100).toFixed(1)}<small>%</small></strong><span>底池权益</span></div></div>`
}
function legend(r){
 return `<div class="legend">${[['获胜','win'],['平局','tie'],['落败','loss']].map(([label,key])=>`<div><span><i class="${key}"></i>${label}</span><b>${pct(r[key])}</b></div>`).join('')}</div>`
}
function coachBody(){
 const x=h.players[0],v=Dealer.view(h,0)
 if(!prefs.coach)return `<div class="sleepy">${icon('hide',30)}胜率助手已关闭</div>`
 if(session.ended||h.status==='done'||x.folded){
  const title=session.ended?'本场结束':x.folded?'你已弃牌':'本手结束'
  const data=h.players.filter(p=>showCards(h,p.seat)&&!p.folded&&p.hole.length&&h.status==='done')
  return `<div class="showdown"><strong>${title}</strong>${data.map(p=>`<div>${who(session,p.seat)}<span>${p.hole.map(mini).join('')}</span><b>${h.showdown?Cards.name(h.scores[p.seat]):'未摊牌'}</b></div>`).join('')}<p class="muted">${session.ended?'整场复盘已解锁。':h.status==='done'?'本手复盘可查看每次行动的权益与跟注成本。':'助手暂停，等待本手结束。'}</p></div>`
 }
 const r=track(v),{pay,odds}=cost(v)
 const label=h.street?Cards.name(Cards.score(x.hole.concat(h.board))):Cards.preflop(x.hole)
 return `<div class="measure">${ring(r)}${legend(r)}</div>
 <div class="readings"><div>${h.street?'当前牌型':'起手牌'}<b>${label}</b></div>
 <div>剩余对手<b>${r.n} 人</b></div>
 <div>跟注所需权益 ${btn('cost',icon('info',14),'hint','aria-label="跟注所需权益说明"')}<b>${h.actor===0?pay?pct(odds):'可过牌':'—'}</b></div></div>`
}
function renderCoach(){
 $('#coach').innerHTML=`<div class="heading"><h2>${icon('pie',21)}胜率助手</h2>${toggle('coach',prefs.coach,'胜率助手')}</div>
 ${coachBody()}<div class="links">${btn('matrix',icon('grid',15)+'起手牌表','link')}<i></i>${btn('details',icon('bars',16)+'概率详情','link',(!prefs.coach||h.players[0].folded||session.ended||h.status==='done')?'disabled':'')}</div>`
}
function renderEvents(){
 let html='',prev=-1
 const line=(seat,label,num,cls='')=>`<div class="feed ${cls}">${av(session,seat)}<b>${who(session,seat)}</b><span>${label}</span><strong>${num}</strong></div>`
 const stage=i=>`<div class="phase">${streets[i]} ${h.board.slice([0,0,3,4][i],[0,3,4,5][i]).map(mini).join('')}<i></i></div>`
 for(const a of h.log){
  if(a.street!==prev){html+=stage(a.street);prev=a.street}
  html+=line(a.seat,a.allIn?'全下':labels[a.type],a.amount?fmt(a.type==='raise'?a.to:a.amount):'',a.type==='fold'?'dim':'')
 }
 if(prev!==h.street)html+=stage(h.street)
 if(h.actor>=0&&!session.ended)html+=line(h.actor,h.actor?'思考中':'等待行动','<span class="dots">•••</span>','now')
 if(h.status==='done')html+=winners(h).map(p=>line(p.seat,'赢得',plus(h.payouts[p.seat]),'now')).join('')
 $('#events').innerHTML=`<div class="heading"><h2>${icon('records',20)}行动记录</h2>${btn('log','本手详情'+icon('right',14),'plain')}</div><div class="scroll">${html}</div>`
 const scroll=$('#events .scroll');scroll.scrollTop=scroll.scrollHeight
}
function render(){if(page!=='table'||!h)return;renderTop();renderMeta();renderTable();renderControls();renderCoach();renderEvents();Room.render(h,session,fast)}



// sheets
let reviewS,reviewAt,profileSeat=1,tableN=5,tableCell=''
function sheet(name,title,body,width='',back=''){
 const previous=name==='setup'&&dialogView===name?dialog.querySelector('.sheet-body').scrollTop:0
 clearTimeout(clock)
 dialogView=name;closeTarget=back
 dialog.className=width
 dialog.innerHTML=`<div class="sheet-top">${back?ib('back','back','返回'):''}<h2 id="dialog-title">${title}</h2>${ib('close','close','关闭')}</div><div class="sheet-body">${body}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('.sheet-body').scrollTop=previous
}
function closeSheet(){dialog.close();dialogView='';dialog.innerHTML='';resume()}
function reasonForEnd(){
 if(session.ended)return ''
 if(session.rivalry)return '本场已完成 '+session.hands.length+' / 20 手。提前结束不计胜负，保留已完成手牌的记忆和复盘。'
 if(h.status==='done')return '已完成 '+session.hands.length+' 手，离桌后可查看对手底牌和决策。'+(prefs.saveHistory?'复盘在容量内保存到本机。':'复盘只在当前页面保留。')
 if(!session.hands.length)return '本手尚未结束，离桌会放弃本手，不计入复盘。'
 return '本手尚未结束，离桌会放弃本手，保留已完成的 '+session.hands.length+' 手。'
}
function promptExit(){
 sheet('exit','结束本场',`<p class="copy">${reasonForEnd()}</p><div class="pair">${btn('close','继续游戏','soft')}${btn('end',session.hands.length?'结束并复盘':'离开牌桌','primary')}</div>`,'small')
}
function config(){
 const d=draft,need=d.count-1,custom=d.custom,ready=!custom||d.selected.length===need
 function choice(k,list){
  return `<div class="choice">${list.map(([val,label])=>btn('choose',label,d[k]===val?'on':'',`data-key="${k}" data-value="${val}"`)).join('')}</div>`
 }
 const row=(label,input)=>`<div class="formrow"><strong>${label}</strong>${input}</div>`
 const isActive=!idle()
 sheet('setup','新牌局',`<div class="setup">
 ${choice('tourney',[[false,icon('chip')+'现金桌'],[true,icon('award')+'锦标赛']])}
 <div class="note">${d.tourney?'盲注按手数递增，输光后淘汰，最后一位有筹码的玩家获胜。':'固定盲注。筹码用完后可重新买入，对手会自动补满。'}</div>
 ${row('总人数',choice('count',players.slice(1).map(n=>[n+1,n+1])))}
 ${row(d.tourney?'起始盲注':'小盲 / 大盲',choice('bb',[10,20,50].map(n=>[n,n/2+' / '+n])))}
 ${row('初始筹码',choice('depth',[50,100,200].map(n=>[n,fmt(d.bb*n)+' · '+n+' BB'])))}
 ${d.tourney?row('升盲间隔',choice('interval',[3,5,10].map(n=>[n,n+' 手']))):''}
 ${row('对手身份',choice('anon',[[false,'显示名字'],[true,'匿名头像']]))}
 ${row('Agent 记忆',choice('memory',memoryNames.map((name,i)=>[i,name])))}
 <div class="memory-hint">${icon('info',15)}<span>${memoryHints[d.memory]}</span></div>
 ${row('对手选择',choice('custom',[[false,icon('shuffle',16)+'随机匹配'],[true,'指定对手']]))}
 ${custom?`<div class="pickers">${Bots.profiles.map(p=>btn('pick',portrait(p.id)+p.name,d.selected.includes(p.id)?'selected':'',`data-id="${p.id}" aria-pressed="${d.selected.includes(p.id)}"`)).join('')}</div><p class="note">已选 ${d.selected.length} / ${need} 位，入座顺序随机。${d.anon?'开桌后会隐藏名字。':''}</p>`:''}
 <p class="note">${isActive?reasonForEnd():'仅使用虚拟筹码。对手性格和未公开的底牌在整场结束后解锁。'}</p>
 ${btn('create',ready?(isActive?'结束本场，开始新牌局':'开始训练')+icon('arrow',17):'还需选择 '+(need-d.selected.length)+' 位对手','primary wide',ready?'':'disabled')}
 </div>`)
}
function showCost(){
 sheet('cost','跟注所需权益',`<div class="copy"><strong>跟注额 ÷ 跟注后可争夺的底池</strong><p>例如底池已有 60，你需要再付 20。若跟注后不再投入，至少要拿到 20 ÷ 80 = 25% 的底池权益，才能收回这次跟注的成本。</p><p>权益把平局按分池比例算入。存在边池时，门槛按你的筹码能争夺的金额计算。各池对手不同，统一权益只供参考。</p><p>助手假设对手随机持牌。实战中要再考虑他们的下注范围和后续成本。</p></div>`,'small')
}
function matrix(reset=false,from=''){
 if(reset){tableN=clamp(opponents(h),1,9);tableCell=h.players[0].hole.length?Cards.preflop(h.players[0].hole):'AA'}
 const row=Preflop.table[tableCell],v=row[tableN],n=Preflop.trials
 const data=Array.from({length:169},(_,idx)=>{
  const x=12-Math.floor(idx/13), y=12-idx%13
  const key=Cards.preflop([x,y+(x>y?0:13)]),z=Preflop.table[key]
  const part=z[tableN][0]/n
  return btn('cell',`<b>${key}</b><span>${(part*100).toFixed(1)}</span>`,tableCell===key?'selected':'',`data-key="${key}" style="--intensity:${clamp(part*(tableN+1)*.38,.05,.96)}"`)
 }).join('')
 sheet('matrix','起手牌权益表',`<div class="rangehead"><strong>${tableCell}　${pct(v[0]/n)}</strong><label>对手人数 <select id="opponents">${players.slice(1).map(t=>`<option ${t===tableN?'selected':''}>${t}</option>`).join('')}</select></label></div>
 <div class="matrix">${data}</div>
 <div class="note">上三角 s 表示同花，下三角 o 表示不同花，对角线为口袋对子。T 代表 10。数字是百分比，颜色越深，权益越高。</div>
 <div class="note">每类起手牌预先模拟 ${fmt(n)} 次，对手从未知牌中随机抽取。权益包含平分底池的份额。</div>`,'broad',from)
}
function details(){
 const me=h.players[0],r=track(Dealer.view(h,0))
 if(!r||me.folded||h.status==='done'||session.ended||!prefs.coach)return
 const outs=Cards.outs(me.hole,h.board)
 const cardsText=me.hole.map(mini).join('')+'　'+h.board.map(mini).join('')
 sheet('details','概率详情',`<div class="rangehead"><div>${cardsText}</div><b>权益 ${pct(r.equity)}</b></div>
 <p class="note">${r.n} 位随机对手 · ${r.exact?'穷举':h.street?'实时模拟':'起手牌预模拟'} ${fmt(r.trials)} ${r.exact?'种情况':'次'}。只使用你的手牌和已发出的公共牌。权益为独赢概率加上平局时你能分得的底池份额。</p>
 <h3>河牌发完时的最佳牌型</h3>
 ${categories.map((label,i)=>meter(label,r.distribution[i])).reverse().join('')}
 ${h.board.length===3||h.board.length===4?`<h3>下一张牌提升牌型等级</h3><p>${outs.length} 张 · ${pct(outs.length/(50-h.board.length))}</p><div class="outs">${outs.map(mini).join('')}</div><p class="note">包括公共牌配对等双方都可能受益的牌。这里统计牌型升级，实际能反超对手的有效补牌可能不同。</p>`:''}
 ${btn('matrix',icon('grid',16)+'打开起手牌表','soft wide')}`)
}
function meter(label,v,explain=''){
 return `<div class="meter"><span>${label}</span><i><i style="width:${v*100}%"></i></i><b>${explain?Math.round(v*100)+'%':pct(v)}</b></div>${explain?`<div class="note meter-note">${explain}</div>`:''}`
}
function rules(){
 const hands=['A♠ J♥ 9♣ 6♦ 3♥','8♦ 8♣ A♥ 6♣ 4♠','Q♠ Q♦ 5♥ 5♣ 2♠','9♠ 9♥ 9♣ K♠ 2♥','9♠ 8♥ 7♣ 6♦ 5♠','A♣ Q♣ 7♣ 6♣ 4♣','K♦ K♠ K♣ 7♥ 7♦','J♠ J♦ J♣ J♥ 3♦','T♥ 9♥ 8♥ 7♥ 6♥']
 const sample=str=>str.split(' ').map(x=>mini(ranks.indexOf(x[0])+13*'♠♥♣♦'.indexOf(x[1]))).join('')
 sheet('rules','玩法规则',`<div class="copy"><h3>无限注德州扑克</h3>
 <p>每人两张底牌。用手牌和公共牌中的任意五张组成最强牌型。只有你留在底池，或摊牌时你的牌最大，就能赢得相应底池。</p>
 <h3>从强到弱</h3><div class="rankings">${hands.map((str,i)=>`<div><b>${categories[i]}</b><span>${sample(str)}</span></div>`).reverse().join('')}</div>
 <p>A 可以在 A–5 顺子中作 1。皇家同花顺是 A 高同花顺。相同牌型先比组成牌型的点数，再比踢脚牌，五张完全相同则平分。花色没有大小之分。</p>
 <h3>顺序和下注</h3><p>D 是庄位。小盲 SB、大盲 BB 强制下注，翻牌前由大盲左边的玩家先行动。后续翻牌 3 张、转牌 1 张、河牌 1 张，各轮从庄位左边仍能行动的人开始。单挑时庄位兼小盲。</p>
 <p>无需补筹码时可以过牌。面对下注可以弃牌、跟注或合法加注。加注金额是本轮投入的总数，最小加注幅度取上次完整加注的幅度。全下可以不足一个完整加注，此时此前行动的玩家可能无法再加注。</p>
 <p>全下只参与自己能覆盖的底池。更多投入另成边池，未被匹配的超额筹码退回。平分时多出的筹码按庄位左起顺序分配。</p>
 <h3>训练设置</h3><p>金额均为虚拟筹码。现金桌固定盲注，输光可重新买入。锦标赛按设定手数升盲，倍率依次为 1、1.5、2、3、4、6…，取整后小盲为大盲的一半。输光即淘汰。</p>
 <p>右上角可切换深浅色和行动速度。每手结束可看本手复盘，结束本场可查对手性格、底牌与诈唬。进行中的牌桌只保留在当前页面。</p>
 <h3>读心复盘</h3><p>整场结束后，从对手档案或逐手记录进入。A 层根据交手频率调整，B 层结合位置、牌面和下注尺度推断，C 层还会猜测你在怎样回应它的打法。判断可以出错。切换模型可以看同一个决定在不同记忆条件下的概率。</p>
 <h3>Agent 如何学习</h3><p>每位对手只观察同桌的公开行为。它会区分你对它的下注和对其他人的下注，例如你是否常在它持续下注后弃牌。只有正常摊牌才能提供牌力信息。样本少时调整较小，调整有上限。连续失利可能引起短暂情绪波动，换桌时恢复。</p>
 <p>「单场记忆」仅限本场。另两种模式共用本机的交手统计。「永久记忆」同等看待每次交手，「渐进遗忘」每同桌 40 手将旧观察的权重减半。记忆在每手结算时更新，刷新网页后仍能使用长期记忆。</p>
 <p>「复盘记录」中可以关闭复盘保存，或分别清除复盘和记忆。两项都保存在当前浏览器中，同一浏览器资料下的使用者会共用这些记录。</p>
 ${btn('matrix',icon('grid')+'起手牌表','soft wide')}</div>`)
}
function storagePanel(){
 const size=occupied('history'),mem=occupied('memory')+occupied('rivalMemory')
 const lab=modeKeys.reduce((n,k)=>n+occupied('lab.'+k),0)
 const hasMemory=mem||rivalBank.some(Boolean)||permanent.some(Boolean)||localBank.some(Boolean)||heat.some(Boolean)
 const full=size>=historyLimit
 return `<div class="local-panel">
 <div class="local-line"><div><strong>本机复盘</strong><span>${bytes(size)} / 1 MB · 估算</span></div>
 ${btn('clear-history','清除复盘记录','erase',size||temporary?'':'disabled')}</div>
 <div class="capacity ${full?'at-limit':''}"><i style="width:${Math.min(100,size*100/historyLimit)}%"></i></div>
 <div class="local-switch">保存新复盘 ${toggle('save-history',prefs.saveHistory,'保存新复盘')}</div>
 <div class="local-line agent-line"><div><strong>Agent 记忆</strong><span>含宿敌 · 本机 ${bytes(mem)}</span></div>
 ${btn('clear-memory','清除 Agent 记忆','erase',hasMemory?'':'disabled')}</div>
 <div class="local-line agent-line"><div><strong>模式进度</strong><span>本机 ${bytes(lab)}</span></div>${btn('reset-progress','清除模式进度','erase',lab||volatile.size?'':'disabled')}</div>
 </div>
 ${storeMessage?`<div class="storage-note">${storeMessage}</div>`:''}
 ${memoryVolatile?'<div class="storage-note">浏览器限制了存储，记忆目前只在本页更新。</div>':''}
 <p class="note">复盘、记忆与模式进度独立保存在当前浏览器。新复盘超过上限时只临时保留最近一场，已有记录不受影响。可在「新牌局」切换记忆模式。</p>`
}
function confirmErase(kind){
 const memory=kind==='memory'
 const what=memory?'清除 Agent 记忆':'清除复盘记录'
 const detail=memory?
 '所有对手都会忘记与你交手的统计，包括宿敌记忆，本场的临时记忆也将重置。保留复盘和固定性格。此后只从新结算的手牌学习。':
 '将移除本浏览器里已结束的复盘记录，包括临时复盘。保留 Agent 的长期记忆。'+(session.ended?'当前已结束的牌桌会回到新桌。':'正在进行的训练仍可继续。')
 sheet('erase',what,`<p class="copy">${detail}</p><p class="note">清除后无法恢复。</p>
 <div class="pair">${btn('back','取消','soft')}${btn('erase-'+kind,'确认清除','erase-confirm')}</div>`,'small','history')
}
function performErase(kind){
 const ok=forget(kind)
 if(page==='rivalry')go('rivalry')
 history()
 const result=ok?(kind==='memory'?'Agent 记忆已重置，复盘记录保留。':'复盘记录已清除，Agent 记忆保留。'):'浏览器阻止了清除，无法确认本机记录已移除。'
 dialog.querySelector('.sheet-body').insertAdjacentHTML('afterbegin',`<div role="status" class="${ok?'storage-ok':'storage-note'}">${result}</div>`)
}
function adaptationReport(s,i,p){
 const result=s.adjustments?.[i]
 if(!result)return ''
 const list=result.shifts.map(([key,d])=>{
  const param=Bots.params.find(x=>x.key===key)
  if(!param||!Number.isFinite(d))return ''
  const value=p[key]
  return `<div class="shift"><span>${param.label}</span><b>${pct(value)} → ${pct(value+d/1000)}</b><strong>${d>0?'+':''}${(d/10).toFixed(1)}</strong></div>`
 }).join('')
 return `<h3>对你的适应</h3><div class="adapt-box">
 <b>${memoryNames[s.memory]} · 观察 ${fmt(result.hands)} 手</b>
 ${list?`<p>单挑时变化最大的通用倾向，按本场结束时的记忆估计。右侧为百分点变化。</p>${list}`:'<p>通用倾向还没有明显变化。</p>'}
 </div><p class="note">多人底池中调整幅度会减小，你弃牌后停止针对你的调整。这里保留当时的结果，不包含短期情绪变化。</p>`
}

function history(){
 refreshList()
 const entries=past.map((s,i)=>btn('archive',`<div><strong>${mode(s)} · ${s.count} 人${s===temporary?' · 临时':''}</strong><span>${relativeTime(s.ended)} · ${s.hands.length} 手</span></div><b class="${balance(s)<0?'neg':'pos'}">${plus(balance(s))}</b>${icon('right')}`,'listrow',`data-i="${i}"`)).join('')
 sheet('history','复盘记录',`${storagePanel()}${!session.ended?`<h3>本场已完成 ${session.hands.length} 手</h3>${session.hands.length?handList(session):'<p class="note">每手结束后，可以回看你的决策和正常摊牌信息。</p>'}`:''}
 <h3>已结束的牌局</h3>${entries||'<p class="note">暂无已结束的牌局。</p>'}`)
}
function handList(s){
 return s.hands.map((x,i)=>btn('review',`<b>第 ${x.number} 手</b><span class="rowcards">${x.players[0].hole.map(mini).join('')||'观战'}</span><span class="muted">${x.showdown?'摊牌':streets[x.street]}</span><b class="${net(x)<0?'neg':'pos'}">${plus(net(x))}</b>${icon('right',16)}`,'listrow',`data-i="${i}"`)).reverse().join('')
}
function winnersFinal(s){return s.hands.at(-1).players.find(p=>p.stack>0)?.seat}
function summary(s){
 reviewS=s
 const stat=balance(s),final=s.tourney&&s.hands.at(-1).players.filter(p=>p.stack).length===1
 sheet('summary','整场复盘',`<div class="rangehead"><strong>${mode(s)} · ${s.count} 人 · ${s.hands.length} 手</strong><strong class="${stat<0?'neg':'pos'}">净变化 ${plus(stat)}</strong></div>
 <p class="note">${relativeTime(s.ended)}${final?'　冠军 '+who(s,winnersFinal(s),true):''}</p>
 ${s.notice?`<div class="storage-note">${s.notice}</div>`:''}
 ${duelSummary(s)}
 ${mindLink(s)}
 <h3>对手档案</h3><div class="profiles">${s.ids.slice(1).map((id,j)=>{
 const i=j+1,p=s.profiles?.[i]||Bots.profiles[id]
 return btn('profile',`${av(s,i,true)}<div><strong>${s.anon?i+' 号 · ':''}${p.name}</strong><span>${s.mindVersion?Learning.tier(id)+' · ':''}${p.style}</span></div>${icon('right',14)}`,'prof',`data-i="${i}"`)
 }).join('')}</div><h3>逐手复盘</h3>${handList(s)}`,'','history')
}
function profile(i){
 const s=reviewS,p=s.profiles?.[i]||Bots.profiles[s.ids[i]]
 profileSeat=i
 const rounds=s.hands.filter(x=>!x.players[i].out), actions=x=>x.log.filter(a=>a.seat===i)
 const vpip=rounds.filter(x=>actions(x).some(a=>!a.street&&['call','raise'].includes(a.type))).length
 const pfr=rounds.filter(x=>actions(x).some(a=>!a.street&&a.type==='raise')).length
 const bluffs=rounds.filter(x=>actions(x).some(a=>a.note?.bluff))
 sheet('profile','对手档案',`<div class="bio">${av(s,i,true)}<div><strong>${p.name}　${p.style}</strong><p>${p.description}</p></div></div>
 ${s.mindVersion?mindBio(s.ids[i])+mindLink(s,i):''}
 <h3>本场表现 · ${rounds.length} 手</h3><p class="copy">自愿入池 VPIP ${pct(vpip/rounds.length)}　翻牌前加注 PFR ${pct(pfr/rounds.length)}<br>有诈唬或半诈唬的手数 ${bluffs.length}　净变化 ${plus(balance(s,i))}</p>
 ${bluffs.map(x=>btn('bluffHand','第 '+x.number+' 手','soft inline',`data-i="${x.number-1}"`)).join('')}
 ${adaptationReport(s,i,p)}
 <h3>固定行为参数</h3><p class="note">数值表示决策倾向或特定机会下的触发概率。实际频率受牌力、位置和下注压力影响。</p>
 ${Bots.params.filter(a=>Number.isFinite(p[a.key])).map(a=>meter(a.label,p[a.key],a.detail)).join('')}`,'','summary')
}
function review(s,index,from){
 reviewS=s;reviewAt=index
 const x=index<0?h:s.hands[index],complete=x.status==='done',full=complete&&!!s.ended
 const title=complete?'第 '+x.number+' 手复盘':'本手行动记录'
 const person=i=>who(s,i,full)+(s.anon&&full&&i?' · '+i+' 号':'')
 const visibleSeats=x.players.filter(p=>!p.out&&showCards(x,p.seat,full))
 const holes=visibleSeats.map(p=>`<div class="reveal">${av(s,p.seat,full)}<b>${person(p.seat)}</b><span>${p.hole.map(mini).join('')}</span><span class="muted">${p.folded?'弃牌':x.scores[p.seat]!==null?Cards.name(x.scores[p.seat]):''}</span>${complete?`<strong class="${net(x,p.seat)<0?'neg':'pos'}">${plus(net(x,p.seat))}</strong>`:''}</div>`).join('')
 const best=complete&&x.showdown&&x.best?`<div class="best"><b>摊牌时的最佳五张</b>${visibleSeats.filter(p=>!p.folded).map(p=>`<div class="${x.payouts[p.seat]?'takes':''}"><span>${person(p.seat)}</span><span>${x.best[p.seat].map(mini).join('')}</span>${x.payouts[p.seat]?icon('award',16):''}</div>`).join('')}</div>`:''
 let rounds=''
 for(let st=0;st<=x.street;st++){
  rounds+=`<h3 class="street-title">${streets[st]} ${x.board.slice(0,[0,3,4,5][st]).map(mini).join('')}</h3>`
  for(const a of x.log.filter(a=>a.street===st)){
   rounds+=`<div class="replay"><span>${person(a.seat)}</span><b>${moveText(a)}</b></div>`
   if(a.seat===0&&complete&&!['sb','bb'].includes(a.type))rounds+=btn('whatif','如果重来'+icon('arrow',14),'pl-retry','data-pos="'+x.log.indexOf(a)+'"')
   if(a.seat===0&&complete&&a.note){
    const [name,text]=feedback(a)
    rounds+=`<div class="analysis"><strong>${name}</strong><div>权益 ${pct(a.note.eq)} · ${a.note.n} 位对手 · 底池 ${fmt(a.note.pot)}${a.note.pay?' · 跟注门槛 '+pct(a.note.odds):''}</div><p>${text}</p></div>`
   }else if(full&&a.note?.reason){
    rounds+=`<div class="explain">${a.note.bluff?'<b>诈唬</b> ':''}${a.note.reason}
     ${a.note.m?btn('mind','读心复盘'+icon('right',13),'mind-inline',`data-i="${index}" data-pos="${x.log.indexOf(a)}"`):''}</div>`
   }
  }
 }
 const result=complete?`<div class="note">${x.pots.map((p,i)=>(i?'边池 '+i:'主池')+' '+fmt(p.amount)+' → '+p.winners.map(person).join('、')).join('<br>')}${x.refunds.map((n,i)=>n?'<br>退回 '+person(i)+' 未被跟注的 '+fmt(n):'').join('')}</div>`:''
 sheet('review',title,`<div class="rangehead"><strong>${x.board.map(mini).join('')||'尚无公共牌'}</strong><b>底池 ${fmt(x.pot)}</b></div>
 ${holes}${result}${best}<p class="note">${full?'整场已结束，已解锁底牌和对手决策。':'只显示你的底牌和正常摊牌信息。'}${complete?'权益基于行动当时的可见牌面和随机对手。':''}</p>${rounds}`,'',from)
}



// Only a finished session exposes decisions. Keep the hand that launched
// the inspector separate from the currently selected decision.
let mindReturn='',mindSelection=null
const layerNames=['原始性格','交手记忆','心理博弈']
const tierNames={A:'经验型',B:'推断型',C:'心理博弈型'}
function mindBio(id){
 const roles=[
  '结合你的位置和加注频率，调整起手牌范围。',
  '喜欢跟到摊牌，看到你频繁进攻时会更愿意跟注。',
  '习惯主动施压，连续失利后更容易改变打法。',
  '谨慎挑牌，观察到你频繁再加注后会调整防守。',
  '留意你在哪一轮退让，调整持续下注的频率。',
  '留意自己的形象，调整慢打与过牌加注的时机。',
  '比较你对它和对同桌的反应，判断你是否改变了跟注、反加或弃牌的习惯。',
  '格外留意你在后位加注，调整对偷盲的防守。',
  '偏好冒险，结合你面对下注的反应调整施压。',
  '观察你对大小注的反应，减少下注尺度透露的牌力信息。'
 ]
 const t=Learning.tier(id)
 return `<p class="mind-bio"><b>${t} · ${tierNames[t]}</b>　${roles[id]}</p>`
}
function mindLink(s,seat){
 if(s?.ended&&s.mindVersion===3){
  // Compare the frozen action probabilities with/without observations of
  // other bettors. Never infer a change from a different hand or opponent.
  let hits=0,first,peak=0,spot
  s.hands.forEach((h,i)=>h.log.forEach((a,pos)=>{
   if(seat&&a.seat!==seat)return
   const effect=a.note?.m?.g?.effect
   if(!effect)return
   const gap=Math.abs(effect[1]-effect[2])
   if(gap<10)return
   hits++
   first??=h.number
   if(gap>peak){peak=gap;spot={i,pos,a}}
  }))
  if(spot){
   const {i,pos,a}=spot
   return btn('mind',`${icon('eye',23)}<span><strong>读心复盘 · 同桌观察</strong>
    <small>从第 ${fmt(+first)} 手起，共 ${hits} 处行动或金额的概率变化达到 1 个百分点。</small>
    <small>最大变化　${who(s,a.seat,true)} · 第 ${s.hands[i].number} 手 · ${peak/10} 个百分点</small></span>${icon('right',17)}`,'mind-link',`data-i="${i}" data-pos="${pos}"`)
  }
 }
 const pick=Mind.highlight(s,seat)
 if(!pick)return s.mindVersion?'<p class="note">还没有可对照的对手决策。</p>':''
 const {index,pos,a}=pick
 return btn('mind',`${icon('eye',23)}<span><strong>读心复盘</strong><small>${who(s,a.seat,true)} · 第 ${s.hands[index].number} 手 · ${streets[a.street]} · ${moveText(a)}</small></span>${icon('right',17)}`,'mind-link',`data-i="${index}" data-pos="${pos}"`)
}
function mindSheet(index,pos,from){
 const s=reviewS
 if(!session.ended||!s?.ended||!s.mindVersion)return
 const x=s.hands[index],a=x?.log[pos],m=a?.note?.m
 if(!m||x.status!=='done')return
 const id=s.ids[a.seat],name=who(s,a.seat,true),t=Learning.tier(id)
 const last=m.s.length-1
 const choices=[]
 s.hands.forEach((hand,i)=>hand.log.forEach((action,j)=>{
  if(action.seat===a.seat && action.note?.m)choices.push([i,j])
 }))
 const at=choices.findIndex(([i,j])=>i===index&&j===pos)
 const step=(n,txt)=>btn('mind-step',txt,'mind-step',choices[n]?`data-i="${choices[n][0]}" data-pos="${choices[n][1]}"`:'disabled')
 const community=x.board.slice(0,[0,3,4,5][a.street])
 const hand=x.players[a.seat].hole
 mindSelection={m,a,name,last}
 sheet('mind','读心复盘',`<div class="mind-nav">${step(at-1,'上一处')}<span>${name} 的决策 · ${at+1} / ${choices.length}</span>${step(at+1,'下一处')}</div>
  <section class="mind-spot">
   <div class="mind-seat">${av(s,a.seat,true)}<div><b>${name} · ${t} 层</b><small>第 ${x.number} 手 · ${streets[a.street]} · 行动前底池 ${fmt(m.p)}</small></div><div>${hand.map(mini).join('')}</div></div>
   ${community.length?`<div class="mind-board">公共牌　${community.map(mini).join('')}</div>`:''}
   <div class="mind-why"><strong>${moveText(a)}${a.note.bluff?' · 诈唬':''}</strong>　${a.note.reason}</div>
  </section>
  <div class="mind-tabs" role="group" aria-label="对照决策模型">${m.s.map((_,i)=>btn('mind-layer',layerNames[i],'',`data-i="${i}"`)).join('')}</div>
  <div class="mind-panel" aria-live="polite"></div>
  <p class="note">同一局面、牌力估算和情绪，切换记忆条件。实际采用「${layerNames[last]}」。概率精度为 0.1%，极低概率可能显示为 0。</p>`,'',from)
 switchMind(last)
}
// A single direction needs at least 3:1 weight against the alternatives
// before review calls it a clear shift. Preserve legacy review semantics.
function clearShift(m){
 return !!m.g?.z&&(!m.g.sources||m.w?.slice(1).some(x=>x>=750))
}
// Only consult the frozen decision. The reference price can differ from
// the chosen action, including when the agent decided to check.
function responseReview(m,name,level,fmtP,bar){
 const g=m.g
 const moves=['弃牌','跟注','反加']
 const grid=(heading,rows)=>`<table class="mind-grid">
   <thead><tr><th scope="col">${heading}</th>${moves.map(key=>`<th scope="col">${key}</th>`).join('')}</tr></thead>
   <tbody>${rows.map(([label,values,count,accent])=>`<tr${accent?' class="mind-current"':''}>
   <th scope="row">${label}${count==null?'':`<small>${g.sources?+count+' 手':'有效 '+(+count)+' 次'}</small>`}</th>
   ${values.map(v=>`<td>${fmtP(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
 let forecast=''
 if(g.x){
  const rows=[['交手记忆',g.x[0]]]
  if(level===2)rows.push(['心理博弈',g.x[1],null,true])
  forecast=`<section class="mind-data"><b>若 ${name} ${m.r?'加注到':'下注'} ${fmt(+g.t)}，你会怎么做？</b>
   ${grid('预测模型',rows)}${g.j?'':'<p>这个金额下，你只能弃牌或跟注。</p>'}</section>`
 }
 if(level!==2)return forecast
 const band=g.pool?'各档合并':['半池及以下档','四分之三池档','满池及以上档'][g.k]
 let source=''
 if(g.sources){
  const [direct,peers]=g.sources
  const title=m.d?'同桌观察':'直接交锋'
  let detail=direct?'':'这些记录中还没有直接交锋，先参考你对其他人的反应。'
  if(peers&&direct)detail='先参考你的整体习惯，再结合你对它的反应。'
  if(!peers)detail=m.d?'跨档汇总里没有单独计入的同桌手数。分档预测仍会参考同一手或较早保存的同桌回应。':'目前只参考你对它的反应。'
  let effect=''
  if(g.effect){
   const [i,base,actual]=g.effect
   const move=i>0?(m.r?'加注到 ':'下注 ')+fmt(+i):['弃牌',m.c?'跟注':'过牌',m.r?'加注':'下注'][-i]
   effect=`<p>只去掉同桌观察，${name} 的${move}概率为 <b>${fmtP(base)}</b>。加入后为 <b>${fmtP(actual)}</b>。</p>`
  }else if(m.d)effect='<p>单独去掉同桌观察，显示的行动概率没有明显变化。</p>'
  source=`<section class="mind-data mind-source"><b>${title}</b>
   <div class="mind-counts"><span>你对 ${name}　<b>${+direct} 手</b></span><span>你对其他人　<b>${+peers} 手</b></span></div>
   <p>${detail}</p>${effect}<p class="mind-caption">上方手数按各档合并，只计近期窗口，一手优先计入直接交锋。判断转变时还会参考更早的汇总。</p></section>`
 }
 const rows=[['对它 · 此前',g.h,g.b],['对它 · 中间',g.returned?.r,g.returned?.n],['对它 · 近期',g.r,g.n,true],['对同桌 · 近期',g.p,g.u]]
   .filter(([,values])=>values)
 let comparison=''
 if(g.returned&&g.r&&g.h){
  const delta=g.returned.r.map((x,i)=>Math.abs(x-(g.h[i]+g.r[i])/2))
  const i=delta.indexOf(Math.max(...delta))
  comparison=`面对 ${name} 时，你的${moves[i]}占比从 ${fmtP(g.h[i])} 变为 ${fmtP(g.returned.r[i])}，近期为 ${fmtP(g.r[i])}。它降低了中间这段打法对预测的影响。`
 }else if(g.r&&g.h){
  const diff=g.r.map((x,i)=>x-g.h[i])
  const i=diff.reduce((best,x,i)=>Math.abs(x)>Math.abs(diff[best])?i:best,0)
  if(diff[i])comparison=`面对 ${name} 时，你的${moves[i]}占比从 ${fmtP(g.h[i])} ${diff[i]>0?'升至':'降至'} ${fmtP(g.r[i])}。`
 }else if(g.r)comparison='此前的记录还不足以和近期比较。'
 else comparison=g.sources?'':'近期还没有你对它的同档回应。'
 const image=m.o[2]
 const pressure=Math.abs(image)<5?'接近平时':image>0?'比平时更主动':'比平时更谨慎'
 const views=['你沿用惯常打法','你更多地跟注','你更多地反加','你对同桌也改变了打法','你更多地弃牌']
 const top=m.w.indexOf(Math.max(...m.w))
 const confirmed=clearShift(m)
 const read=top===3&&(confirmed||!g.sources)?'它发现你对其他人的回应也出现相似变化，因此降低了对单独反制的判断。':
  top&&confirmed?'它目前更倾向于「'+views[top]+'」。':''
 const hypotheses=m.w?.length===views.length?`<details class="mind-sizes">
   <summary>五种解释的相对权重</summary>
   <p>${name} 估计自己在你眼里${pressure}。它会综合考虑这些解释。</p>
   ${views.map((label,i)=>bar(label,m.w[i])).join('')}</details>`:''
 const caption=g.sources?'只看当时有权反加的回应。表中显示窗口内的原始占比，预测会结合样本量、下注大小和记忆模式。':'只统计可反加的同档回应，每手至多计一次。强度反映样本量和变化幅度。'
 return `${source}${forecast}<section class="mind-data">
   <div class="mind-signal"><b>${g.returned?'更接近原来的打法':confirmed?'观察到明显转变':'尚未确认打法转变'}</b><span>证据强度 ${+g.c} / 100</span></div>
   ${comparison||read?`<p>${comparison}${read}</p>`:''}
   ${rows.length?grid(band,rows):''}
   <p class="mind-caption">${caption}${g.p?'':'暂缺同桌对照，难以判断你是否只针对它。'}</p>
   ${hypotheses}</section>`
}
function switchMind(level){
 if(!mindSelection||!session.ended||!reviewS?.ended)return
 const {m,a,name,last}=mindSelection
 if(!Number.isInteger(level)||level<0||level>last)return
 dialog.querySelectorAll('[data-do="mind-layer"]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===level)))
 const selected=Mind.row(m,level),prior=Mind.row(m,Math.max(0,level-1))
 const fmtP=n=>+(n/10).toFixed(1)+'%'
 const groups=r=>[r[0],r[1],1000-r[0]-r[1]]
 const now=groups(selected),previous=groups(prior)
 const keys=['弃牌',m.c?'跟注':'过牌',m.r?'加注':'下注']
 const bar=(label,n)=>`<div class="mind-bar"><span>${label}</span><i><i style="width:${n/10}%"></i></i><b>${fmtP(n)}</b></div>`
 const actions=keys.map((k,i)=>i===0&&!m.c||i===2&&!m.t.length?'':bar(k,now[i])).join('')
 const sizes=m.t.map((to,i)=>bar((m.r?'到 ':'')+fmt(to),selected[i+2])).join('')
 const diff=now.map((x,i)=>x-previous[i])
 const main=diff.reduce((best,x,i)=>Math.abs(x)>Math.abs(diff[best])?i:best,0)
 let explain='只考虑原有性格、当前牌局和短期情绪。'
 if(level){
  const prefix=level===1?'加入交手记忆':m.g?'结合你对相近下注的回应':'加入心理推断'
  if(!m.o)explain='你已弃牌、全下或离桌，这次决策没有针对你的调整。'
  else if(diff[main])explain=`${prefix}后，${keys[main]}概率从 ${fmtP(previous[main])} 变成 ${fmtP(now[main])}。`
  else if(Mind.change(m,level)){
   const shifts=m.t.map((_,i)=>selected[i+2]-prior[i+2])
   const i=shifts.reduce((best,x,i)=>Math.abs(x)>Math.abs(shifts[best])?i:best,0)
   explain=`${prefix}后，${keys[2]}总概率不变，${m.r?'加注到':'下注'} ${fmt(m.t[i])} 的概率从 ${fmtP(prior[i+2])} 变成 ${fmtP(selected[i+2])}。`
  }
  else if(level===2&&!a.street)explain='翻牌前根据性格和交手记忆决策。心理博弈从翻牌圈开始。'
  else explain=prefix+'后，这次决策的概率没有明显变化。'
 }
 let observations=''
 if(m.o&&level){
  const [n,folds,image]=m.o,condition=a.street?'翻牌后下注或加注':'翻牌前再加注（3-bet）'
  const counts=n?`面对 ${name} 的${condition}，${reviewS.memory===2?'你弃牌的加权次数为 '+folds/10+'，加权回应次数为 '+n/10:'你在 '+n/10+' 次回应中弃牌 '+folds/10+' 次'}。`:`还没观察到你如何应对它的${condition}。`
  const fold=m.f&&!m.g?`<p>假设施压半池，预计你弃牌 <b>${fmtP(m.f[level-1])}</b>。</p>`:''
  const memory=`<div class="mind-data"><b>当时的交手记忆</b><p>${counts}</p>${fold}</div>`
  observations=m.g?responseReview(m,name,level,fmtP,bar)+memory:memory
  if(level===2&&a.street&&!m.g){
   const signals=['你沿用原来的习惯','你在抓它的诈唬','你在攻击它的谨慎','你对其他人也改变了打法']
   const pressure=Math.abs(image)<5?'接近平时':image>0?'比平时更主动':'比平时更谨慎'
   const enough=m.w?.length===4
   observations+=`<div class="mind-data"><b>${name} 怎样理解你的反应</b>
    ${enough?`<p>它估计自己最近在你眼里${pressure}。以下是四种解释的相对权重。</p>${signals.map((label,i)=>bar(label,m.w[i])).join('')}${m.d?'':'<p>尚未观察到你对其他人的回应，第四种解释暂时沿用第一种预测。</p>'}`:'<p>可用的回应还太少，本次沿用交手记忆。</p>'}</div>`
  }
 }
 $('.mind-panel').innerHTML=`<p class="mind-change">${explain}</p><div class="mind-chart">${actions}</div>
  ${sizes?`<details class="mind-sizes"><summary>${keys[2]}金额分布</summary>${sizes}</details>`:''}${observations}`
}

// events
let unlockId=-1
function routeBack(){
 const dest=closeTarget
 if(dest==='rules')rules()
 else if(dest==='history')history()
 else if(dest==='summary')summary(reviewS)
 else if(dest==='profile')profile(profileSeat)
 else if(dest==='review')review(reviewS,reviewAt,mindReturn)
 else if(dest==='details')details()
 else closeSheet()
}
function inputAction(action,data){
 if(finishing)return
 const i=Number(data.i)
 switch(action){
  case 'close':closeSheet();break
  case 'back':routeBack();break
  case 'lobby':go('home');break
  case 'table':session.ended&&page!=='table'?create({...base,memory:prefs.memory},true):go('table');break
  case 'mode':go(data.key);break
  case 'studio-back':ui.back();break
  case 'duel':startDuel(i);break
  case 'accept-duel':startDuel(i,true);break
  case 'whatif':
   if(dialogView==='review'&&reviewAt>=0)go('whatif',{s:reviewS,index:reviewAt,action:+data.pos,from:closeTarget})
   break
  case 'reset-progress':
   sheet('reset-progress','清除模式进度',`<p class="copy">移除学院进度、侦探成绩、宿敌战绩和每日挑战的首答记录。保留复盘和对手记忆。清除后无法恢复。</p>
    <div class="pair">${btn('back','取消','soft')}${btn('erase-progress','确认清除','erase-confirm')}</div>`,'small','history')
   break
  case 'erase-progress':{
   const ok=modeKeys.map(k=>removeLocal('lab.'+k)).every(Boolean)
   volatile.clear()
   if(page!=='table')go('home')
   history()
   toast(ok?'模式进度已重置':'浏览器阻止了清除')
   break
  }
  case 'audio':prefs.sound=!prefs.sound;savePrefs('sound');sound('turn');renderTop();toast(prefs.sound?'音效已开启':'音效已关闭');break
  case 'speed':prefs.speed=({1:2,2:4,4:0.5,0.5:1})[prefs.speed]||1;savePrefs('speed');renderTop();resume();toast('对手行动速度 '+prefs.speed+'×');break
  case 'theme':Room.toggle(prefs);savePrefs('dark');renderTop();$('#top [data-do="theme"]')?.focus({preventScroll:true});break
  case 'coach':prefs.coach=!prefs.coach;savePrefs('coach');renderCoach();Room.coach();break
  case 'anon':session.anon=!session.anon;render();toast(session.anon?'已隐藏对手的名字和头像':'已显示对手的名字和头像');break
  case 'setup':{
   const {tourney,count,bb,depth,interval,anon}=session
   const memory=!h||session.rivalry?prefs.memory:session.memory
   draft={tourney,count,bb,depth,interval,anon,memory,custom:false,selected:[]};config();break
  }
  case 'choose':{
   const k=data.key
   draft[k]=JSON.parse(data.value)
   if(k==='count')draft.selected=draft.selected.slice(0,draft.count-1)
   config();break
  }
  case 'pick':{
   const id=Number(data.id),list=draft.selected
   if(list.includes(id))list.splice(list.indexOf(id),1)
   else if(list.length<draft.count-1)list.push(id)
   else list.splice(0,1,id)
   config();break
  }
  case 'create':{
   if(!draft.custom)draft.selected=[]
   if(draft.custom&&draft.count!==draft.selected.length+1)return
   archive()
   prefs.memory=draft.memory;savePrefs('memory')
   closeSheet();create(draft)
   if(storeMessage)toast(storeMessage)
   break
  }
  case 'exit':promptExit();break
  case 'end':archive();closeSheet();render();if(session.hands.length)summary(session);break
  case 'cost':showCost();break
  case 'matrix':matrix(true,dialog.open?dialogView:'');break
  case 'cell':tableCell=data.key;matrix(false,closeTarget);break
  case 'details':details();break
  case 'rules':rules();break
  case 'history':history();break
  case 'save-history':
   prefs.saveHistory=!prefs.saveHistory
   if(!savePrefs('saveHistory'))storeMessage='设置仅在当前页面有效。'
   history();break
  case 'clear-history':confirmErase('history');break
  case 'clear-memory':confirmErase('memory');break
  case 'erase-history':performErase('history');break
  case 'erase-memory':performErase('memory');break
  case 'log':review(session,h.status==='done'?h.number-1:-1,'');break
  case 'report':summary(session);break
  case 'last':review(session,h.number-1,'');break
  case 'archive':
   if(session.ended)summary(past[i])
   else{
    unlockId=i
    sheet('unlock','查看整场复盘',`<p class="copy">完整档案会揭示对手性格。要查看这场记录，请先结束当前训练。</p><p class="note">${reasonForEnd()}</p><div class="pair">${btn('close','继续游戏','soft')}${btn('unlock','结束本场并查看','primary')}</div>`,'small','history')
   }
   break
  case 'unlock':{
   const chosen=past[unlockId]
   archive()
   if(page==='table')render()
   else if(page==='home'||page==='rivalry')go(page)
   else renderTop()
   summary(chosen)
   break
  }
  case 'profile':profile(i);break
  case 'mind':
   if(dialogView==='review')mindReturn=closeTarget
   if(['summary','profile','review'].includes(dialogView))mindSheet(i,+data.pos,dialogView)
   break
  case 'mind-step':if(dialogView==='mind')mindSheet(i,+data.pos,closeTarget);break
  case 'mind-layer':if(dialogView==='mind')switchMind(i);break
  case 'review':review(dialogView==='history'?session:reviewS,i,dialogView);break
  case 'bluffHand':review(reviewS,i,'profile');break
  case 'fast':fast=!fast;renderControls();resume();break
  case 'next':if(h.status==='done'&&!session.ended)newHand();break
  case 'finish':finishTournament();break
  case 'minus':changeStake(stake-Math.max(1,Math.floor(h.big/2)));break
  case 'plus':changeStake(stake+Math.max(1,Math.floor(h.big/2)));break
  case 'preset':changeStake(+data.to,false,[...document.querySelectorAll('.preset')].find(el=>el.dataset===data));break
  case 'fold':case 'call':case 'raise':{
   if(h.actor!==0||session.ended||h.status!=='acting')return
   const l=Dealer.legal(h)
   if(action==='fold'&&!l.canFold||action==='raise'&&!l.canRaise)return
   move({type:action==='call'&&!l.call?'check':action,to:stake})
   fast=false;refresh();break
  }
 }
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]')
 if(target&&!target.disabled)inputAction(target.dataset.do,target.dataset)
})
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSheet()}})
dialog.addEventListener('cancel',e=>{e.preventDefault();routeBack()})
document.addEventListener('input',e=>{
 if(e.target.id==='sizer')changeStake(e.target.value)
 if(e.target.id==='stake'){e.target.value=e.target.value.replace(/\D/g,'');changeStake(e.target.value,true)}
})
document.addEventListener('change',e=>{
 if(e.target.id==='opponents'){tableN=+e.target.value;matrix(false,closeTarget)}
 if(e.target.id==='stake')changeStake(e.target.value)
})
document.addEventListener('keydown',e=>{if(e.target.id==='stake'&&e.key==='Enter')e.target.blur()})
window.addEventListener('beforeunload',e=>{
 if(!session.ended&&(acted()||session.hands.length)){e.preventDefault();e.returnValue=true}
})
// Other open tabs should not restore stale observations or saved hands.
window.addEventListener('storage',event=>{
 if(event.key===prefix+'rivalMemory'||event.key===null){
  rivalBank=Learning.clean(readLocal('rivalMemory',[]))
  rivalVolatile=false
  if(page==='rivalry'&&!dialog.open)go(page)
 }
 if(event.key===prefix+'memory'||event.key===null){
  permanent=Learning.clean(readLocal('memory',[]))
  memoryVolatile=false
  if(!event.newValue)resetLocalLearning()
 }else if(event.key===prefix+'settings'){
  const next=readLocal('settings',{})||{}
  prefs.saveHistory=next.saveHistory!==false
  if(prefs.dark!==!!next.dark){prefs.dark=!!next.dark;Room.init(prefs);renderTop()}
  if([0,1,2].includes(next.memory))prefs.memory=next.memory
 }
 if(event.key===prefix+'history'||event.key===null){
  if(!event.newValue){
   retireReplays()
   if(['summary','review','profile','mind','unlock'].includes(dialogView)){history();return}
  }
  if(dialogView==='unlock'){history();return}
 }
 if(event.key?.startsWith(prefix+'lab.')||event.key===null){
  if(!event.newValue)volatile.clear()
  if(!dialog.open&&(page==='home'||page==='rivalry'||!event.newValue&&['detective','academy','challenge'].includes(page)))go(page,pageName())
 }
 if(dialogView==='history'&&(event.key===null||event.key.startsWith(prefix)))history()
})
let layoutWidth
new ResizeObserver(records=>{
 const width=records[0].contentRect.width
 if(page==='table'&&h&&layoutWidth!==undefined&&(width<620)!==(layoutWidth<620))renderTable()
 layoutWidth=width
}).observe($('#arena'))
function landing(){
 const day=pageName()
 const name=location.hash.slice(1)
 go(day?'challenge':Object.hasOwn(Studio.titles,name)?name:'home',day)
}
window.addEventListener('hashchange',landing)
landing()
})();
