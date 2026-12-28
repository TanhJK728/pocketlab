// Deterministic public-log fixtures. No decks, sampling, browser state or network.
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path')
const read = f => fs.readFileSync(path.join(__dirname,'../docs',f+'.js'),'utf8')
const {Learning:L,Observations:O,Bots} = Function(read('learning')+'\n'+read('bots')+
  '\nreturn {Learning,Observations,Bots}')()
const street=1, board=[3,15,31,42,40]
const view={street,board,actor:1,button:0,sb:0,bb:1,small:5,big:10,observer:1,
  players:[0,1].map(seat=>({seat,total:10,stack:1000,out:false,folded:false,
    get hole(){throw Error('private cards')}}))}
function measure(rows,overrides={}){
  const log=[[0,0,'sb',5],[0,1,'bb',10],[0,0,'call',10],[0,1,'check',10],...rows]
    .map(([street,seat,type,to=0,allIn=false])=>({street,seat,type,to,allIn,
      get note(){throw Error('private note')}}))
  return O.measure({...view,log,...overrides})
}
const call=measure([[1,1,'bet',10],[1,0,'call',10]])
const fold=measure([[1,1,'bet',20],[1,0,'fold']])
const check=measure([[1,1,'check'],[1,0,'check']])
assert.deepEqual(call.context.responses,[{own:true,street:1,size:1,board:0,action:1,canRaise:true}])
assert.equal(fold.context.responses[0].size,3)
assert.equal(check.context.responses.length,0)
assert.equal(O.texture(board,2),1)
const rebid=measure([[1,1,'check'],[1,0,'bet',10],[1,1,'raise',30],[1,0,'call',30]])
assert.equal(rebid.context.responses[0].size,1) // 20 over a 40 chip called pot
const shown=[[3,1,'bet',10],[3,0,'call',10]]
assert.equal(measure(shown,{showdown:true,selfShownWeak:true}).context.weak,1)
assert.equal(measure(shown,{showdown:false,selfShownWeak:true}).context.shown,0)
const participant={seat:2,stack:1000,total:10}
const other=measure([[1,1,'bet',10],[1,2,'raise',30],[1,0,'fold'],[1,1,'call',30]],
  {players:[...view.players,participant]})
assert.deepEqual(other.foldBet,[0,0])
assert.equal(other.context.responses[0].own,false)
assert.equal(Bots.profiles.map(p=>L.tier(p.id)).join(''),'BAAABCCBAC')
const bank=L.clean()
function policy(id,level,weight=1,mode=1){
  return L.policy(id,Bots.profiles[id],bank[id],mode,weight,0,view,level)
}
for(const id of [8,4,6,5,9]){
  L.add(bank,id,call)
  assert.equal(policy(id,2).confidence,0)
  if(L.tier(id)==='C'){
    assert.equal(policy(id,2).evidence.applied,undefined)
    assert.equal(bank[id].bands[0][0][0],1)
  }
  for(const a of [fold,call,fold,call,fold]) L.add(bank,id,a)
  const prior=policy(id,2).evidence.weights[1]
  for(const a of [call,call,call])L.add(bank,id,a)
  const frozen=JSON.stringify(bank[id])
  const original=policy(id,0), memory=policy(id,1), mind=policy(id,2)
  assert.deepEqual(policy(id,2,0),original)
  assert.equal(JSON.stringify(bank[id]),frozen)
  assert.equal(mind.evidence.n,9)
  assert.equal(mind.evidence.folds,3)
  assert(mind.confidence>0)
  if(L.tier(id)!=='A')assert(memory.foldAt[3]-memory.foldAt[1]>.3)
  if(L.tier(id)==='C'){
    const {weights,image}=mind.evidence
    assert(image>0 && mind.foldAt[1]<memory.foldAt[1])
    assert(Math.abs(weights.reduce((a,b)=>a+b)-1)<1e-10)
    assert(weights[1]>prior) // calls lend support to H1
    assert.equal(weights[3],0) // no other opponents for drift
    if(id===5)assert(mind.slow<memory.slow)
    if(id===9)assert(mind.maskSizes>0)
    if(id===6)assert(mind.bluff<memory.bluff)
  }else assert.deepEqual(memory,mind)
}
assert.deepEqual(L.clean(JSON.parse(JSON.stringify(bank))),bank)
const countCalls=()=>bank[6].short[19] // half-pot, flop, unpaired board, call
const before=countCalls()
assert(before>0)
for(let i=0;i<40;i++)L.add(bank,6,{})
assert(Math.abs(countCalls()/before-.5)<.0001)
const legacy=L.clean(bank.map(row=>row&&({all:row.all,recent:row.recent,hands:row.hands})))
assert.deepEqual(legacy[6].all,bank[6].all)
assert.equal(legacy[6].long.reduce((a,b)=>a+b),0)
// Legacy tables retain useful stats but their old four-way scores cannot
// be interpreted as five-way evidence. Invalid blocks are reset in isolation.
const old=JSON.parse(JSON.stringify(bank))
delete old[6].bands
old[6].odds=[0,4,-1,1]
const upgraded=L.clean(old)[6]
assert.deepEqual(upgraded.short,bank[6].short)
assert.deepEqual(upgraded.bands,[[],[],[],[],[],[]])
assert(!L.policy(6,Bots.profiles[6],upgraded,1,1,0,view).evidence.applied)
old[5].bands[0][0][2]=-1
assert.deepEqual(L.clean(old)[5].bands[0],[])
assert.deepEqual(L.clean(old)[5].bands[2],bank[5].bands[2])

// Keep separate opportunity counts for direct and peer responses.
const trial=L.clean()
for(const a of [check,check,check,check])L.add(trial,6,a)
L.add(trial,6,measure([[1,1,'bet',10,true],[1,0,'call',10]]))
assert.deepEqual(trial[6].bands[0],[])
L.add(trial,6,measure([[1,1,'bet',10],[1,0,'raise',30],[1,1,'fold',10]]))
assert.equal(trial[6].bands[0][0][3],1)
L.add(trial,6,other)
assert.equal(trial[6].bands[3][0][1],1)
const sameHand=measure([[1,1,'bet',10],[1,0,'call',10],[2,1,'bet',20],[2,0,'fold']])
L.add(trial,6,sameHand)
assert.deepEqual(trial[6].bands[0][0].slice(0,4),[2,.5,.5,1])
console.log('PASS public signals, attribution, tiers, eligible responses, styles, isolation, migration and decay')
