// Deterministic, fixed-equity policy and decision-archive integration checks.
'use strict'
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const source=['engine','bots','learning','mind'].map(f=>readFileSync(join(__dirname,'../docs',f+'.js'),'utf8')).join('\n')
const {Learning:L,Observations:O,Dealer,Cards,Mind}=Function(source+'\nreturn {Learning,Observations,Dealer,Cards,Mind}')()
const bank=L.clean()
const v={button:0,sb:0,bb:1,big:10,small:5,observer:1,actor:1,street:3,board:[4,19,23,35,42],pot:100,
 players:[{seat:0,stack:800,total:50,bet:0,folded:false,get hole(){throw Error('hidden cards')}},
  {seat:1,stack:800,total:50,bet:0,folded:false,hole:[2,13]}],
 log:[],legal:{current:0,canRaise:true,minTo:10,maxTo:800,call:0},
 get deck(){throw Error('private deck')}}
const observation=O.measure({__proto__:v,log:[[0,0,'sb',5],[0,1,'bb',10],[0,0,'call',10],[0,1,'check',10],
 [3,1,'bet',10],[3,0,'call',10]].map(([street,seat,type,to])=>({street,seat,type,to}))})
let estimates=0
Cards.equity=()=>{estimates++;return {equity:.05,tie:0}}
function check(id){
 const old=JSON.stringify(bank),n=estimates
 const {decision,trace:m}=Mind.play(id,v,bank[id],1,.15,()=>.99)
 assert.equal(estimates,n+1)
 assert.equal(JSON.stringify(bank),old)
 assert.equal(m.s.length,L.tier(id)==='C'?3:2)
 for(let i=0;i<m.s.length;i++){
  const r=Mind.row(m,i)
  assert.equal(r.length,m.t.length+2)
  assert.equal(r.reduce((a,b)=>a+b),1000)
  assert(r.every(x=>Number.isInteger(x)&&x>=0))
 }
 assert(decision.prob>0)
 return m
}
const first=check(6)
assert.equal(Mind.change(first,1)+Mind.change(first,2),0)
for(const id of [8,7,5,6,9]){
 for(let i=0;i<7;i++)L.add(bank,id,observation)
 const m=check(id)
 assert(Mind.change(m,1)>0)
 if(L.tier(id)==='C'){
  assert(Mind.change(m,2)>0)
  assert.equal(m.d,0)
  assert.equal(m.w.reduce((a,b)=>a+b),1000)
 }
 const record={mindVersion:1,hands:[{log:[{seat:1,street:3,note:{m}}]}]}
 assert.equal(Mind.highlight(record),null)
 record.ended=1
 const frozen=JSON.parse(JSON.stringify(record))
 L.add(bank,id,observation)
 assert.deepEqual(Mind.highlight(frozen,1).a.note.m,m)
 assert.equal(Mind.highlight(frozen,2),null)
}
const sidePot={__proto__:v,players:[{seat:0,stack:0,bet:0,total:50},v.players[1],{seat:2,stack:200,bet:0,total:50}]}
const side=Mind.play(6,sidePot,bank[6],1,.15,()=>.9).trace
assert.equal(Mind.change(side,1)+Mind.change(side,2),0)
assert(!('w' in side))
const declassified=Dealer.view({__proto__:v,log:[{seat:1,street:3,type:'bet',amount:30,to:30,note:{m:first}}]},1)
assert.deepEqual(declassified.players[0].hole,[])
assert(!('note' in declassified.log[0]))
assert(!('deck' in declassified))
console.log('PASS shared equity, normalized decisions, layer differences, unaltered memory, archive gating, masked logs')
