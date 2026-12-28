'use strict'

// Both modes are self-contained practice. No session, private player state
// or opponent memory is read. Calendar variants use UTC and integer indices.
const Lessons=(()=>{
 const tracks=['从第一手开始','概率与读人']
 const suits='shcd',ranks='23456789TJQKA'
 const parse=s=>s?s.split(' ').map(card=>ranks.indexOf(card[0])+13*suits.indexOf(card[1])):[]
 const table=(hole,board='',other='')=>({hole:parse(hole),board:parse(board),other:parse(other)})
 const facts=(label,...rows)=>({label,rows})
 const quiz=(title,scene,lead,prompt,options,answer,hint,why)=>({title,scene,lead,prompt,options,answer,hint,why})
 const five='高牌、一对、两对、三条、顺子、同花、葫芦、四条、同花顺，越往后越强。'
 const share='这里的权益是平均能分到的底池比例，平局也按分得的份额计算。'
 const percent=(a,b)=>+(100*a/b).toFixed(1)+'%'
 const basics=[
  quiz('凑出最强五张',table('As Kh','Ks 9h Ah 5c 2s'),
    '两张底牌只有你能看见。桌上的五张公共牌，所有人都能用。把这七张放在一起，选出最好的五张。',
    '你的最佳牌型是什么？',['一对','两对','三条'],1,five,
    'A 和 K 各有两张，再加一张 9。五张是 A、A、K、K、9，两种点数各成一对。'),
  quiz('底牌可以不用',table('Ad Ah','Ts Js Qs Ks As','2c 3c'),
    '最后还留在牌桌上的人会亮牌比大小，这叫摊牌。你拿到一对 A，对面只有 2 和 3。',
    '这个底池归谁？',['你拿走','对手拿走','两人平分'],2,
    '最佳五张牌可以用零张、一张或两张自己的底牌。',
    '桌上已经有黑桃 10 到 A 的同花顺，双方都用这五张。没有第六张牌能打破平局。'),
  quiz('第一次过牌',facts('翻牌前',['小盲已补齐',10],['你的大盲',10],['还需投入',0]),
    '小盲和大盲是发牌前强制投入的筹码。单挑中，你坐大盲位，小盲已补到和你一样的金额。',
    '想免费去看接下来的三张牌，怎么做？',['过牌','加注到 30','弃牌'],0,
    '过牌把行动交出去，弃牌会放弃争夺这手牌。',
    '你已经投入同样多的筹码，可以过牌。两个人都行动完，接着会发出三张公共牌，叫翻牌。'),
  quiz('跟注补差额',facts('翻牌圈',['你先下注',30],['对手加注到',90],['你的剩余筹码',300]),
    '跟注意味着把这一轮的投入补到对方的金额。加注会把双方继续玩下去需要投入的金额抬高。',
    '选择跟注，要再付多少筹码？',['30','60','90'],1,
    '只看这一轮已经投入多少。加注到 90 指对手本轮一共投入 90。',
    '90 − 30 = 60。跟注后你们本轮都投入了 90。翻牌前的筹码已经在底池里，不用再算。'),
  quiz('谁最后行动',table('8d 8s','3s 7d Jh 2c'),
    '公共牌依次发出三张翻牌、一张转牌和一张河牌。现在是转牌圈。三个人都还在，你坐庄位，标记为 D。',
    '本轮无人全下，轮到谁第一个行动？',['你','庄位右边的人','庄位左边第一位在局玩家'],2,
    '从翻牌开始，每轮都从庄位左边第一位能行动的玩家开始，按顺时针轮转。',
    '你左边的玩家先行动。庄位在翻牌后第一轮行动顺序里排最后，可以先观察另外两人的选择。'),
  quiz('用踢脚牌分胜负',table('As Qh','Ad 8c 3s Kd 2h','Ac Js'),
    '两人都有一对 A。此时要比较五张牌里剩下的三张，依次从最大的比到最小的。',
    '摊牌会怎样？',['你的 Q 赢','对手的 J 赢','同一对 A，平分'],0,
    '把双方的最佳五张分别写下来。对子之外的牌叫踢脚牌。',
    '你有 A、A、K、Q、8，对手有 A、A、K、J、8。K 相同，接着 Q 比 J 大，这就分出了胜负。'),
  quiz('半池下注值得跟吗',facts('河牌单挑',['原底池',80],['对手全下',40],['你能跟满',40]),
    '跟注以后直接摊牌。忽略抽水，只比较这次跟注与弃牌的平均收益。',
    '需要多少权益才能保本？',['20%','25%','33.3%'],1,
    '跟注门槛 = 跟注成本 ÷ 跟注后的底池。'+share,
    '跟注后共有 80 + 40 + 40 = 160。你再付 40，平均分到其中四分之一就能收回这次成本。'),
  quiz('下一张能成同花吗',table('Ah Th','2h Kh 7s 3c'),
    '四张公共牌已发出。只按可见的牌计算，假设所有未知牌成为河牌的机会相同。',
    '河牌是红心的概率约为多少？',['19.6%','35.0%','25.0%'],0,
    '整副牌 52 张，每种花色 13 张。先扣掉你看到的牌。',
    '未知牌共 52 − 6 = 46 张，红心剩 13 − 4 = 9 张。9 ÷ 46 ≈ 19.6%。这是成同花的概率，成牌后仍可能输。'),
  quiz('一次纯诈唬',facts('河牌单挑',['底池',120],['考虑下注',60],['被跟注时的胜率','0%']),
    '假设过牌摊牌也必输。你下注后，对方只能弃牌或跟注。弃牌时你净赢原底池，被跟时损失下注额。',
    '对手至少要多常弃牌，诈唬才保本？',['25%','50%','约 33.3%'],2,
    '把赢一次的 120 和输一次的 60 放在一起想。一次成功能抵几次失败？',
    '赢一次赚 120，能抵两次各亏 60。三次成功一次刚好保本，门槛是 60 ÷ (120 + 60)。'),
  quiz('频率看分母',facts('面对同一档下注',['甲','8 次里弃 4 次'],['乙','20 次里弃 8 次'],['丙','10 次里弃 6 次']),
    '同样的下注大小和位置下，你记录了三位对手的公开行动。先从可观察的证据出发。',
    '样本里，谁的弃牌比例最高？',['甲','乙','丙'],2,
    '弃牌比例 = 弃牌次数 ÷ 面对下注的次数。',
    '甲 50%，乙 40%，丙 60%。乙弃牌的总次数最多，丙的比例最高。样本还小，下次遇到丙也要继续观察。'),
  quiz('数学相同，对手不同',facts('两次独立的河牌单挑',['原底池 / 对手全下','100 / 50'],['甲下注中，诈唬占','15%'],['乙下注中，诈唬占','35%']),
    '你的牌能击败全部诈唬，输给全部价值牌。假设这些比例已知，没有平局，你能跟满。',
    '只看平均筹码收益，应该跟谁？',['只跟乙','两人都跟','只跟甲'],0,
    '跟注所需权益是 50 ÷ 200。这里胜率等于对手下注中的诈唬占比。',
    '保本门槛为 25%。跟甲平均净变化 200 × 15% − 50 = −20，跟乙为 200 × 35% − 50 = +20。'),
  quiz('他也在读你',facts('同档下注下的反加率',['你对它','10% → 40%'],['你对其他人','10% → 10%'],['每组样本','20 手 → 20 手']),
    '你开始用反加注回应一位常施压的对手。它同时观察你对全桌其他人的回应。',
    '哪种解释更符合这两组记录？',['你对全桌都更激进','你的变化集中在它身上','你比以前更常弃牌'],1,
    '比较相同时间前后、相似下注大小下的两组变化。',
    '你对它的反加率上升 30 个百分点，对其他人没有变化。这支持针对性调整的解释。它还要继续收集证据，才能排除短期波动。')
 ]

 const today=()=>new Date().toISOString().slice(0,10)
 function validDay(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false
  const date=new Date(day+'T00:00:00Z')
  return Number.isFinite(+date)&&date.toISOString().slice(0,10)===day
 }
 const select=(list,n)=>list[n%list.length]
 function showdown(d){
  const cases=[
   ['Ac 9h','As 4c 6d 7s 3d','Ad Jh','双方都有一对 A。比较其余三张，J 高过 9。'],
   ['As Jh','9d Tc Js Qc Kc','3s 4d','手里的 A 能把桌上的 K 高顺子提升为 A 高顺子。'],
   ['8h 8s','Ad Ac Kc Kh 9s','5c 5d','桌上的 A 和 K 两对配 9，已经比两人用小口袋对能组成的牌更好。'],
   ['7c 8c','5c 6c 9c Kd Kh','Ks Kc','四条 K 仍输给 5 到 9 的同花顺。'],
   ['9s 4h','9d 9c 4s 2d 3c','4c 4d','双方都是葫芦，先比三条。三个 9 压过三个 4。'],
   ['Ah Th','2h 3h 8h 9s 9c','9h 8d','A 高同花遇上三个 9 配两个 8 的葫芦。'],
   ['Qh 2c','Ad As Ac Ah Ts','Qd 7s','两人都用桌上的四条 A 配 Q。第六张牌不参与比较。'],
   ['Ah 2s','3c 4d 5s 8h Kd','6s 7h','A 作 1，顺子到 5。手里的 6 和 7 能组成 4 到 8 的更大顺子。'],
   ['Ad 2h','3c 4d 5s Kd Qh','Kh Ks','A 可以作 1。五高顺子击败三条 K。'],
   ['9c 8s','Ks Js 6s 4s 2s','Qh 3c','双方都有同花。黑桃 8 替换桌上的 2，比较时排在 K 和 J 之后。'],
   ['5d 6h','Ts 7s 9c Jd 8h','Ah Ac','公共牌是 J 高顺子。双方手中都没有能把它提升到 Q 高的牌。'],
   ['Qd Qs','Ac Ks Qh Jd 9h','Th 2d','手里的 10 补成 A 高顺子，击败三条 Q。']
  ]
  const [a,b,c,why]=select(cases,d)
  const scene=Math.floor(d/cases.length)%2?table(c,b,a):table(a,b,c)
  const scores=[scene.hole,scene.other].map(h=>Cards.score([...h,...scene.board]))
  const answer=scores[0]===scores[1]?2:scores[0]>scores[1]?0:1
  return quiz('摊牌见分晓',scene,'双方都已亮牌，各自从七张牌中选出最强的五张。','底池归谁？',
    ['你','对手','两人平分'],answer,'',why)
 }
 function price(d){
  const [pot0,bet0]=select([[100,25],[120,40],[80,40],[120,80],[120,90],[100,100],[80,120],[90,180]],d)
  const unit=1+Math.floor(d/8)%7,pot=pot0*unit,bet=bet0*unit,total=pot+2*bet
  const base=facts('河牌单挑',['原底池',pot],['对方全下',bet],['你能跟满',bet])
  if(Math.floor(d/3)%2){
   const edge=select([-7,-4,3,6],Math.floor(d/7)),eq=Math.round(100*bet/total)+edge
   const net=+(total*eq/100-bet).toFixed(2)
   return quiz('最后一次跟注',base,'假设你的权益是 '+eq+'%，跟注后直接摊牌，忽略抽水。',
    '以平均筹码收益为准，怎么做？',['弃牌','跟注','两者收益相同'],net>0?1:0,'',
    '跟注后底池为 '+total+'。跟注相对弃牌的平均净变化是 '+total+' × '+eq+'% − '+bet+' = '+net+'。')
  }
  return quiz('看清价格',base,'跟注后直接摊牌，忽略抽水。'+share,'跟注至少需要多少权益才能保本？',
   [percent(bet,total),percent(bet,pot+bet),percent(bet,pot+3*bet)],0,'',
   '你要付 '+bet+'，跟注后底池共 '+total+'。门槛为 '+bet+' ÷ '+total+' ≈ '+percent(bet,total)+'。')
 }
 function probability(d){
  if(d%3===0){
   const [pot,bet]=select([[100,25],[90,30],[80,40],[80,60],[60,60],[60,90],[200,100]],Math.floor(d/3))
   return quiz('诈唬门槛',facts('河牌单挑',['底池',pot],['打算下注',bet],['被跟注时胜率','0%']),
    '你过牌摊牌也必输。下注后对手只能跟注或弃牌。','纯诈唬保本需要多高的弃牌率？',
    [percent(bet,pot+bet),percent(bet,pot+2*bet),percent(bet,pot+3*bet)],0,'',
    '诈唬成功赚 '+pot+'，失败亏 '+bet+'。保本弃牌率 = '+bet+' ÷ ('+pot+' + '+bet+') ≈ '+percent(bet,pot+bet)+'。')
  }
  const drawings=[
   ['Ah 9h','3h 7s 2h','得到红心同花',9,'红心一共 13 张，看见 4 张，还剩 9 张。'],
   ['Ad Kc','9s 4h 2c','击中一张 A 或 K',6,'还剩 3 张 A 和 3 张 K，加起来 6 张。'],
   ['Qc Qs','3d 8s 4c','拿到一张 Q',2,'两张 Q 在手，牌堆的未知部分还有 2 张 Q。'],
   ['6h 7d','5d 8c Kc','凑成顺子',8,'任何一张 4 或 9 都能补成顺子，一共 8 张。'],
   ['6c 9d','5s 8h Qh','凑成顺子',4,'只有 7 能补全 5 到 9 的缺口，四种花色都可以。'],
   ['6s 7s','5s 8s Kh','成顺子或同花（含同花顺）',15,'4 或 9 共 8 张，剩余黑桃 9 张。黑桃 4 和黑桃 9 重叠，算 8 + 9 − 2 = 15 张。']
  ]
  const [h,b,target,n,why]=select(drawings,Math.floor(d/3))
  const turn=d%3===2,unseen=turn?46:47
  return quiz('下一张牌',table(h,b+(turn?' 2d':'')),'假设每张未知牌出现的机会均等，只看下一张公共牌。',
    '下一张能让你'+target+'的概率约为多少？',
    [percent(n,unseen),percent(n,52),percent(n+1,unseen)],0,'',
    why+'未知牌还有 '+unseen+' 张，概率为 '+n+' ÷ '+unseen+' ≈ '+percent(n,unseen)+'。')
 }
 function read(d){
  const names=['甲','乙','丙'],move=select(['跟注','弃牌','反加注'],d),unit=1+Math.floor(d/5)%3
  const counts=select([[[5,10],[9,20],[12,30]],[[4,12],[7,15],[9,20]],[[3,10],[5,15],[7,20]],[[8,12],[14,24],[18,30]],[[7,20],[5,12],[9,24]],[[3,8],[4,10],[6,12]],[[9,12],[14,20],[11,15]]],Math.floor(d/3))
  const display=counts.map(([m,n])=>[m*unit,n*unit])
  const rates=display.map(([m,n])=>m/n)
  const high=d%2===0
  const chosen=rates.indexOf(high?Math.max(...rates):Math.min(...rates))
  return quiz('别被次数骗了',facts('面对半池下注',...display.map(([m,n],i)=>[names[i],n+' 次里'+move+' '+m+' 次'])),
   '三位对手在相似的河牌局面里都能弃、跟、加。只比较这批观察。','谁的'+move+'比例最'+(high?'高':'低')+'？',
   names,chosen,'',display.map(([m,n],i)=>names[i]+' '+m+' ÷ '+n+' ≈ '+percent(m,n)).join('，')+'。比较比例时，每个人都要用自己的机会数作分母。')
 }
 function adapt(d){
  if(d%2){
   const [pot,bet]=select([[100,50],[90,90],[120,40],[160,120],[80,120]],Math.floor(d/2))
   const t=pot+bet*2,need=100*bet/t,margin=select([3,7,10],Math.floor(d/10))
   const low=Math.floor(need)-margin,high=Math.ceil(need)+margin
   const [a,b]=select([[low,high],[high,low],[low,low+1],[high,high-2]],Math.floor(d/6))
   return quiz('对手换了打法',facts('两次河牌单挑',['原底池 / 对方全下',pot+' / '+bet],['之前的诈唬占比',a+'%'],['现在的诈唬占比',b+'%']),
    '已知对方全下中诈唬所占的比例。你能跟满，能赢下所有诈唬，输给全部价值牌，没有平局。',
    '比较平均筹码收益，跟注决策该怎样变化？',
    ['从弃牌改为跟注','从跟注改为弃牌','前后维持同一选择'],a<need&&b>need?0:a>need&&b<need?1:2,'',
    '跟注门槛为 '+bet+' ÷ '+t+' ≈ '+percent(bet,t)+'。之前胜率 '+a+'%，更适合'+(a>need?'跟注':'弃牌')+'。现在胜率 '+b+'%，更适合'+(b>need?'跟注':'弃牌')+'。')
  }
  const a=select([20,30,40],Math.floor(d/6)),b=a+select([20,30,40],Math.floor(d/10))
  const [x,y]=select([[b,a],[a,b],[b,b],[a,a]],Math.floor(d/2))
  const format=v=>a+'% → '+v+'%'
  return quiz('针对谁的变化',facts('相同价位的公开回应',['你对它',format(x)],['你对其他人',format(y)],['每组观察','20 次 → 20 次']),
   '一位对手记录了你在前后两段时间的'+select(['跟注','反加注','弃牌'],Math.floor(d/4))+'比例。只看这些数字。',
   '哪组的比例上升更多？',['对它','对其他人','两组增幅相同'],x>y?0:x<y?1:2,'',
   '对它上升 '+(x-a)+' 个百分点，对其他人上升 '+(y-a)+' 个百分点。要判断变化是否专门针对它，还要持续观察相似局面。')
 }
 // Preserve the calendar formula and option order for shared links.
 function daily(day){
  if(!validDay(day))throw RangeError('无效日期')
  const d=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)+1000000
  return [showdown,price,probability,read,adapt].map((build,i)=>{
   const q=build(d+[0,37,73,121,187][i])
   const offset=(d+Math.floor(d/[4,7,5,11,13][i])+2*i)%3
   const order=select([[0,1,2],[0,2,1]],Math.floor(d/(3+i))).map(x=>(x+offset)%3)
   return {...q,options:order.map(j=>q.options[j]),answer:order.indexOf(q.answer)}
  })
 }
 const score=(questions,picks)=>picks.reduce((n,p,i)=>n+(questions[i].answer===p?20:0),0)
 const button=(action,label,style='',extra='')=>'<button type="button" data-ls="'+action+'" class="'+style+'" '+extra+'>'+label+'</button>'
 const two=n=>String(n).padStart(2,'0')
 const step=(i,n)=>two(i)+' / '+two(n)
 function stage(q,ui){
  const s=q.scene
  if(s.rows)return '<div class="ls-felt ls-stats"><span class="ls-felt-title">'+ui.icon('bars')+s.label+'</span><dl>'+s.rows.map(([term,value])=>'<div><dt>'+term+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></div>'
  const group=(label,a)=>'<div><span class="ls-felt-title">'+label+'</span><div class="ls-cards">'+ui.cards(a)+'</div></div>'
  return '<div class="ls-felt ls-deal">'+group('公共牌',s.board)+'<div class="ls-hands">'+group('你的底牌',s.hole)+(s.other.length?group('对方底牌',s.other):'')+'</div></div>'
 }
 function task(q,ui,picked,challenge){
  const resolved=Number.isInteger(picked),win=picked===q.answer
  const choices=q.options.map((label,i)=>{
   const css=!resolved?'':i===q.answer?' ls-good':i===picked?' ls-bad':' ls-rest'
   const state=resolved?(i===q.answer?'正确答案':i===picked?'你的选择':''):''
   return button('answer','<span>'+['A','B','C'][i]+'</span>'+label+(state?'<small>'+state+'</small>':''),
    'ls-answer'+css,'data-i="'+i+'"'+(resolved?' disabled':''))
  }).join('')
  return '<div class="ls-task"><div><h2>'+q.title+'</h2><p class="ls-para">'+q.lead+'</p>'+stage(q,ui)+'</div>'+
   '<div><h3 class="ls-question">'+q.prompt+'</h3><div class="ls-options">'+choices+'</div>'+
   (resolved?'<div role="status" class="ls-feedback'+(win?'':' ls-learn')+'"><strong>'+(win?ui.icon('check')+'答对了'+(challenge?'　+20 分':''):ui.icon('info')+'换个角度看')+'</strong><p>'+q.why+'</p></div>':
    q.hint?'<details class="ls-hint"><summary>看提示</summary><p>'+q.hint+'</p></details>':'')+
   '</div></div>'
 }
 // Scoped event delegation survives a question change. The returned cleanup
 // function is called by the host when switching to another game mode.
 function bind(root,act){
  const click=e=>{
   const b=e.target.closest('[data-ls]')
   if(b&&!b.disabled&&root.contains(b))act(b.dataset.ls,Number(b.dataset.i))
  }
  root.addEventListener('click',click)
  return ()=>root.removeEventListener('click',click)
 }
 function render(root,html,focus){
  root.innerHTML='<div class="ls-wrap">'+html+'</div>'
  if(!focus)return
  const element=root.querySelector(focus)
  if(!element)return
  element.tabIndex=-1
  element.focus({preventScroll:true})
  element.scrollIntoView({block:'nearest'})
 }
 function academy(root,ui){
  let id=null,picked=null
  const done=()=>{
   const saved=ui.read('academy',{})?.done
   return new Set(Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&i>=0&&i<basics.length):[])
  }
  const mastered=done()
  function catalog(focus){
   const list=tracks.map((name,t)=>{
    const ids=Array.from({length:6},(_,i)=>i+6*t)
    const count=ids.filter(i=>mastered.has(i)).length
    const art=t?ui.portrait(6)+ui.portrait(5):ui.card(12)+ui.card(24)
    return '<section class="ls-panel ls-track ls-track-'+t+'"><div class="ls-intro"><div><b>'+(t?'进阶':'入门')+' · '+count+' / 6</b><h2>'+name+'</h2></div><div class="ls-art" aria-hidden="true">'+art+'</div></div>'+
      '<div class="ls-list">'+ids.map((i,j)=>{
       const complete=mastered.has(i)
       return button('lesson','<span>'+(complete?ui.icon('check',16):two(j+1))+'</span><b>'+basics[i].title+'</b>'+(complete?'<small>已掌握</small>':'')+ui.icon('right',17),
         'ls-row'+(complete?' ls-done':''),'data-i="'+i+'"')
      }).join('')+'</div></section>'
   }).join('')
   render(root,'<div class="ls-head"><b>自由选课 · 每课一个决定</b><span>已掌握 '+mastered.size+' / 12</span></div><div class="ls-catalog">'+list+'</div>'+
    '<div class="ls-foot"><span>可以随时看提示，答对后点亮课程。</span>'+button('detective','去侦探模式 '+ui.icon('arrow',16),'soft')+'</div>',focus)
  }
  function lesson(focus){
   const q=basics[id],track=Math.floor(id/6)
   const top='<div class="ls-head">'+button('catalog',ui.icon('left',17)+'课程目录','ls-link')+'<b>'+tracks[track]+' · '+step(id%6+1,6)+'</b></div>'
   const next=id===11?'去侦探模式':id===5?'进入进阶课程':'下一课'
   const end=picked===null?'':'<div class="ls-actions">'+(picked!==q.answer?button('retry','再试一次','soft'):'')+button('next',next+ui.icon('arrow',17),'primary')+'</div>'
   render(root,top+'<div class="ls-panel ls-content">'+task(q,ui,picked,false)+end+'</div>',focus)
  }
  catalog()
  return bind(root,(a,i)=>{
   if(a==='catalog'){catalog('.ls-row[data-i="'+id+'"]');id=null;return}
   if(a==='detective'){ui.go('detective');return}
   if(a==='lesson'){id=i;picked=null;lesson('h2');return}
   if(id===null)return
   if(a==='answer'&&picked===null){
    picked=i
    if(picked===basics[id].answer){
     for(const j of done())mastered.add(j)
     mastered.add(id)
     ui.save('academy',{done:[...mastered]})
    }
    lesson('.ls-feedback')
   }else if(a==='retry'){picked=null;lesson('h2')}
   else if(a==='next'&&picked!==null){
    if(id===11){ui.go('detective');return}
    id++;picked=null;lesson('h2')
   }
  })
 }
 function challenge(root,ui,requested){
  const day=validDay(requested)&&requested<=today()?requested:today()
  const questions=daily(day)
  const url='https://tanhjk728.github.io/pocketlab/#challenge/'+day
  const load=()=>{
   const source=ui.read('challenge',{})?.days
   const days={}
   for(const key of Object.keys(source||{})){
    const picks=source[key]?.picks
    if(!validDay(key)||!Array.isArray(picks)||picks.length>5||!picks.every(v=>Number.isInteger(v)&&v>=0&&v<3))continue
    days[key]={picks:[...picks],score:source[key].score}
   }
   return days
  }
  const first=load()[day]?.picks||[]
  let picks=first,practice=false,index=picks.length
  const points=()=>score(questions,picks)
  const head=()=>'<div class="ls-head"><b>'+day+' · '+(practice?'自由练习':'每日同题')+'</b>'+
   button('link',ui.icon('users',17)+'复制题目链接','ls-link')+'</div>'
  const progress=()=>'<div class="ls-progress" aria-hidden="true">'+questions.map((q,i)=>
   '<i class="'+(i<picks.length?(q.answer===picks[i]?'ls-hit':'ls-miss'):i===index?'ls-current':'')+'"></i>').join('')+'</div>'
  const notice=()=>'<div class="ls-foot"><span>'+(practice?'练习不会改写首答成绩。':'每题 20 分，首次选择记分。本机最多保留 30 期。')+'每天 UTC 00:00 换题。</span>'+
   (day!==today()?button('today','今天的题 '+ui.icon('arrow',16),'soft'):'')+'</div><div class="ls-manual"></div>'
  function show(focus){
   const title='<div class="ls-counter"><b>第 '+(index+1)+' / 5 题</b><span>已得 '+points()+' 分</span></div>'
   const end=index<picks.length?'<div class="ls-actions">'+button('next',(index===4?'查看成绩':'下一题')+ui.icon('arrow',17),'primary')+'</div>':''
   render(root,head()+'<div class="ls-panel ls-content">'+title+progress()+task(questions[index],ui,picks[index],true)+end+'</div>'+notice(),focus)
  }
  function results(focus){
   const label=practice?'练习成绩 · 首答 '+score(questions,first)+' 分':'首答成绩'
   const summary=questions.map((q,i)=>{
    const right=picks[i]===q.answer
    return '<details class="ls-review"><summary><span class="'+(right?'ls-correct':'ls-wrong')+'">'+ui.icon(right?'check':'close')+'</span><b>'+two(i+1)+'　'+q.title+'</b>'+ui.icon('down',16)+'</summary>'+
     '<div>'+stage(q,ui)+'<div><p>'+q.lead+'</p><strong>'+q.prompt+'</strong><p>你的选择　'+q.options[picks[i]]+'</p>'+
      (right?'':'<p>正确答案　'+q.options[q.answer]+'</p>')+'<p>'+q.why+'</p></div></div></details>'
   }).join('')
   render(root,head()+'<section class="ls-panel ls-content"><div class="ls-results"><div><b>'+label+'</b><h2>'+points()+'<small> / 100</small></h2></div><div class="ls-medal">'+ui.icon('award',44)+'</div></div>'+
     progress()+'<div class="ls-actions">'+button('retry','重新练习','soft')+button('copy','复制首答成绩和链接','primary')+'</div>'+
     '<h3>逐题回看</h3>'+summary+'</section>'+notice(),focus)
  }
  async function copy(withScore){
   let text=url
   if(withScore&&first.length===5){
    const marks=questions.map((q,i)=>q.answer===first[i]?'🟩':'⬜').join('')
    text='PocketLab 每日挑战 · '+day+'\n首答 '+score(questions,first)+' / 100　'+marks+'\n'+url
   }
   const target=root.querySelector('.ls-manual')
   try{
    await navigator.clipboard.writeText(text)
    if(root.contains(target))ui.toast(withScore?'首答成绩和链接已复制':'题目链接已复制')
   }catch{
    if(!root.contains(target))return
    target.innerHTML='<label>浏览器未自动复制，请手动复制<textarea rows="4" readonly></textarea></label>'
    const area=target.querySelector('textarea')
    area.value=text
    area.focus();area.select()
   }
  }
  if(index===5)results()
  else show()
  return bind(root,(a,i)=>{
   if(a==='link'||a==='copy'){copy(a==='copy');return}
   if(a==='today'){ui.go('challenge');return}
   if(a==='retry'&&index===5){practice=true;picks=[];index=0;show('h2');return}
   if(a==='answer'&&index===picks.length&&index<5){
    if(!practice){
     const days=load(),saved=days[day]
     if(saved&&saved.picks.length>index){
      first.splice(0,first.length,...saved.picks)
      index=first.length-1
      ui.toast('已同步本机首答')
     }else{
      picks.push(i)
      days[day]={picks:[...picks],score:points()}
      const recent=Object.keys(days).filter(key=>key!==day).sort().reverse().slice(0,29)
      ui.save('challenge',{days:Object.fromEntries([day,...recent].map(key=>[key,days[key]]))})
     }
    }else picks.push(i)
    show('.ls-feedback')
   }else if(a==='next'&&index<picks.length){
    index++
    if(index===5)results('h2')
    else show('h2')
   }
  })
 }
 return Object.freeze({academy,challenge,today,validDay,daily,score})
})()
