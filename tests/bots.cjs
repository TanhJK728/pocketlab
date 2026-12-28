// Read only the local policy. Supplied equities isolate decisions from sampling.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
let strength=.72;
const cards={
  equity:()=>({equity:strength,tie:0}),
  score:()=>0, category:()=>0, preflop:()=> 'QJo'
};
const Bots=Function('Cards',fs.readFileSync(path.join(__dirname,'../docs/bots.js'),'utf8')+'\nreturn Bots;')(cards);
const keys='loose aggression bluff call slow risk position cbet doubleBarrel tripleBarrel fold3bet checkRaise bluffCatch adaptability tilt'.split(' ');
assert.deepEqual(Bots.params.map(p=>p.key),keys);
const expected=['31 82 11 30 12 49 86','84 20 4 96 31 31 17','88 92 40 56 4 95 37','12 45 2 12 18 14 60','68 83 26 46 16 67 72','43 46 8 66 71 46 66','42 61 8 43 18 31 80','46 73 29 31 11 47 99','76 60 19 75 21 93 31','50 66 14 49 23 53 69'];
assert.equal(Bots.profiles.length,10);
for(const p of Bots.profiles){
  assert(Object.isFrozen(p));
  assert(keys.every(k=>p[k]>=0 && p[k]<=1));
  assert.deepEqual(keys.slice(0,7).map(k=>p[k]),expected[p.id].split(' ').map(s=>Number(s)/100));
}
const event=(street,seat,type)=>({street,seat,type});
const pre=[event(0,0,'raise'),event(0,1,'call')];
const continuation=s=>[event(s,0,'bet'),event(s,1,'call')];
function spot(street,log,bet=0){
  return {actor:0,board:[5,19,40,34,46].slice(0,street?street+2:0),street,big:10,log,
    pot:100+bet,players:[
      {seat:0,stack:1000,hole:[10,22],total:50,bet:0,folded:false},
      {seat:1,stack:1000,total:50+bet,bet,folded:false,get hole(){throw Error('private cards');}}
    ],
    legal:{current:bet,call:bet,canRaise:true,minTo:Math.max(10,2*bet),maxTo:1000},
    get deck(){throw Error('deck');}
  };
}
const at=(v,patch,q=.5)=> {
  const d=Bots.decide({...Bots.profiles[9],...patch},v,()=>q);
  if (d.type==='raise') assert(v.legal.canRaise && Number.isInteger(d.to) && d.to>=v.legal.minTo && d.to<=v.legal.maxTo);
  if (d.type==='call'||d.type==='fold') assert(v.legal.call>0);
  if (d.type==='check') assert.equal(v.legal.call,0);
  if (d.bluff) assert.equal(d.type,'raise');
  return d;
};
const seq=[...pre,...continuation(1),...continuation(2)];
for(const [s,key,label] of [[1,'cbet',/持续下注/],[2,'doubleBarrel',/二枪/],[3,'tripleBarrel',/三枪/]]){
  const v=spot(s,[...seq.slice(0,2*s),event(s,1,'check')]);
  assert.equal(at(v,{[key]:0}).type,'check');
  const d=at(v,{[key]:1});
  assert.equal(d.type,'raise'); assert.match(d.reason,label); assert.equal(d.bluff,false);
}
for (const interrupted of [
  [...pre,event(1,1,'check'),event(1,0,'check'),...continuation(2)],
  [...pre,event(1,0,'bet'),event(1,1,'raise'),event(1,0,'call'),...continuation(2)],
  [event(0,0,'raise'),event(0,1,'raise'),event(0,0,'call'),...continuation(1),...continuation(2)]
]) assert.doesNotMatch(at(spot(3,interrupted),{tripleBarrel:1}).reason,/三枪/);
strength=.08;
const bluff=at(spot(3,seq),{tripleBarrel:.9,bluff:.4},.3);
assert.equal(bluff.bluff,true);assert.match(bluff.reason,/三枪.*诈唬/);
assert.equal(at(spot(3,seq),{tripleBarrel:.1,bluff:.4},.3).type,'check');
strength=.80;
const trap=spot(2,[event(2,0,'check'),event(2,1,'bet')],30);
assert.equal(at(trap,{checkRaise:0}).type,'call');
assert.match(at(trap,{checkRaise:1}).reason,/过牌加注/);
trap.legal.canRaise=false;
assert.equal(at(trap,{checkRaise:1}).type,'call');
strength=.35;
const river=spot(3,[event(3,1,'bet')],50);
assert.equal(at(river,{call:.56,risk:.95,bluffCatch:0}).type,'fold');
assert.match(at(river,{call:.56,risk:.95,bluffCatch:1}).reason,/抓诈唬/);
strength=.08;
assert.equal(at(river,{bluffCatch:1}).type,'fold');
strength=.55;
const reraised=spot(0,[event(0,0,'raise'),event(0,1,'raise')],90);
Object.assign(reraised.players[0],{bet:30,total:30});
reraised.players[1].total=90;reraised.pot=120;
Object.assign(reraised.legal,{call:60,minTo:150});
assert.equal(at(reraised,{fold3bet:1},.96).type,'fold');
const defend=at(reraised,{fold3bet:0},.96);
assert.equal(defend.type,'call');assert.match(defend.reason,/3-bet/);
console.log('Policy checks passed: fixed profile values, 3-bet response, bets across streets, interruptions, bluff flags, check-raise, catch and legality.');

