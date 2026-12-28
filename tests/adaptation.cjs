// A fixed public-history contrast. No live games, random samples or stored user data.
'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const source=['engine','bots','learning','mind'].map(file=>
  readFileSync(join(__dirname,'../docs',file+'.js'),'utf8')).join('\n')
const {Cards,Bots,Learning:L,Observations:O,Mind}=Function(source+
  '\nreturn {Cards,Bots,Learning,Observations,Mind}')()

// The button opens to 40. The SB (observer) or BB (peer) calls, then bets
// half the flop pot. A call checks through, a raise ends in a fold.
const opening=own=>[[0,1,'sb',10],[0,2,'bb',20],[0,0,'raise',40],
  [0,1,own?'call':'fold',own?40:10],[0,2,own?'fold':'call',own?20:40]]
function view(actions){
  const players=[0,1,2].map(seat=>({seat,stack:2000,total:0,bet:0,out:false,folded:false,
    get hole(){assert.equal(seat,1,'private hole cards');return [2,13]}}))
  let street=0
  const log=actions.map(([s,seat,type,to])=>{
    if(s!==street)for(const p of players)p.bet=0
    street=s
    const p=players[seat],amount=to-p.bet
    p.total+=amount;p.stack-=amount;p.bet=to;p.folded=type==='fold'
    return {street,seat,type,to,amount,allIn:false}
  })
  if(!street)for(const p of players)p.bet=0
  return {players,log,street:street||1,observer:1,actor:1,button:0,sb:1,bb:2,small:10,big:20,
    pot:players.reduce((s,p)=>s+p.total,0),board:[4,19,36,11,50].slice(0,(street||1)+2),
    get deck(){throw Error('unseen deck')}}
}
function event(own,type){
  const actor=own?1:2,price=own?50:45
  const rows=[...opening(own),[1,actor,'bet',price],[1,0,type,{fold:0,call:price,raise:3*price}[type]]]
  if(type==='raise')rows.push([1,actor,'fold',price])
  if(type==='call')for(const s of [2,3])rows.push([s,actor,'check',0],[s,0,'check',0])
  const sample=O.measure(view(rows))
  assert.equal(sample.context.responses.length,1)
  assert.equal(sample.context.responses[0].own,own)
  assert.equal(sample.context.responses[0].size,1)
  return sample
}
const events=[true,false].map(own=>['fold','call','raise'].map(type=>event(own,type)))
const spot=view(opening(true))
spot.legal={call:0,current:0,canRaise:true,minTo:20,maxTo:1960}
const F=0,C=1,R=2,theo=6,mode=2
const routine=[F,C,F,R,C,F,C,F]
function append(bank,id,direct,peers=routine){
  direct.forEach((action,i)=>{
    L.add(bank,id,events[0][action])
    L.add(bank,id,events[1][peers[i]])
  })
}
function policy(bank,id,level){
  return L.policy(id,Bots.profiles[id],bank[id],mode,1,0,spot,level)
}
function distribution(values,scale=1){
  assert(values.every(x=>x>=0&&x<=scale))
  assert(Math.abs(values.reduce((s,x)=>s+x,0)-scale)<1e-9)
}
function checkPolicy(p,id){
  assert.equal(p.responseAt.length,5)
  assert.equal(p.lockedAt.length,5)
  p.responseAt.forEach((q,i)=>{
    assert.equal(q.length,3)
    distribution(q)
    assert(Math.abs(q[F]-p.foldAt[i])<1e-9)
    distribution(p.lockedAt[i])
    assert.equal(p.lockedAt[i][R],0,'an all-in cannot face a raise')
  })
  for(const {key} of Bots.params){
    assert(p[key]>=0&&p[key]<=1,key)
    assert(Math.abs(p[key]-Bots.profiles[id][key])<=.18+1e-9,key+' personality bound')
  }
}
Cards.equity=()=>({equity:.12,tie:0})
const trace=(bank,id)=>Mind.play(id,spot,bank[id],mode,0,()=>.5).trace
const sparse=L.clean()
L.add(sparse,theo,events[0][R])
assert(!policy(sparse,theo,2).evidence.applied)
assert.equal(Mind.change(trace(sparse,theo),2),0)

