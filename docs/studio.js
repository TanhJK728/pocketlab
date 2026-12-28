'use strict'
const Studio=(()=>{
 const modes=[
  ['academy','学院','Academy','从第一手牌，到读懂对手。'],
  ['detective','侦探','Detective','循着行动线索，猜下一步。'],
  ['rivalry','宿敌','Rivalry','选一位对手，交锋 20 手。'],
  ['whatif','如果重来','What If','同个决定，换种打法试算。'],
  ['challenge','每日挑战','Challenge','每天五道题，和朋友比一比。']
 ]
 const titles=Object.fromEntries(modes.map(([k,c,e])=>[k,c+' · '+e]))
 const svg=(view,inside)=>'<svg aria-hidden="true" viewBox="'+view+'" fill="none" stroke="#233c36" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+inside+'</svg>'
 function art(key){
  const symbols={
   academy:'<path d="M21 62q-6-4 0-10l30-7 25 7v14l-33 9-22-7z" fill="#ffe3a1"/><path d="M22 55q-8 6 0 10l21 6 33-9V51L43 61z" fill="#fffcdf"/><path d="M29 31v15q21 19 42 0V31" fill="#249e7a"/><path d="m11 30 39-15 39 15-39 15Z" fill="#27574b"/><path d="m50 29-27 7v13"/><circle cx="23" cy="50" r="3.7" fill="#ffd057"/><path d="m21 54-3 8h10l-3-8" fill="#ffcd5c"/>',
   detective:'<g transform="rotate(-12 46 46)"><rect x="20" y="16" width="42" height="55" rx="5" fill="#fffbed"/><path d="M32 26h9m-9 7h17m-17 7h17m-17 7h9" stroke="#e28b65"/></g><path d="M67 55 84 70Q86 74 79 78L61 62" fill="#d8814e"/><circle cx="55" cy="46" r="22" fill="#ffcf69"/><circle cx="55" cy="46" r="17" fill="#e1f8f3"/><path d="M52 55h7l-2-5c13 6 9-6-2-13-12 8-13 19-2 13Z" fill="#32564f"/><path d="M43 42q1-5 7-7" stroke="white" stroke-width="3.6"/>',
   rivalry:'<g transform="rotate(-14 35 48)"><rect x="12" y="22" width="36" height="48" rx="6" fill="#ff9776"/><path d="m30 37 8 9-8 10-8-10z" fill="#fff7da"/></g><g transform="rotate(14 70 48)"><rect x="52" y="22" width="36" height="48" rx="6" fill="#c6e7fc"/><path d="M67 54h6l-1-5c11 5 8-5-2-12-10 7-11 17-2 12Z" fill="#24473e"/></g><path d="m55 13-22 31h13l-4 26 25-36H53Z" fill="#ffdc6b"/>',
   whatif:'<path d="M50 70V52q0-16-16-16H20m30 19q0-16 16-16h14" stroke-width="12"/><path d="M50 70V52q0-16-16-16H20" stroke="#70cb9b" stroke-width="7"/><path d="M50 55q0-16 16-16h14" stroke="#fff3c9" stroke-width="7"/><path d="M28 29v-7L10 36l18 14v-7" fill="#70cb9b"/><path d="M72 32v-7l18 14-18 14v-7" fill="#fff3c9"/><circle cx="50" cy="66" r="12" fill="#fff"/><path d="m45 66 5-6 5 6-5 6Z" fill="#f28264"/>',
   challenge:'<path d="M30 27H13q1 22 25 23m32-23h17q-1 22-25 23" stroke-width="5"/><path d="M45 49h10l2 18H43z" fill="#eaa655"/><path d="M27 19h46q-3 37-23 38-20 0-23-38Z" fill="#ffd66a"/><rect x="25" y="15" width="50" height="7" rx="3" fill="#fff0a4"/><path d="m50 27 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z" fill="#fff6d1" stroke-width="1.5"/><rect x="31" y="63" width="38" height="12" rx="3" fill="#518477"/><path d="M46 69h8" stroke="#ffeba0" stroke-width="4"/>'
  }
  return svg('0 0 100 88',symbols[key])
 }
 function gathering(ui){
  const animal=(id,x,y,w,angle)=>{
   const content=ui.portrait(id).replace(/^<svg[^>]*>/,'').replace('</svg>','')
   return '<g transform="translate('+x+' '+y+') scale('+w/100+') rotate('+angle+' 50 53)" stroke="none">'+content+'</g>'
  }
  const card=(x,y,r,red)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect width="53" height="73" rx="7" fill="#fff9e7"/><path d="${red?'M26 19 39 36 26 53 13 36Z':'M20 51h13l-4-10C49 51 42 29 26 19 9 30 4 51 24 41Z'}" fill="${red?'#dc664b':'#154f42'}" stroke="none"/></g>`
  function stack(x,y,color,n){
   return Array.from({length:n},(_,i)=>`<g transform="translate(${x} ${y-8*i})"><path d="M-23 0v7a23 9 0 0 0 46 0v-7Z" fill="${color}"/><ellipse rx="23" ry="9" fill="${color}"/><ellipse rx="17" ry="6" stroke="#fff3ce" stroke-dasharray="6 7" stroke-width="3"/></g>`).join('')
  }
  return svg('0 0 560 280',`<ellipse cx="288" cy="163" rx="204" ry="130" fill="#fff" opacity=".06" stroke="none"/>
    <path d="m74 74 5 14 14 5-14 5-5 14-4-14-14-5 14-5ZM466 32l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ffe69d" stroke="none"/>
    <path d="M175 49l12 13m2-24 5 15M481 122l13-11m-4 21 15-4" stroke="#b8efd8" stroke-width="4"/>
    ${animal(5,70,72,160,-12)}${animal(9,328,68,157,10)}${animal(6,169,12,200,-5)}
    <path d="M-18 287C-7 137 558 127 585 273v46H-15Z" fill="#174538" stroke-width="6"/>
    <path d="M-8 290C37 154 528 146 572 282v16H-8Z" fill="#218567" stroke="#f7d580" stroke-width="3"/>
    <path d="M28 289C85 182 486 181 539 284" stroke-dasharray="7 9" stroke="#afddad" opacity=".8"/>
    ${card(202,157,-18,false)}${card(252,140,10,true)}
    <ellipse cx="196" cy="187" rx="21" ry="15" fill="#f8ce86" transform="rotate(-12 196 187)" stroke="#352a20" stroke-width="4"/>
    <ellipse cx="315" cy="178" rx="21" ry="15" fill="#f8ce86" transform="rotate(12 315 178)" stroke="#352a20" stroke-width="4"/>
    ${stack(134,247,'#f3b34b',3)}${stack(174,257,'#e46a56',1)}${stack(376,237,'#a0cefe',5)}${stack(413,250,'#ffca61',3)}`)
 }
 const record=()=>({won:0,lost:0,tied:0,net:0,last:0})
 function result(history,id,value){
  const next=Array.from({length:10},(_,i)=>({...record(),...history?.[i]}))
  const s=next[id]
  s[value>0?'won':value<0?'lost':'tied']++
  s.net+=value
  s.last=value
  return next
 }
 function stats(ui,id){
  const r=ui.read('rivalry',[])?.[id]
  return Object.fromEntries(Object.keys(record()).map(k=>[k,Number.isSafeInteger(r?.[k])?r[k]:0]))
 }
 const rounds=r=>r.won+r.lost+r.tied
 const line=r=>r.won+' 胜 · '+r.lost+' 负 · '+r.tied+' 平'
 const diff=n=>(n>0?'+':'')+(n/10).toLocaleString('zh-CN')+' BB'
 function lobby(root,ui,live){
  const course=ui.read('academy',{}),det=ui.read('detective',{}),today=ui.read('challenge',{})?.days?.[Lessons.today()]
  const total=Bots.profiles.reduce((n,p)=>n+rounds(stats(ui,p.id)),0)
  const progress=[
   (Number(course?.done?.length)||0)+' / 12 课',
   Number(det?.completed)>0?'最佳 '+(+det.best||0)+' 分':'匿名档案',
   total?'已交锋 '+total+' 场':'长期单挑',
   '复盘工具',
   today?.picks?.length===5?'今日 '+Number(today.score)+' 分':(+today?.picks?.length||0)+' / 5 题'
  ]
  root.innerHTML=`<section class="pl-hero">
   <div class="pl-hero-text"><div class="pl-eyebrow"><i></i>${live?'牌局已暂停':'TEXAS HOLD’EM'}</div>
   <h1>${live?live.title:'经典牌桌'}</h1>
   <p>${live?live.detail:'和十位性格各异的对手练牌。你在读它们，它们也在读你。'}</p>
   <div class="pl-actions"><button data-do="table">${live?'继续牌局':'快速开局'}${ui.icon('arrow',18)}</button><button data-do="setup">${ui.icon('gear',17)}自选牌桌</button></div></div>
   <div class="pl-gather">${gathering(ui)}</div>
  </section>
  <div class="pl-section"><div><h2>推荐训练路线</h2><span>随时选择感兴趣的模式</span></div>
  <button data-do="history" class="plain">${ui.icon('history',16)}本机记录</button></div>
  <div class="pl-path">${modes.map(([key,c,e,description],i)=>`
    <button data-do="mode" data-key="${key}" class="pl-tile pl-${key}">
     <span class="pl-picture"><span>0${i+1}</span>${art(key)}</span>
     <span class="pl-info"><small>${e}</small><strong>${c}</strong><span>${description}</span>
     <span class="pl-foot">${progress[i]}${ui.icon('arrow',17)}</span></span>
    </button>`).join('')}</div>
   <p class="pl-colophon">仅使用虚拟筹码　·　训练记录保存在本机</p>`
 }
 function rivals(root,ui,bank,liveId){
  let active=liveId??ui.read('rival',6)
  if(!Number.isInteger(active)||active<0||active>9)active=6
  function draw(){
   const p=Bots.profiles[active],s=stats(ui,active)
   const memory=bank[active]?.hands||0
   root.innerHTML=`<div class="pl-duel"><section>
   <h2>选择你的宿敌</h2><p>每位对手单独记住你的打法，战绩跨场保留。</p>
   <div class="pl-roster">${Bots.profiles.map(({id,name})=>{
     const r=stats(ui,id)
     return `<button data-rival="${id}" aria-pressed="${id===active}">${ui.portrait(id)}<span><b>${name}</b><small>${id===liveId?'交锋中':rounds(r)?line(r):'尚未交锋'}</small></span></button>`
    }).join('')}</div></section>
   <section class="pl-versus"><div class="pl-rival-face">${ui.portrait(active)}</div>
    <h2>你 <em>vs</em> ${p.name}</h2><p>${line(s)}</p>
    <div class="pl-totals"><span>累计净变化<b>${diff(s.net)}</b></span><span>上次交锋<b>${rounds(s)?diff(s.last):'—'}</b></span><span>记忆手数<b>${memory}</b></span></div>
    <button data-do="${active===liveId?'table':'duel'}" data-i="${active}" class="primary wide">${active===liveId?'继续本场':rounds(s)?'再战 20 手':'单挑 20 手'}${ui.icon('arrow')}</button>
    <p class="pl-fine">盲注 5 / 10，双方起始 1,000。输光自动补满，20 手累计净筹码决定胜负。提前结束只记已完成的手牌，战绩不变。记忆与普通牌桌分开。</p>
   </section></div>`
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-rival]')
   if(!b)return
   active=+b.dataset.rival
   draw()
   root.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  draw()
 }
 return {titles,stats,line,result,diff,lobby,rivals}
})()
