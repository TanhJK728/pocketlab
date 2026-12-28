'use strict'

// A branch starts at one public information set, before the player acts.
// Never clone an archived hand. Even an unused copy would contain hidden cards.
const WhatIf=(()=>{
 const streets=['翻牌前','翻牌','转牌','河牌']
 const sizes=[0,3,4,5]
 const check=condition=>{if(!condition)throw Error('无法还原这个决策')}
 const positive=x=>Number.isSafeInteger(x)&&x>0

 // Three-handed. The log deliberately ends immediately before the decision.
 function example(){
  const action=(seat,street,type,to)=>({seat,street,type,to})
  return {index:0,action:9,s:{count:3,bb:10,depth:100,hands:[{
   status:'done',players:[{hole:[12,10]}],board:[9,5,26,23],
   log:[action(1,0,'sb',5),action(2,0,'bb',10),action(0,0,'raise',30),
    action(1,0,'fold'),action(2,0,'call'),action(2,1,'check'),
    action(0,1,'bet',35),action(2,1,'call'),action(2,2,'bet',85)]
  }]}}
 }

 // Prior final stacks are public. Determine the button from the posted blinds
 // so that heads-up and tournament transitions use exactly the seat rotation.
 function position({s,index,action},after=-1){
  check(Number.isSafeInteger(index)&&index>=0&&positive(s.count)&&s.count>=2&&s.count<=10)
  check(positive(s.bb)&&positive(s.depth)&&(!s.tourney||positive(s.interval)))
  const x=s.hands[index]
  check(x.status==='done'&&(action==null||Number.isSafeInteger(action)&&action>=2))
  const buy=s.bb*s.depth
  const stacks=Array.from({length:s.count},(_,i)=>{
   if(!index)return buy
   const left=s.hands[index-1].players[i].stack
   return !s.tourney&&left===0?buy:left
  })
  const level=s.tourney?Math.floor(index/s.interval):0
  const big=Math.min(buy*s.count,Math.round(s.bb*2**Math.floor(level/2)*(level%2?1.5:1)/2)*2)
  const sb=x.log[0].seat,active=stacks.filter(Boolean).length
  check(active>=2&&stacks[0]&&stacks[sb])
  let button=sb
  if(active>2)do{button=(button+s.count-1)%s.count}while(!stacks[button])
  // The placeholder shuffle never touches the game's RNG. No card values
  // participate in betting legality. Stop before any possible showdown.
  const h=Dealer.start({stacks,button,small:big/2,big,rng:()=>0})
  check(h.bb===x.log[1].seat&&x.log[0].type==='sb'&&x.log[1].type==='bb')
  while(true){
   const hero=h.players[0],i=h.log.length
   if(h.status==='done'||hero.folded||!hero.stack)return null
   if(h.status==='advance'){
    if(h.street===3||!h.players.some(p=>p.seat&&!p.folded&&p.stack))return null
    Dealer.next(h)
    continue
   }
   if(action!=null&&i===action){check(h.actor===0);break}
   if(action==null&&h.actor===0&&i>after)break
   const a=x.log[i]
   if(!a)return null
   check(a.seat===h.actor&&a.street===h.street)
   Dealer.act(h,{type:a.type,to:a.to})
  }
  // Copy only revealed cards, even when an entire archive has been unlocked.
  h.deck=[]
  h.board=Array.from({length:sizes[h.street]},(_,i)=>x.board[i])
  for(const p of h.players)p.hole=p.seat?[]:[x.players[0].hole[0],x.players[0].hole[1]]
  const seen=h.board.concat(h.players[0].hole)
  check(seen.every(c=>Number.isInteger(c)&&c>=0&&c<52)&&new Set(seen).size===seen.length)
  return h
 }

 // Include each legal action class and representative prices. An increment
 // is a fraction of the pot after calling, an action's "to" is a street total.
 function choices(h,custom){
  const l=Dealer.legal(h),list=[]
  if(l.canCheck)list.push({type:'check',amount:0})
  if(l.canCall)list.push({type:'call',amount:l.call})
  if(l.canFold)list.push({type:'fold',amount:0})
  if(!l.canRaise)return list
  const targets=new Map()
  function price(to,tag){
   if(Number.isSafeInteger(to)&&to>=l.minTo&&to<=l.maxTo)targets.set(to,tag)
  }
  if(!h.street){
   price(Math.round(l.current*2.5),'2.5 倍')
   price(l.current*3,'3 倍')
  }
  for(const [fraction,label] of [[.5,'半池'],[.75,'¾ 池'],[1,'满池']])
   price(l.current+Math.round((h.pot+l.call)*fraction),label)
  price(custom,'自选')
  price(l.minTo,'最小')
  price(l.maxTo,'全下')
  for(const [to,tag] of [...targets].sort(([a],[b])=>a-b))
   list.push({type:l.current?'raise':'bet',to,tag,amount:to-h.players[0].bet})
  return list
 }

 // One independent, deterministic stream per sample and purpose. A longer
 // outcome in one branch cannot shift cards or draws in any other branch.
 function stream(seed){
  return ()=>{
   let x=seed=seed+0x9e3779b9|0
   x=Math.imul(x^(x>>>16),0x7feb352d)
   x=Math.imul(x^(x>>>15),0x846ca68b)
   return ((x^(x>>>16))>>>0)/4294967296
  }
 }
 function scenario(h,sample){
  const seed=Math.imul(1+sample,0x51e79353)
  const rng=stream(seed),pool=[]
  const visible=new Set(h.board.concat(h.players[0].hole))
  for(let i=0;i<52;i++)if(!visible.has(i))pool.push(i)
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1))
   ;[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  const seats=h.players.map(p=>p.seat&&!p.folded?[pool.pop(),pool.pop()]:p.hole)
  const profiles=h.players.map(p=>Bots.profiles[p.seat?Math.floor(rng()*Bots.profiles.length):9])
  return {pool,seats,profiles,seed,estimates:new Map()}
 }

 function outcome(h,world,first){
  const b={...h,board:h.board.slice(),deck:world.pool.slice(),log:h.log.slice(),
   payouts:h.payouts.slice(),refunds:h.refunds.slice(),scores:h.scores.slice(),pots:[],
   players:h.players.map(p=>({...p,hole:world.seats[p.seat]}))}
  const ordinal=Array(4*b.players.length).fill(0)
  Dealer.act(b,first)
  while(b.status!=='done'&&!b.players[0].folded){
   if(b.status==='advance'){Dealer.next(b);continue}
   const seat=b.actor,slot=4*seat+b.street,turn=ordinal[slot]++
   const v=Dealer.view(b,seat),n=v.players.filter(p=>!p.folded&&p.seat!==seat).length
   // The equity estimate is private to the simulated actor's view. Board,
   // own hand and live opponent count fix it for all comparable branches.
   const key=slot*16+n
   if(!world.estimates.has(key)){
    const rng=stream(world.seed^Math.imul(key+1,0x85ebca6b))
    world.estimates.set(key,Cards.equity(v.players[seat].hole,v.board,n,48,rng))
   }
   const dist=Bots.analyze(world.profiles[seat],v,world.estimates.get(key))
   const rng=stream(world.seed^Math.imul(64*turn+slot+1,0xc2b2ae35))
   Dealer.act(b,Bots.choose(dist,rng))
  }
  // Dealer already credited uncalled chips, split pots and odd chips.
  // Once folded, a player cannot receive a later payout.
  return b.players[0].stack-h.players[0].stack
 }

 function study(h,custom){
  const actions=choices(h,custom)
  const results=actions.map(()=>({sum:0,square:0,gain:0,loss:0,cross:actions.map(()=>0)}))
  return {h,actions,results,n:0}
 }
 function record(run,values){
  run.n++
  run.results.forEach((r,i)=>{
   const v=values[i]
   r.sum+=v;r.square+=v*v
   if(v>0)r.gain++
   if(v<0)r.loss++
   for(let j=0;j<values.length;j++)r.cross[j]+=v*values[j]
  })
 }
 function sample(run){
  const world=scenario(run.h,run.n)
  record(run,run.actions.map(a=>outcome(run.h,world,a)))
 }
 function summary(run,ref=0){
  const {results,n}=run,base=results[ref]
  if(!n)return []
  const se=(sum,square)=>n>1?Math.sqrt(Math.max(0,square-sum*sum/n)/(n*(n-1))):null
  return results.map(r=>({
   mean:r.sum/n,se:se(r.sum,r.square),
   gain:r.gain/n,loss:r.loss/n,flat:(n-r.gain-r.loss)/n,
   diff:(r.sum-base.sum)/n,diffSE:se(r.sum-base.sum,r.square+base.square-2*r.cross[ref])
  }))
 }

 function mount(root,ui,source){
  let frame=0,closed=false,running=false,state,sourceKey,ref=0
  const memo=new Map()
  let where=source||example(),demo=!source
  const batch=600,fmt=ui.fmt
  const count=x=>fmt(Math.round(x))
  const unit=x=>Math.abs(x).toLocaleString('zh-CN',{minimumFractionDigits:1,maximumFractionDigits:1})
  const signed=x=>Math.abs(x)<.05?'0.0':(x>0?'+':'−')+unit(x)
  const color=x=>x>.049?'wi-gain':x<-.049?'wi-loss':''
  const pct=v=>(100*v).toFixed(1)+'%'
  const button=(key,text,cls='',attrs='')=>`<button type="button" data-wi="${key}" class="wi-btn ${cls}" ${attrs}>${text}</button>`
  const page=document.createElement('div')
  page.className='wi-root'
  root.replaceChildren(page)
  const find=selector=>page.querySelector(selector)
  const name=a=>({fold:'弃牌',call:'跟注 '+count(a.amount),check:'过牌',bet:'下注 '+count(a.to||0),raise:'加到 '+count(a.to||0)})[a.type]
  const detail=a=>a.tag?`${a.tag} · 投入 ${count(a.amount)}`:a.type==='fold'?'保留余码':a.type==='check'?'免费继续':'匹配下注'

  function stop(){
   running=false
   cancelAnimationFrame(frame)
  }
  function cleanup(){
   closed=true
   stop()
   page.removeEventListener('click',click)
  }
  function open(h){
   stop()
   if(!h){
    page.innerHTML=`<div class="wi-blank"><b>这里没有可比较的决策</b><p>请选择你主动出牌的一手，或试试内置牌例。</p>
     ${button('history','选择复盘')} ${button('demo','体验示例','wi-primary')}</div>`
    return
   }
   sourceKey=h.log.length
   if(!memo.has(sourceKey))memo.set(sourceKey,{run:study(h),goal:batch,ref:0})
   state=memo.get(sourceKey)
   ref=state.ref
   paint()
  }

  function timeline(h){
   return h.log.map(a=>{
    const label=a.type==='sb'?'小盲 '+count(a.amount):a.type==='bb'?'大盲 '+count(a.amount):name(a)
    return `<li><span>${streets[a.street]}</span><span>${a.seat?a.seat+' 号':'你'}</span><b>${label}${a.allIn?' · 全下':''}</b></li>`
   }).join('')
  }
  function paint(){
   const {run}=state,{h}=run,hero=h.players[0],l=Dealer.legal(h)
   const prior=h.log.findLastIndex(a=>a.seat===0&&!['sb','bb'].includes(a.type))
   const countLive=h.players.filter(p=>!p.folded).length
   const hand=demo?'内置牌例':(where.s.tourney?'锦标赛':'现金桌')+' · 第 '+(where.index+1)+' 手'
   const cards=arr=>arr.map(ui.card).join('')
   page.innerHTML=`<div class="wi-intro">
    <div><b>${hand}</b><span>${streets[h.street]} · ${countLive} 人仍在局</span></div>
    ${button('history','从复盘选牌','wi-plain')}
   </div>
   <div class="wi-scene">
    <div class="wi-table">
     <div><small>你的底牌</small><div class="wi-cards">${cards(hero.hole)}</div></div>
     <div><small>公共牌</small><div class="wi-cards">${cards(h.board)}
      ${'<i aria-hidden="true"></i>'.repeat(5-h.board.length)}</div></div>
    </div>
    <div class="wi-facts"><span>底池<b>${count(h.pot)}</b></span>
     <span>剩余筹码<b>${count(hero.stack)}</b></span>
     <span>${l.call?'跟注需付':'可以过牌'}<b>${count(l.call)}</b></span></div>
   </div>
   <div class="wi-nav">
    ${button('prev','上一处','',prior<0?'disabled':'data-index="'+prior+'"')}
    <b>第 ${1+h.log.filter(a=>a.seat===0&&!['sb','bb'].includes(a.type)).length} 次决策</b>
    ${button('next','下一处','',state.last||demo&&sourceKey===where.action?'disabled':'')}
   </div>
   <details class="wi-details"><summary>回看此刻之前的行动</summary><ol>${timeline(h)}</ol></details>
   <div class="wi-panel">
    <div class="wi-head">
     <div><h3>换个选择，结果会怎样？</h3><p>每组用同一副随机牌，比较这一刻之后的盈亏。</p></div>
     ${button('run','开始比较','wi-primary')}
    </div>
    ${l.canRaise?`<details class="wi-custom" ${state.custom?'open':''}>
      <summary>${state.custom?'自选金额 '+count(state.custom):'加入自选金额'}</summary>
      <label>${l.current?'加注到':'下注'} <input type="number" inputmode="numeric" step="1" min="${l.minTo}" max="${l.maxTo}" placeholder="${l.minTo}–${l.maxTo}" value="${state.custom||''}" aria-label="本轮目标总额">${button('price','加入')}</label>
      <p>开始比较前可调整。范围 ${count(l.minTo)} 至 ${count(l.maxTo)}。</p>
     </details>`:''}
    <div class="wi-progress"><div class="wi-track"><i></i></div><span></span></div>
    <div class="wi-columns"><span>行动</span><span>平均净筹码</span><span>盈利 / 持平 / 亏损</span></div>
    <div class="wi-rows">${run.actions.map((a,i)=>`<button type="button" class="wi-line" data-wi="ref" data-index="${i}">
       <span class="wi-label"><b>${name(a)}</b><small>${detail(a)}</small></span>
       <span class="wi-mean">—</span><span class="wi-bins">—</span></button>`).join('')}</div>
    <div class="wi-reading" role="status"></div>
    <p class="wi-helper">点选任一行作为比较基准。盈亏从此刻的剩余筹码算起，已投入的筹码不重复扣除。持平指筹码没变。</p>
   </div>
   <details class="wi-details wi-method">
    <summary>这些数值怎么算？</summary>
    <p>每个选项先执行一次，再由模拟玩家打完这一手。下注金额为这一轮投入的总额。半池和满池指先跟注，再按跟注后的底池大小加注。</p>
    <p>只用你的手牌、当时的公共牌和公开行动。未知牌均匀随机分配，不根据先前行动推测持牌范围。每组共用对手手牌、后续发牌、性格及可比决策的随机数。</p>
    <p>每组为各对手独立抽取十种基础性格之一，你之后按均衡型行动。模拟角色只观察各自可见的牌，估算权益时一般抽 48 次，单挑河牌精算。全程不使用实战记忆。</p>
    <p>按牌桌规则结算边池、平分和未跟注退款。锦标赛也只看这手的筹码变化，不折算名次。± 表示一个标准误，差值按每组配对计算。样本越多，抽样波动通常越小，模型假设仍会影响结果。</p>
    <p>每次从相同的随机序列开始，追加时接着往下算。数据只保留在本次比较中，不改变原局、复盘和对手记忆。</p>
   </details>`
   update()
  }
  function update(){
   const {run,goal}=state,{n}=run,rows=summary(run,ref)
   find('[data-wi="run"]').textContent=running?'暂停':!n?'开始比较':n<goal?'继续比较':'再加 '+batch+' 组'
   for(const node of page.querySelectorAll('.wi-custom input,.wi-custom button'))node.disabled=running||!!n
   find('.wi-track i').style.width=n/goal*100+'%'
   find('.wi-progress span').textContent=count(n)+' / '+count(goal)+' 组'
   const lines=page.querySelectorAll('.wi-line')
   lines.forEach((line,i)=>{
    line.setAttribute('aria-pressed',String(i===ref))
    if(!n)return
    const row=rows[i],{mean,se,gain,flat,loss}=row
    line.querySelector('.wi-mean').innerHTML=`<b class="${color(mean)}">${signed(mean)}</b><small>${se==null?'':('± '+unit(se))}</small>`
    line.querySelector('.wi-bins').innerHTML=`<span class="wi-dist" aria-hidden="true"><i style="width:${gain*100}%"></i><i style="width:${flat*100}%"></i><i style="width:${loss*100}%"></i></span>
     <span class="wi-pcts"><span class="wi-gain">${pct(gain)}</span> <span>${pct(flat)}</span> <span class="wi-loss">${pct(loss)}</span></span>`
   })
   const base=name(run.actions[ref])
   let message=`以「${base}」为基准，每种行动先比较 ${batch} 组。${lacksRaise(run)?'这个局面不能再加注。':''}`
   if(running)message='正在比较 · 可以随时暂停，已算完的组会保留。'
   else if(n<2&&n)message='样本不足，请继续比较。'
   else if(n){
    const best=rows.reduce((j,r,i)=>i!==ref&&(j===ref||r.mean>rows[j].mean)?i:j,ref)
    const {diff,diffSE}=rows[best],other=name(run.actions[best])
    message=`与「${base}」相比，${rows.length>2?'其余选项中均值最高的':''}「${other}」平均相差 <b>${signed(diff)} ± ${unit(diffSE)}</b> 筹码。`
    if(n<50||Math.abs(diff)<=2*diffSE)message+='目前还很难区分这两个选项。'
    else message+='这一比较只适用于下方列出的假设。'
   }
   find('.wi-reading').innerHTML=message
  }
  function lacksRaise(run){return !run.actions.some(a=>a.to!=null)}
  let lastPaint=0
  function advance(){
   if(!running||closed||!root.contains(page))return
   const start=performance.now()
   try{
    do{sample(state.run)}while(state.run.n<state.goal&&performance.now()-start<7)
   }catch{
    stop();update();ui.toast('无法继续比较，已保留完整样本。');return
   }
   if(state.run.n>=state.goal)stop()
   if(!running||start-lastPaint>=180){update();lastPaint=start}
   if(running)frame=requestAnimationFrame(advance)
  }
  function click(event){
   const el=event.target.closest('button[data-wi]')
   if(!el||el.disabled||closed)return
   const key=el.dataset.wi
   if(key==='history'){if(running){stop();update()}ui.history();return}
   if(key==='demo'){
    memo.clear();where=example();demo=true
    open(position(where));return
   }
   if(key==='prev'||key==='next'){
    try{
     const c={s:where.s,index:where.index,action:key==='prev'?Number(el.dataset.index):undefined}
     const h=position(c,key==='prev'?-1:sourceKey)
     if(h)open(h)
     else{state.last=true;el.disabled=true;ui.toast('这是你在本手的最后一次决策。')}
    }catch{ui.toast('无法还原该决策。')}
   }else if(key==='ref'){
    ref=state.ref=Number(el.dataset.index);update()
   }else if(key==='price'&&!running&&!state.run.n){
    const input=find('.wi-custom input'),to=input.valueAsNumber
    if(!Number.isSafeInteger(to)||!input.validity.valid){
     input.focus();return ui.toast('请填写范围内的整数。')
    }
    state.custom=to
    state.run=study(state.run.h,to)
    ref=state.ref=0
    paint()
   }else if(key==='run'){
    if(running)stop()
    else{
     if(state.run.n===state.goal)state.goal+=batch
     running=true
     frame=requestAnimationFrame(advance)
    }
    update()
   }
  }
  page.addEventListener('click',click)
  try{open(position(where))}catch{open(null)}
  return cleanup
 }
 return {mount,position,example,choices,study,record,summary,sample}
})()