const history=L.clean()
for(const id of [5,6,9])for(let n=0;n<2;n++)append(history,id,routine)
const original=JSON.stringify(history)
const repeated=a=>Array(8).fill(a)
function branch(action,broad=false){
  const bank=L.clean(history)
  append(bank,theo,repeated(action),broad?repeated(action):routine)
  assert.deepEqual(bank[5],history[5],'learning must stay with the observer')
  const memory=policy(bank,theo,1),mind=policy(bank,theo,2)
  for(const p of [memory,mind])checkPolicy(p,theo)
  assert(mind.evidence.applied)
  assert.equal(mind.evidence.weights.length,5)
  distribution(mind.evidence.weights)
  const q=mind.responseAt[1]
  assert(q[action]>memory.responseAt[1][action],'recent response should gain mass: '+action)
  return {bank,q,w:mind.evidence.weights}
}
const calls=branch(C),raises=branch(R),folds=branch(F),globalCalls=branch(C,true)
// The first two sequences have exactly the same folds. Their calls and raises differ.
assert(calls.q[C]>raises.q[C]&&raises.q[R]>calls.q[R])
assert(calls.w[1]>raises.w[1]&&raises.w[2]>calls.w[2])
assert(folds.w[4]>calls.w[4])
assert(globalCalls.w[3]>calls.w[3],'only the control responses changed')
assert.equal(globalCalls.w.indexOf(Math.max(...globalCalls.w)),3)
assert.equal(calls.w.indexOf(Math.max(...calls.w)),1)
assert.equal(raises.w.indexOf(Math.max(...raises.w)),2)
assert.equal(folds.w.indexOf(Math.max(...folds.w)),4)
const stale=L.clean(history)
for(let i=0;i<8;i++)L.add(stale,theo,events[1][C])
for(let i=0;i<4;i++)L.add(stale,theo,events[0][routine[i]])
for(let i=0;i<8;i++)L.add(stale,theo,events[0][C])
assert.equal(policy(stale,theo,2).evidence.weights[3],0,'disjoint shifts')
assert.equal(JSON.stringify(history),original)

// Save one explanation, then reverse the player's behavior on the same bank.
const roles=L.clean(calls.bank)
const saved=trace(calls.bank,theo)
assert.equal(saved.g.x.length,2)
for(const q of saved.g.x){
  assert.equal(q.length,3)
  assert(q.every(Number.isInteger))
  distribution(q,1000)
}
assert(saved.g.x[1][C]>saved.g.x[0][C])
const shortSpot={__proto__:spot,
  players:[Object.assign(Object.create(spot.players[0]),{stack:45}),...spot.players.slice(1)]}
const short=Mind.play(theo,shortSpot,calls.bank[theo],mode,0,()=>.5).trace
assert.equal(short.g.j,0)
assert.equal(short.g.t,45)
for(const q of short.g.x)assert.equal(q[R],0)
const frozen=JSON.stringify(saved)
append(calls.bank,theo,repeated(F))
assert(policy(calls.bank,theo,2).responseAt[1][F]>calls.q[F])
assert.equal(JSON.stringify(saved),frozen)

// Same public evidence and weak hand, three personalities. Check observable
// decisions as well as the internal forecasts.
const decisions=[]
for(const id of [5,6,9]){
  if(id!==theo)append(roles,id,repeated(C))
  const p=policy(roles,id,2)
  checkPolicy(p,id)
  const m=trace(roles,id)
  assert(Mind.change(m,2)>0,p.name+' should adjust with sustained evidence')
  decisions.push(JSON.stringify([m.t,Mind.row(m,2)]))
}
assert.equal(new Set(decisions).size,3)
assert(policy(roles,5,2).slow>policy(roles,6,2).slow)
assert(policy(roles,9,2).maskSizes>0)
const bounded=L.clean()
for(let i=0;i<37;i++)L.add(bounded,theo,events[0][C])
assert.equal(bounded[theo].bands[0].length,8)
assert.deepEqual(L.clean(bounded),bounded)
for(let i=0;i<240;i++)L.add(bounded,theo,{})
assert(!policy(bounded,theo,2).evidence.applied)
assert(L.policy(theo,Bots.profiles[theo],bounded[theo],1,1,0,spot,2).evidence.applied)
console.log('PASS three-way forecasts, public evidence, reversals, peer controls, bounded personalities and frozen review')
