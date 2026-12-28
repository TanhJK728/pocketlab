'use strict'
// Independent practice. No access to the active hand, saved deals or learned styles.
const Detective=(()=>{
 const moves=['弃牌','跟注','加注']
 // Short authored public vignettes. Each row comes from a different hand.
 const files=[
  ['挑牌严格，入池后常抢主动权',[3,4],[
   ['翻牌前','前位无人加注，直接弃牌'],['翻牌前','前位开到 30，遇到再加注仍反加到 220'],
   ['翻牌','率先加注入池，翻牌接着打半池'],['转牌','翻牌下注被跟，转牌继续打 80'] ]],
  ['常常跟注，很少主动加码',[5,8],[
   ['翻牌前','两人已跟注，也补到 10'],['翻牌','面对 30 的下注，跟注看下一张'],
   ['转牌','前一轮跟过，遇到半池又跟注'],['河牌','跟下满池下注，摊牌只有一对'] ]],
  ['连续施压，经常打大底池',[4,8],[
   ['翻牌前','前面加到 30，立刻反加到 100'],['翻牌','先过牌，面对 40 反加到 150'],
   ['转牌','翻牌打满池被跟，转牌再次下注'],['河牌','连打三轮，最后一注被跟，摊牌只有高牌'] ]],
  ['极少参与，遇到压力容易放手',[0,6],[
   ['翻牌前','按钮位前面都弃牌，仍然弃牌'],['翻牌前','大盲遇到最小加注，弃牌'],
   ['翻牌前','加到 30 后遇到反加，弃牌'],['河牌','跟到摊牌，亮出葫芦'] ]],
  ['参与范围宽，常在翻牌后继续进攻',[0,1],[
   ['翻牌前','前面有人跟注，随后加到 40'],['翻牌','翻牌前加注过，在翻牌继续下注'],
   ['转牌','对方跟了翻牌，转牌继续打半池'],['摊牌','从前位加注入池，摊牌亮出同花色 9 和 8'] ]],
  ['习惯先示弱，再寻找反击机会',[1,2],[
   ['翻牌前','只跟到 30，摊牌亮出一对 A'],['翻牌','先过牌，面对 20 反加到 80'],
   ['转牌','转牌双方都过牌，摊牌发现早已成顺'],['河牌','前两轮只跟注，河牌突然加注'] ]],
  ['在意价格，面对大额下注更谨慎',[3,8],[
   ['翻牌','底池 120，遇到 30 时选择跟注'],['翻牌','同样底池，面对 120 直接弃牌'],
   ['转牌','对方小注，跟注后过牌到摊牌'],['河牌','面对超过底池的下注，放弃争夺'] ]],
  ['看重位置，越靠后越主动',[0,4],[
   ['翻牌前','第一个行动，弃牌'],['翻牌前','按钮位前面全弃，开到 25'],
   ['翻牌前','小盲只剩大盲未行动，加到 30'],['摊牌','从按钮位加注入池，摊牌亮出不同花色 Q 和 8'] ]],
  ['愿为听牌付高价，偏爱大注',[1,6],[
   ['翻牌前','面对加注和跟注，也投入 40'],['翻牌','面对满池下注仍跟注'],
   ['转牌','跟下大注后摊牌，转牌时仅有同花听牌'],['河牌','底池 200，主动打出 200'] ]],
  ['打法有变化，跟注和加注兼用',[2,3],[
   ['翻牌前','前位加到 25，遇到反加后弃牌'],['翻牌','先过牌，面对小注跟注'],
   ['转牌','前一轮加注过，转牌过牌控池'],['河牌','打出四分之三池，摊牌亮出两对'] ]]
 ]
 const boards=[
  [12,20,28,44,9],[10,24,27,21,45],[34,35,8,2,15],[50,23,17,28,6],
  [5,11,4,16,47],[13,26,1,7,23],[38,30,19,48,9],[47,33,28,24,3]
 ]
 const prices=[40,60,90,120,150]
 function shuffle(array){
  for(let i=array.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[array[i],array[j]]=[array[j],array[i]]
  }
  return array
 }
 // Use all legal card combinations under an explicitly uniform river prior.
 // The unobserved bettor has no assigned holding. Each acting hand is
 // evaluated against its own remaining 990 possibilities by Cards.equity.
 function* evaluate(board,bet,ids){
  if(board.length!==5||new Set(board).size!==5||!prices.includes(bet))throw Error('无效情境')
  const deck=Array.from({length:52},(_,i)=>i).filter(c=>!board.includes(c))
  const totals=ids.map(()=>[0,0,0])
  const view=Dealer.view({button:1,sb:1,bb:0,big:10,small:5,actor:1,street:3,
   status:'acting',board,pot:120+bet,lastRaise:bet,current:bet,
   players:[0,1].map(seat=>({seat,hole:[],bet:seat?0:bet,total:seat?60:60+bet,
    stack:seat?940:940-bet,folded:false,out:false})),
   log:[{seat:0,street:3,type:'bet',amount:bet,to:bet,allIn:false}]},1)
  let count=0
  for(let a=0;a<deck.length;a++)for(let b=a+1;b<deck.length;b++){
   const hand=view.players[1].hole=[deck[a],deck[b]]
   const eq=Cards.equity(hand,board,1,1)
   for(let j=0;j<ids.length;j++){
    const actions=Bots.analyze(Bots.profiles[ids[j]],view,eq)
    for(const action of actions)totals[j][action.type==='fold'?0:action.type==='call'?1:2]+=action.prob
   }
   yield ++count
  }
  return totals.map(values=>percentages(values,count))
 }
 // Largest remainders preserve the total displayed in whole percentage points.
 function percentages(totals,count){
  const pct=totals.map(x=>100*x/count),result=pct.map(Math.floor)
  const order=[0,1,2].sort((a,b)=>(pct[b]-result[b])-(pct[a]-result[a]))
  const left=100-result[0]-result[1]-result[2]
  for(let i=0;i<left;i++)result[order[i]]++
  return result
 }
 const score=(guess,target)=>100-guess.reduce((v,x,i)=>v+Math.abs(x-target[i]),0)/2
 // Hold the last edited slider steady if possible. This lets the user enter
 // two precise values in succession, leaving the third as the balance.
 function split(prev,i,value,hold){
  const rest=100-value,next=prev.slice(),a=(i+1)%3,b=(i+2)%3
  next[i]=value
  if(hold===a||hold===b){
   next[hold]=Math.min(rest,prev[hold])
   next[hold===a?b:a]=rest-next[hold]
  }else{
   next[a]=Math.round(rest*(prev[a]+prev[b]?prev[a]/(prev[a]+prev[b]):.5))
   next[b]=rest-next[a]
  }
  return next
 }
 function mount(root,ui){
  const el=document.createElement('div')
  el.className='det-page'
  root.replaceChildren(el)
  const saved=ui.read('detective',{})||{}
  const count=x=>Number.isSafeInteger(x)&&x>0?x:0
  let completed=count(saved.completed),matches=Math.min(count(saved.matches),completed),best=Math.min(100,count(saved.best))
  let suspects=[],cases=[],id,board,bet,options,pick,guess,last,hold,phase,timer
  function start(){
   if(!suspects.length){
    suspects=shuffle(files.map((_,i)=>i))
    if(suspects.at(-1)===id)suspects.unshift(suspects.pop())
   }
   if(!cases.length)cases=shuffle(boards.slice())
   board=cases.pop()
   bet=prices[Math.floor(Math.random()*prices.length)]
   id=suspects.pop()
   options=shuffle([id,...files[id][1]])
   pick=-1
   reset()
   observe()
  }
  function reset(){
   last=hold=-1
   guess=[34,33,33]
  }
  function button(key,label,cls='soft',attrs=''){
   return '<button type="button" class="'+cls+'" data-det="'+key+'" '+attrs+'>'+label+'</button>'
  }
  function draw(step,left,right){
   const first=phase===undefined
   phase=step
   const n=completed+(step<2?1:0)
   el.innerHTML=`<div class="det-top">
    <span>档案 № ${String(n).padStart(2,'0')}</span>
    <div class="det-steps">${['观察','预测','揭晓'].map((s,i)=>`<span ${i===step?'aria-current="step"':''}>${s}</span>`).join('')}</div>
    <span>最佳 ${best}</span></div>
    <div class="det-layout"><section class="det-page-left">${left}</section><section class="det-page-right">${right}</section></div>`
   if(!first){
    el.scrollIntoView({block:'start'})
    const title=el.querySelector('h2')
    title.tabIndex=-1
    title.focus({preventScroll:true})
   }
  }
  function clues(){
   return '<ol class="det-evidence">'+files[id][2].map(([round,action],i)=>
    `<li><span>0${i+1}</span><b>${round}</b><div>${action}</div></li>`).join('')+'</ol>'
  }
  function observe(){
   draw(0,`<div class="det-folder">
     <div class="det-person"><div class="det-mystery">${ui.portrait(11)}</div><div><h2>同一个对手，四手牌</h2><p>只看公开行动，先给它画个像。</p></div></div>
     ${clues()}<p class="det-fine">四段独立的教学牌例，盲注 5 / 10。只在正常摊牌时标出牌力。</p></div>`,
    `<div class="det-box"><h2>你觉得它是哪一型？</h2><p>先记下直觉。下一手，你需要预测它会怎么打。</p>
      <div class="det-options">${options.map((k,i)=>button('pick',`<span>${'ABC'[i]}</span><div><b>${Bots.profiles[k].style}</b><small>${files[k][0]}</small></div>`,
        'det-choice',`data-option="${i}" aria-pressed="${i===pick}"`)).join('')}</div>
      ${button('next','看关键牌'+ui.icon('arrow',17),'primary det-wide',pick<0?'disabled':'')}</div>`)
  }
  function table(){
   const price=Math.round(100*bet/(120+2*bet))
   return `<div class="det-table">
    <div class="det-seat"><span>河牌 · 单挑</span><span>起始底池 120</span></div>
    <div class="det-cards">${ui.cards(board)}</div>
    <div class="det-prices"><div>对方下注<b>${bet}</b></div><div>目前底池<b>${120+bet}</b></div><div>跟注门槛<b>${price}%</b></div></div>
    </div>`
  }
  function predict(){
   const style=Bots.profiles[options[pick]].style
   draw(1,table()+`<div class="det-box det-recall">
    <h2>轮到匿名对手行动</h2><p>双方河牌开始时各有 940。你在旁观，两边的底牌都未知。假设所有剩余两张牌组合等可能。</p>
    <details><summary>回看线索 · 你选了${style}</summary>${clues()}${button('revise','改选性格')}</details></div>`,
    `<div class="det-box"><h2>如果重复 100 次</h2>
    <p>弃、跟、加各占多少？越接近它的策略，得分越高。性格命中单独记录。</p>
    <div class="det-strip" aria-hidden="true">${moves.map((_,i)=>`<i class="det-color-${i}"></i>`).join('')}</div>
    ${moves.map((s,i)=>`<label class="det-prob det-color-${i}"><span>${s}</span>
      <input type="range" min="0" max="100" step="1" data-det-slider="${i}" aria-label="${s}概率"><output></output></label>`).join('')}
    <div class="det-total"><span>合计 100%</span>${button('reset','重新均分','det-link')}</div>
    <p class="det-fine">依次调两项，第三项会自动补足。前一项尽量保持不变。</p>
    ${button('submit','提交预测'+ui.icon('arrow',17),'primary det-wide')}
    <div class="det-live" role="status"></div></div>`)
   controls()
  }
  function controls(){
   el.querySelectorAll('[data-det-slider]').forEach((input,i)=>{
    input.value=guess[i]
    input.setAttribute('aria-valuetext',guess[i]+'%')
    input.nextElementSibling.textContent=guess[i]+'%'
    el.querySelectorAll('.det-strip i')[i].style.width=guess[i]+'%'
   })
  }
  function reveal(alt,[truth,comparison]){
   const points=score(guess,truth),hit=options[pick]===id
   const delta=guess.map((v,i)=>v-truth[i])
   const high=delta.indexOf(Math.max(...delta)),low=delta.indexOf(Math.min(...delta))
   const diff=truth.map((x,i)=>x-comparison[i])
   const j=diff.map(Math.abs).indexOf(Math.max(...diff.map(Math.abs)))
   const person=Bots.profiles[id],contrast=Bots.profiles[alt]
   completed++
   matches+=Number(hit)
   best=Math.max(best,points)
   ui.save('detective',{completed,matches,best})
   draw(2,`<div class="det-box">
     <div class="det-person">${ui.portrait(id)}<div><h2>${person.name} · ${person.style}</h2>
     <p>${hit?'猜中性格':'你猜的是'+Bots.profiles[options[pick]].style}　累计命中 ${matches} / ${completed}</p></div></div>
     <p class="det-lesson">${person.description}</p>
     <div class="det-score"><b>${points}<small> / 100</small></b><span>策略预测得分</span></div>
     <p>${points===100?'三项完全吻合！':`你高估了${moves[high]} ${delta[high]} 个百分点，低估了${moves[low]} ${-delta[low]} 个百分点。`}</p>
     <p class="det-fine">把预测调成答案，共需转移 ${100-points} 个百分点，每转移 1 个点扣 1 分。</p>
     <details><summary>回看四手线索</summary>${clues()}</details></div>`,
    `<div class="det-box">
     <div class="det-mini">${board.map(ui.mini).join('')}<span>面对下注 ${bet}</span></div>
     <div class="det-results"><div><span>行动</span><span>你的预测</span><b>${person.name}</b><span>${contrast.name}</span></div>
     ${moves.map((m,i)=>`<div><span>${m}</span><span>${guess[i]}%</span><b>${truth[i]}%</b><span>${comparison[i]}%</span></div>`).join('')}</div>
     <p class="det-contrast">同一牌面和价格，换成${contrast.style}的 ${contrast.name}，${diff[j]?`${moves[j]}率将${diff[j]>0?'低':'高'} ${Math.abs(diff[j])} 个百分点。`:'三项概率取整后相同。'}</p>
     <details><summary>策略答案怎么算？</summary><p>固定公共牌、底池和下注。枚举剩余 47 张牌的 1,081 种两张牌组合。每种组合都计算对其余 990 种持牌的精确单挑权益，再由角色的原始策略给出三项概率。等权平均后按整百分比计分。此练习不推断之前各轮的范围，也不读取交手记忆。</p></details>
     <div class="det-buttons">${button('rival','去宿敌战')}${button('again','下一案'+ui.icon('arrow',16),'primary')}</div></div>`)
  }
  function submit(){
   phase=3
   el.querySelectorAll('button,input').forEach(b=>b.disabled=true)
   const alt=options[pick]===id?files[id][1][0]:options[pick]
   const iterator=evaluate(board,bet,[id,alt])
   const status=el.querySelector('.det-live')
   const report=el.querySelector('[data-det=submit]')
   report.textContent='正在比对策略…'
   function chunk(){
    const until=performance.now()+7
    let next
    do{
     next=iterator.next()
     if(next.done){reveal(alt,next.value);return}
    }while(performance.now()<until)
    status.textContent=next.value+' / 1,081 种底牌'
    timer=setTimeout(chunk,0)
   }
   timer=setTimeout(chunk,0)
  }
  el.addEventListener('click',event=>{
   const target=event.target.closest('[data-det]')
   if(!target||target.disabled||phase===3)return
   switch(target.dataset.det){
    case 'pick':
     pick=+target.dataset.option
     el.querySelectorAll('[data-det=pick]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pick)))
     el.querySelector('[data-det=next]').disabled=false
     break
    case 'next':if(pick>=0)predict();break
    case 'revise':observe();break
    case 'reset':reset();controls();break
    case 'submit':if(phase===1)submit();break
    case 'again':start();break
    case 'rival':ui.go('rivalry');break
   }
  })
  el.addEventListener('input',event=>{
   if(phase!==1||!event.target.matches('[data-det-slider]'))return
   const i=+event.target.dataset.detSlider
   if(i!==last){hold=last;last=i}
   guess=split(guess,i,+event.target.value,hold)
   controls()
  })
  start()
  return ()=>{clearTimeout(timer);el.remove()}
 }
 return Object.freeze({mount,split,score,percentages})
})()
