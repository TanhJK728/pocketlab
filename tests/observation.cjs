// Fixed public responses and a fixed estimate. No sampling, saved games or RNG.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const code=['engine','bots','learning','mind'].map(key=>
  fs.readFileSync(path.join(__dirname,'../docs/'+key+'.js'),'utf8')).join('\n')
const {Cards,Bots,Learning:L,Mind}=Function(code+'\nreturn {Cards,Bots,Learning,Mind}')()
const v={board:[1,14,33],street:1,actor:1,pot:100,big:10,log:[],
 players:[0,1,2].map(seat=>({seat,total:40,bet:0,stack:800,out:false,folded:false,
  get hole(){assert.equal(seat,1);return [5,10]}})),
 legal:{canRaise:true,current:0,minTo:10,maxTo:800,call:0},
 get deck(){throw Error('unseen deck')}}
const action=(own,size,action,canRaise=true)=>({own,size,action,canRaise,board:1,street:1})
function add(bank,id,...responses){
 const direct=responses.filter(r=>r.own)
 L.add(bank,id,{pfr:[0,1],foldBet:[direct.filter(r=>!r.action).length,direct.length],
  context:{late:false,responses,attacks:0,chances:1,big:0,shown:0,weak:0}})
}
const policy=(bank,id,level=2,weight=.5)=>L.policy(id,Bots.profiles[id],bank[id],2,weight,0,v,level)
Cards.equity=()=>({equity:.90,tie:0})
for(const id of [5,6,9]){
 const b=L.clean()
 add(b,id,action(false,0,1),action(false,1,1),action(false,2,1),action(false,3,1))
 assert(!policy(b,id).evidence.applied)
 add(b,id,action(false,1,1,false))
 assert(!policy(b,id).evidence.applied)
 add(b,id,action(false,2,1))
 const p=policy(b,id),m=policy(b,id,1),d=policy(b,id,3)
 assert(!d.evidence.applied)
 assert.deepEqual(d.responseAt,m.responseAt)
 assert.deepEqual(Bots.analyze(d,v,Cards.equity()),Bots.analyze(m,v,Cards.equity()))
 assert.equal(p.evidence.focus.direct,0)
 assert.equal(p.evidence.focus.peer,2)
 assert(!p.evidence.focus.cut)
 assert.deepEqual(p.evidence.weights,[1,0,0,0,0])
 assert(p.responseAt[2][1]>m.responseAt[2][1])
 assert.deepEqual(policy(b,id,2,0),policy(b,id,0,0))
 const tr=Mind.play(id,v,b[id],2,0,()=>.4).trace
 assert.deepEqual(tr.g.sources,[0,2])
 assert(tr.g.effect&&Mind.change(tr,2)>0)
 assert(!tr.g.x,'no fictitious heads-up quote')
 const saved=JSON.stringify(tr)
 add(b,id,action(true,2,2),action(false,3,1))
 assert.equal(b[id].pool[0][0][0],1)
 assert.equal(b[id].pool[1][0][0],2)
 assert.equal(saved,JSON.stringify(tr))
 const original=L.clean(JSON.parse(JSON.stringify(b)))
 assert.deepEqual(original,b)
 const legacy=structuredClone(b)
 delete legacy[id].pool
 const migrated=L.clean(legacy)
 assert.deepEqual(migrated[id].pool,[[],[]])
 assert.deepEqual(migrated[id].bands,b[id].bands)
 assert.deepEqual(policy(migrated,id,1),policy(original,id,1))
 for(let i=0;i<40;i++)add(b,id,action(false,1,2))
 assert.equal(b[id].pool[1].length,8)
 for(let i=0;i<240;i++)L.add(b,id,{})
 assert(!policy(b,id).evidence.applied)
}
for(const id of [1,7]){
 const b=L.clean()
 for(let i=0;i<5;i++)add(b,id,action(false,1,0))
 assert.equal(b[id].pool,undefined)
 assert.deepEqual(policy(b,id),policy(b,id,1))
}
// An older habit must remain available throughout a sustained change.
const b=L.clean(),cycle=[0,1,0,2,0,1,0,1]
for(let i=0;i<32;i++){
 add(b,6,action(true,1,i<16?cycle[i%8]:2))
 add(b,6,action(false,1,cycle[i%8]))
 L.add(b,6,{})
 L.add(b,6,{})
 if(i===27||i===31){
  const p=policy(b,6)
  assert(p.evidence.focus.cut)
  assert(p.evidence.weights[2]>.5)
  assert(p.evidence.focus.b>=12)
  assert.equal(p.lockedAt[1][2],0)
 }
}
console.log('PASS pooled evidence, isolation, exact peer contrast, distinct hands, eligibility, retention and migration')

// Compare branches starting at precisely the same public history.
for(const id of [5,6,9]){
 const initial=L.clean()
 function step(bank,a,i){
  add(bank,id,action(true,1,a))
  add(bank,id,action(false,1,cycle[i%8]))
  L.add(bank,id,{})
  L.add(bank,id,{})
 }
 for(let i=0;i<32;i++)step(initial,i<16?cycle[i%8]:2,i)
 const back=L.clean(initial),keep=L.clean(initial),switchToCall=L.clean(initial)
 for(let i=0;i<16;i++){
  step(back,cycle[i%8],i)
  step(keep,2,i)
  step(switchToCall,1,i)
 }
 const returned=policy(back,id),persistent=policy(keep,id)
 assert(returned.evidence.focus.recovered)
 assert(!returned.evidence.focus.cut)
 assert.equal(returned.evidence.weights[0],1)
 assert(persistent.evidence.weights[2]>.5)
 assert(!persistent.evidence.focus.recovered)
 assert(!policy(switchToCall,id).evidence.focus.recovered)
 assert(returned.responseAt[1][2]<persistent.responseAt[1][2])
 assert.deepEqual(L.clean(JSON.parse(JSON.stringify(back))),back)
 const {trace}=Mind.play(id,v,back[id],2,0,()=>.4)
 assert.deepEqual(trace.g.returned,{n:16,r:[0,0,1000]})
 assert.equal(trace.g.z,0)
 const old=L.clean(back)
 delete old[id].anchors
 assert(L.clean(old)[id].anchors.every(a=>!a.length))
 const bad=L.clean(back)
 bad[id].anchors[0][0][3]=bad[id].hands
 assert.deepEqual(L.clean(bad)[id].anchors[0],[])
 const saved=JSON.stringify(trace)
 for(let i=0;i<50;i++)step(back,cycle[i%8],i)
 assert.equal(back[id].anchors[0].length,6)
 assert.deepEqual(L.clean(back),back)
 assert(!policy(back,id).evidence.focus.recovered)
 assert.equal(saved,JSON.stringify(trace))
}
console.log('PASS bounded references, return, persistence, reversal, snapshot, migration and all C roles')
