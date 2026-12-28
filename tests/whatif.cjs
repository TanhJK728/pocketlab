// Fixed, synthetic public histories and hand-computed payoffs only.
// No completion sampling, equity estimation, persisted data or browser state.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const code=['engine','whatif'].map(f=>fs.readFileSync(path.join(__dirname,'../docs/'+f+'.js'),'utf8')).join('\n')
const {Dealer,W}=Function(code+'\nreturn {Dealer,W:WhatIf}')()
const forbid=()=>{throw Error('read outside public decision prefix')}
function guard(o,key){Object.defineProperty(o,key,{get:forbid})}
const ex=W.example(),x=ex.s.hands[0]
for(const key of ['deck','scores','payouts','pot','refunds','best'])guard(x,key)
for(const key of ['profiles','adjustments','memory','ids'])guard(ex.s,key)
guard(x.players,1);guard(x.players,2)
for(const a of x.log)guard(a,'note')
guard(x.log,9);guard(x.board,4)
const h=W.position(ex),l=Dealer.legal(h)
assert.equal(h.log.length,9)
assert.equal(h.actor,0)
assert.equal(h.street,2)
assert.equal(h.pot,220)
assert.deepEqual([l.call,l.minTo,l.maxTo],[85,170,935])
assert.deepEqual(h.players.map(p=>p.hole),[[12,10],[],[]])
assert.deepEqual(h.board,[9,5,26,23])
assert.deepEqual(h.deck,[])
const options=W.choices(h,301)
assert.deepEqual(options.map(o=>o.type).slice(0,2),['call','fold'])
assert.deepEqual(options.filter(o=>o.to).map(o=>o.to),[170,238,301,314,390,935])
assert(!W.choices(h,169).some(o=>o.to===169))
guard(x.log,6);guard(x.board,3)
const flop=W.position({...ex,action:6})
assert.deepEqual(flop.board,[9,5,26])
assert.equal(flop.pot,65)
assert.equal(W.choices(flop)[0].type,'check')
assert.equal(W.choices(flop)[1].type,'bet')
guard(x.log,2);guard(x.board,0)
const first=W.position({...ex,action:undefined})
assert.deepEqual(first.board,[])
assert.equal(first.pot,15)

// Reconstruct a short tournament BB. At hand #4 the 10-chip BB rounds
// up to 16. Seat 1 has busted and seat 2 can only post 11.
const prev={players:[{stack:2989},{stack:0},{stack:11}]}
const hand={status:'done',players:[{hole:[1,2]}],board:[],
 log:[{seat:0,type:'sb'},{seat:2,type:'bb'}]}
const tourney={index:3,action:2,s:{bb:10,count:3,depth:100,interval:3,tourney:true,hands:[null,null,prev,hand]}}
const short=W.position(tourney)
assert.equal(short.big,16)
assert.equal(short.button,0)
assert.equal(short.players[1].out,true)
assert.equal(Dealer.legal(short).call,3)
assert.deepEqual(W.choices(short).map(a=>a.type),['call','fold'])
// The same preceding public stacks at a cash table imply a re-buy.
const cash=W.position({...tourney,s:{...tourney.s,tourney:false,
 hands:[null,null,prev,{...hand,log:[{seat:1,type:'sb'},{seat:2,type:'bb'}]}]}})
assert.equal(cash.players[1].stack,995)

// A short all-in cannot reopen a full raise. Three live seats.
const shortRaise={index:1,action:5,s:{bb:10,count:3,depth:100,tourney:true,interval:3,
 hands:[{players:[{stack:1950},{stack:50},{stack:1000}]},
  {...hand,log:[{seat:1,type:'sb'},{seat:2,type:'bb'},
   {seat:0,street:0,type:'raise',to:40},{seat:1,street:0,type:'raise',to:50},
   {seat:2,street:0,type:'call'}]}]}}
const capped=W.position(shortRaise)
assert.equal(Dealer.legal(capped).call,10)
assert(!Dealer.legal(capped).canRaise)
assert.equal(capped.pot,140)

// Two fixed paired payoff vectors. Fold is flat at the decision point.
const run=W.study(short)
W.record(run,[6,0]);W.record(run,[-2,0])
const [call,fold]=W.summary(run)
assert.equal(call.mean,2)
assert.equal(call.se,4)
assert.equal(call.gain,.5)
assert.equal(call.loss,.5)
assert.equal(call.diffSE,0)
assert.equal(fold.flat,1)
assert.equal(fold.diff,-2)
assert.equal(fold.diffSE,4)
assert.equal(W.summary(run,1)[0].diff,2)
console.log('PASS What If public prefixes, legal prices, cash re-buy, tournament, short all-ins and paired arithmetic')