// Regressions: pricing, public-only observations, policy mass and counterfactuals.
// The conditional distributions use fixed input equities and no sampling.
function humanSpot(stack,street=3,bet=0) {
  const v=spot(street,bet?[event(street,0,'bet')]:[],bet)
  v.actor=1
  v.players.reverse().forEach((p,i)=>p.seat=i)
  v.players[1].stack=stack
  v.legal={...v.legal,maxTo:stack,minTo:Math.min(stack,v.legal.minTo)}
  return v
}
function policy(profile,v,eq,tie=0) {
  const d=Bots.analyze(profile,v,{equity:eq,tie})
  let sum=0
  for (const a of d) {
    assert(a.prob>0 && a.prob<=1)
    assert.equal(Bots.choose(d,()=>sum+a.prob/2),a)
    if (a.type==='raise') {
      assert(v.legal.canRaise && Number.isInteger(a.to) && a.to>=v.legal.minTo && a.to<=v.legal.maxTo)
    } else assert(v.legal.call>0 ? ['fold','call'].includes(a.type) : a.type==='check')
    sum+=a.prob
  }
  assert(Math.abs(sum-1)<1e-10)
  return d
}
const sizes=d=>d.filter(x=>x.type==='raise').map(x=>x.to)
const totalRaise=d=>d.reduce((s,x)=>s+(x.type==='raise'?x.prob:0),0)
const mix=d=>d.filter(x=>x.type==='raise').map(x=>x.prob/totalRaise(d))
const max=Bots.profiles[8],theo=Bots.profiles[6],zoe=Bots.profiles[9]
const deep=humanSpot(500)
assert.deepEqual(sizes(policy(max,humanSpot(120),.88)),[33,50,75,100])
assert.deepEqual(sizes(policy(max,deep,.88)),[33,50,75,100,135])
assert.deepEqual(sizes(policy(max,humanSpot(27,3,20),.97)),[27])
const shortRival=humanSpot(600)
shortRival.players[0].stack=50
assert.deepEqual(sizes(policy(max,shortRival,.92)),[33,50])
const minimum=humanSpot(600,3,50)
assert.deepEqual(sizes(policy(max,minimum,.9)),[117,150,200,250,320])
assert.equal(policy(theo,humanSpot(100,3,70),.5,1)[0].type,'call')
const active={confidence:.9,foldAt:[.08,.08,.08,.08,.08]}
const tight={confidence:.9,foldAt:[.8,.8,.8,.8,.8]}
assert(totalRaise(policy({...theo,...active},deep,.08))<totalRaise(policy({...theo,...tight},deep,.08)))
assert.deepEqual(policy({...theo,...active,confidence:0},deep,.08),policy(theo,deep,.08))
assert(totalRaise(policy(max,deep,.56))<totalRaise(policy(max,deep,.08)))
const masked={...zoe,...active,maskSizes:1}
const thin=mix(policy(masked,deep,.05)),thick=mix(policy(masked,deep,.98))
assert(thin.every((x,i)=>Math.abs(x-thick[i])<1e-12))
const other=humanSpot(500)
other.players.unshift({folded:true,stack:1000,seat:0})
other.players[1].seat=1
other.players[2].seat=2
other.actor=2
assert.deepEqual(policy({...theo,...active},other,.08),policy({...theo,...tight},other,.08))
console.log('Pricing, effective stacks, distribution normalization, adaptation, size masking and no transfer of human fold estimates to another player passed.')

// Hold fold predictions and personality fixed. Change only the fraction of
// continuing players expected to raise instead of calling.
const buckets=fn=>Array.from({length:5},(_,i)=>fn(i))
const remembered={
  ...theo,confidence:.7,foldAt:buckets(()=>.45),
  responseAt:buckets(()=>[.45,.45,.10]),
  lockedAt:buckets(()=>[.42,.58,0])
}
const fighting={
  ...remembered,responseAt:buckets(()=>[.45,.25,.30]),
  adaptAt:buckets(()=>[0,-.20,.20])
}
assert.deepEqual(Bots.quote(fighting,deep,50),{index:1,canRaise:true,probs:[.45,.25,.30]})
assert.equal(Bots.quote(fighting,{__proto__:deep,pot:120},50).index,0)
assert.deepEqual(Bots.quote(fighting,minimum,150),{index:1,canRaise:true,probs:[.45,.25,.30]})
assert.deepEqual(Bots.quote(fighting,shortRival,135),{index:1,canRaise:false,probs:[.42,.58,0]})
assert.deepEqual(Bots.quote(fighting,humanSpot(27,3,20),27),{index:0,canRaise:false,probs:[.42,.58,0]})
for (const invalid of [9,50.5,501,NaN]) assert.equal(Bots.quote(fighting,deep,invalid),null)
assert.equal(Bots.quote(fighting,minimum,99),null)
assert.equal(Bots.quote(fighting,other,50),null)
assert.equal(Bots.quote(theo,deep,50),null)
assert.equal(Bots.quote(fighting,humanSpot(500,0),50),null)
assert.equal(Bots.quote(fighting,{__proto__:deep,legal:{...deep.legal,canRaise:false}},50),null)
const three={__proto__:deep,players:deep.players.concat({seat:2,stack:500,total:50,bet:0})}
assert.equal(Bots.quote(fighting,three,50),null)
assert.deepEqual(policy(fighting,three,.35),policy(remembered,three,.35))
assert.deepEqual(policy({...fighting,confidence:0},deep,.35),policy(theo,deep,.35))
const locked=humanSpot(30)
assert.deepEqual(policy(fighting,locked,.91),policy(remembered,locked,.91))
assert(totalRaise(policy(fighting,deep,.35))<totalRaise(policy(remembered,deep,.35)))
const flop=humanSpot(500,1)
assert(totalRaise(policy(fighting,flop,.93))>totalRaise(policy(remembered,flop,.93)))
console.log('Three-way response pricing, legal targets, locked action and strength-sensitive changes passed.')
