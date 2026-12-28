'use strict';

// Completed, public hand records only. Each pair is [occurrences, opportunities].
const Observations = (() => {
  const keys = ['vpip','pfr','steal','fold3bet','foldCbet','foldBet','riverCall',
    'weakShow','checkFold','aggression'];
  const post = a => a.type === 'sb' || a.type === 'bb';
  const attack = a => a.type === 'bet' || a.type === 'raise';
  function latePosition(v) {
    const seats = v.players.filter(p => !p.out).map(p => p.seat);
    const cutoff = seats[(seats.indexOf(v.button) + seats.length - 1) % seats.length];
    return v.button === 0 || v.sb === 0 || (seats.length >= 4 && cutoff === 0);
  }
  // Two public board classes. Later cards cannot relabel an earlier decision.
  function texture(board=[], street) {
    const suits = [0,0,0,0], ranks = new Set();
    for (const c of board.slice(0,street+2)) {
      if (++suits[Math.floor(c/13)] >= 3 || ranks.has(c%13)) return 1;
      ranks.add(c%13);
    }
    return 0;
  }

  function measure(v) {
    const observer = v.observer;
    // A player may have busted or folded after being dealt in. Only out means absent.
    const dealt = v.players.filter(p => !p.out);
    const active = new Set(dealt.map(p => p.seat));
    if (!active.has(0) || observer === 0 || !active.has(observer)) return null;
    const counts = Object.fromEntries(keys.map(k => [k, [0, 0]]));
    function record(k, success) {
      counts[k][0] += Number(success);
      counts[k][1]++;
    }

    const late = latePosition(v);
    const context = {late, responses:[], attacks:0, chances:0, big:0, shown:0, weak:0};
    counts.context = context;
    // A folded player's stack plus contribution gives the exact starting stack.
    // For winners this is an upper bound. Explicit all-in totals below cap it
    // even for a winner who received payouts or an uncalled bet back.
    const chips = v.players.map(p => p.stack + p.total || Infinity);
    let preflopAggressor = -1, played = false, paid = false, couldRaise = false, raised = false;
    let attackedRiver = false, selfRiver = false, pot = 0;

    for (let street = 0; street <= 3; street++) {
      const actions = v.log.filter(a => a.street === street);
      const committed = v.players.map(() => 0), cap = chips.slice();
      let price = street ? 0 : v.big, increment = v.big;
      // Some histories omit forced posts. The BB still sets the bring-in.
      if (!street) {
        committed[v.sb] = Math.min(cap[v.sb], v.small);
        committed[v.bb] = Math.min(cap[v.bb], v.big);
        // At showdown a blind seat absent from a post-free log had no action:
        // it was already all-in. Receiving chips later cannot reopen betting.
        if (v.showdown) {
          for (const i of [v.sb, v.bb]) {
            if (!v.log.some(a => a.seat === i)) active.delete(i);
          }
        }
      }
      for (const a of actions) if (a.allIn) cap[a.seat] = a.to;
      let pressure = null, nRaises = 0, entered = false;
      let actedAt = null, checked = false;
      for (const a of actions) {
        const {seat, type} = a;
        if (post(a)) {
          pot += a.to;
          committed[seat] = a.to;
          if (a.allIn) active.delete(seat);
          continue;
        }
        const aggressive = attack(a), fold = type === 'fold', call = type === 'call';
        // Express a raise as additional chips relative to the pot after calling.
        const ratio = (a.to-price) / Math.max(1,pot+price-committed[seat]);
        // Reconstruct only the public signals a player could associate with this
        // opponent. Calling or folding with no option to raise is not passivity.
        if (street && seat === observer && (aggressive ||
            (cap[seat] > price && [...active].some(i=>i!==seat && cap[i]>price)))) {
          context.chances++;
          if (aggressive) {
            context.attacks++;
            if (ratio>=.85) context.big++;
            if (street===3) selfRiver=true;
          }
        }
        if (seat === 0) {
          // Mirror Dealer.legal, including cumulative short raises. A whole table
          // of all-ins gives a call/fold decision but no chance to raise.
          const canRaise = aggressive || (cap[0] > price &&
            (!actedAt || price - actedAt >= increment) &&
            [...active].some(i => i !== 0 && cap[i] > price));
          if (!street) {
            // Once per preflop decision-hand; neither blind posts nor walks count.
            // Steal is a first-in raise from the cutoff, button or small blind.
            if (!played && !entered && late && canRaise) record('steal', aggressive);
            played = true;
            paid ||= call || aggressive;
            couldRaise ||= canRaise;
            raised ||= aggressive;
          } else {
            // Per postflop decision with a legal option to bet or raise.
            if (canRaise) record('aggression', aggressive);
            if (street === 3 && aggressive) attackedRiver = true;
            if (pressure && (fold || call || aggressive)) {
              context.responses.push({own:pressure.seat===observer, street, size:pressure.size,
                board:texture(v.board,street), action:fold?0:call?1:2, canRaise});
            }
          }

          // Calls and folds by other seats leave the price setter unchanged.
          // A new raise transfers attribution; only an actual response counts.
          if (pressure?.seat === observer && (fold || call || aggressive)) {
            if (!street) {
              if (pressure.threeBet) record('fold3bet', fold);
            } else {
              record('foldBet', fold);
              if (pressure.cbet) record('foldCbet', fold);
              if (checked) record('checkFold', fold);
              if (street === 3) record('riverCall', call);
            }
          }
          checked = type === 'check';
          actedAt = a.to;
        }
        if (aggressive) {
          pressure = {
            seat,
            size:ratio<=5/12?0:ratio<=.625?1:ratio<=.875?2:ratio<=1.175?3:4,
            // A 3-bet response requires hero to have made the first raise.
            threeBet: !street && nRaises === 1 && preflopAggressor === 0,
            // A c-bet is the first flop bet by the final preflop raiser.
            cbet: street === 1 && nRaises === 0 && preflopAggressor === seat
          };
          if (!street) preflopAggressor = seat;
          nRaises++;
          increment = Math.max(increment, a.to - price);
          price = a.to;
        }
        if (call || aggressive) entered = true;
        pot += a.to-committed[seat];
        committed[seat] = a.to;
        if (fold || a.allIn) active.delete(seat);
      }
      for (const i of active) chips[i] -= committed[i];
    }
    if (played) record('vpip', paid);
    if (couldRaise) record('pfr', raised);
    // A revealed high card after river aggression is observable, not proof of intent.
    if (attackedRiver && v.showdown && !v.players[0].folded && typeof v.shownWeak === 'boolean') {
      record('weakShow', v.shownWeak);
    }
    if (selfRiver && v.showdown && !v.players[observer].folded && typeof v.selfShownWeak==='boolean') {
      context.shown=1;
      context.weak=Number(v.selfShownWeak);
    }
    return counts;
  }
  return {measure,latePosition,texture};
})();

// Independent summaries keyed by the agent's permanent ID, never by a seat.
// Counters only. Decisions never read the archive or unexposed cards.
const Learning=(()=>{
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
 const tier=id=>'BAAABCCBAC'[id]
 const keys=['vpip','pfr','steal','fold3bet','foldCbet','foldBet','riverCall','weakShow','checkFold','aggression']
 const decay=Math.pow(.5,1/40)
 const zero=()=>Array(keys.length*2).fill(0)
 // Fixed-size tables, no action history or cards. The first 30 triples store
 // fold/call/raise vs this observer by size, street and board class. The next
 // 15 store public responses to other agents by size and street (controls).
 // Last 9 slots: PFR/opportunities by position, public self-image counters.
 const peers=90, position=135, self=139, width=144
 const empty=()=>Array(width).fill(0)
 const pulse=Math.pow(.5,1/7)
 const round=x=>Math.round(x*1e5)/1e5
 const priors=[.34,.40,.46,.51,.57]
 // Each price band stores at most eight blocks of four distinct hands.
 const band=size=>size<2?0:size===2?1:2
 const blockHands=4, maxBlocks=8, anchorBlocks=6
 const slot=r=>r.own?6*(r.size*3+r.street-1)+3*r.board:peers+3*(r.size*3+r.street-1)
 function stats(src){
  return Array.isArray(src)&&src.length===width&&src.every(x=>Number.isFinite(x)&&x>=0&&x<=1e12)
    ?src.slice():empty()
 }
 function readBands(source,hands,length=6){
  return Array.from({length},(_,i)=>{
   const list=source?.[i]
   if(!Array.isArray(list)||list.length>maxBlocks)return []
   // [hand count, raw F/C/R, decayed F/C/R, last hand number].
   const valid=list.every((b,j)=>Array.isArray(b)&&b.length===8&&
    b.every(x=>Number.isFinite(x)&&x>=0)&&Number.isInteger(b[0])&&
    b[0]>=1&&b[0]<=blockHands&&(!j||b[0]===blockHands)&&
    Math.abs(b[1]+b[2]+b[3]-b[0])<1e-6&&b.slice(4,7).every((x,k)=>x<=b[k+1]+.0001)&&
    Number.isSafeInteger(b[7])&&b[7]>=b[0]&&b[7]<=hands&&(!j||b[7]<list[j-1][7]))
   return valid?list.map(b=>b.slice()):[]
  })
 }
 // Keep a bounded older reference for distinguishing a return from a new
 // change. Only complete evicted blocks qualify, never inferred old votes.
 function readAnchors(source,series){
  return series.map((blocks,i)=>{
   const list=source?.[i]
   if(blocks.length!==maxBlocks||!Array.isArray(list)||list.length>anchorBlocks)return []
   let last=blocks.at(-1)[7]
   for(const b of list){
    if(!Array.isArray(b)||b.length!==4||!b.every(x=>Number.isFinite(x)&&x>=0)||
      Math.abs(mass(b)-blockHands)>1e-6||!Number.isSafeInteger(b[3])||
      b[3]<blockHands||b[3]>last-blockHands)return []
    last=b[3]
   }
   return list.map(b=>b.slice())
  })
 }
 // A forced call facing all-in says nothing about passing up a raise.
 // Repeated responses within one hand share a single vote in each band.
 function track(row,context,hand){
  if(!context?.responses?.length)return
  const observations=new Map(),pooled=[[0,0,0],[0,0,0]]
  for(const r of context.responses){
   if(!r.canRaise)continue
   const k=band(r.size)+(r.own?0:3)
   if(!observations.has(k))observations.set(k,[0,0,0])
   observations.get(k)[r.action]++
   pooled[r.own?0:1][r.action]++
  }
  for(const [k,actions] of observations)vote(row.bands[k],actions,k)
  // Give each hand a single vote across streets and prices. Prefer direct
  // contact when both sources appear in one hand.
  const source=mass(pooled[0])?0:1
  if(mass(pooled[source]))vote(row.pool[source],pooled[source],6+source)
  function vote(list,actions,k){
   if(!list.length||list[0][0]===blockHands){
    list.unshift([0,0,0,0,0,0,0,hand])
    if(list.length>maxBlocks){
     const prev=list.pop(),tail=row.anchors[k]
     tail.unshift([prev[1],prev[2],prev[3],prev[7]])
     if(tail.length>anchorBlocks)tail.pop()
    }
   }
   const b=list[0],factor=decay**(hand-b[7])
   b[0]++
   b[7]=hand
   for(let i=0;i<3;i++){
    const share=actions[i]/mass(actions)
    b[1+i]+=share
    b[4+i]=round(b[4+i]*factor+share)
   }
  }
 }
 function extend(row,id,old){
  if(tier(id)!=='A'){
   row.long=stats(old?.long)
   row.short=stats(old?.short)
  }
  if(tier(id)==='C'){
   row.fast=stats(old?.fast)
   row.bands=readBands(old?.bands,old?.hands||0)
   // Old price tables cannot be pooled without double-counting some hands.
   row.pool=readBands(old?.bands&&old?.pool,old?.hands||0,2)
   row.anchors=readAnchors(old?.anchors,row.bands.concat(row.pool))
  }
  return row
 }
 function clean(source){
  return Array.from({length:10},(_,id)=>{
   const row=source?.[id]
   if(!row||!Number.isSafeInteger(row.hands)||row.hands<1)return null
   for(const list of [row.all,row.recent]){
    if(!Array.isArray(list)||list.length!==2*keys.length||!list.every(x=>Number.isFinite(x)&&x>=0&&x<=1e12))return null
    if(keys.some((_,j)=>list[2*j]>list[2*j+1]))return null
   }
   return extend({hands:row.hands,all:row.all.slice(),recent:row.recent.slice()},id,row)
  })
 }
 function add(bank,id,observation){
  if(!observation)return
  const row=bank[id]??=extend({hands:0,all:zero(),recent:zero()},id)
  if(row.long){
   const c=observation.context
   // Retain existing pooled/contextual counts. New trend summaries start
   // empty and are updated only after the entire hand has settled.
   if(row.bands)track(row,c,row.hands+1)
   const delta=empty()
   if(c){
    for(const r of c.responses)delta[slot(r)+r.action]++
    const pre=observation.pfr
    delta[position+2*Number(c.late)]=pre[0]
    delta[position+2*Number(c.late)+1]=pre[1]
    delta.splice(self,5,c.attacks,c.chances,c.big,c.shown,c.weak)
   }
   for(let i=0;i<width;i++){
    row.long[i]+=delta[i]
    row.short[i]=round(row.short[i]*decay+delta[i])
    if(row.fast)row.fast[i]=round(row.fast[i]*pulse+delta[i])
   }
  }
  row.hands++
  keys.forEach((key,j)=>{
   const pair=observation[key]||[0,0]
   for(let k=0;k<2;k++){
    const i=j*2+k
    row.all[i]+=pair[k]
    row.recent[i]=Math.round((row.recent[i]*decay+pair[k])*1e5)/1e5
   }
  })
 }
 // Public pressure is an estimate of the impression left on a human: how
 // frequently this agent bets, its big bets and openly shown weak river bets.
 // Compare the near-term signal with a stable prior plus its personal baseline.
 function impression(long,fast){
  const rate=(i,j,prior,k)=>(long[self+i]+prior*k)/(long[self+j]+k)
  const change=(i,j,prior,k)=>(fast[self+i]-fast[self+j]*rate(i,j,prior,k))/(fast[self+j]+3)
  return clamp(2*change(0,1,.38,22)+.8*change(2,1,.13,20)+1.3*change(4,3,.16,8),-1,1)
 }
 function sum(a,start,count){
  const total=[0,0,0]
  for(let i=start;i<start+count;i++)total[(i-start)%3]+=a[i]
  return total
 }
 const mass=a=>a[0]+a[1]+a[2]
 const except=(a,b)=>a.map((x,i)=>x-b[i])
 const smooth=(prior,data,k)=>prior.map((x,i)=>(k*x+data[i])/(k+mass(data)))
 // Hierarchical Dirichlet smoothing. Back off to disjoint broader cells when
 // a given texture, street or sizing was rarely seen; never count it twice.
 function baseline(table,r){
  const prior=priors[r.size], start=r.size*18
  const sameSize=sum(table,start,18), sameStreet=sum(table,start+(r.street-1)*6,6)
  const sameBoard=sum(table,slot(r),3)
  let p=smooth([prior,.88-prior,.12],except(sum(table,0,peers),sameSize),16)
  p=smooth(p,except(sameSize,sameStreet),9)
  p=smooth(p,except(sameStreet,sameBoard),6)
  return smooth(p,sameBoard,5)
 }
 // Locate changes on distinct eligible hands. Keep the pre-change reference
 // intact while a streak grows. Calendar decay still limits its influence.
 const plus=(a,b)=>a.map((x,i)=>x+b[i])
 const frequencies=a=>mass(a)>0?a.map(x=>x/mass(a)):null
 const logFit=a=>a.reduce((v,x)=>x>0?v+x*Math.log(x/mass(a)):v,0)
 const mix=(a,b,w)=>a.map((x,i)=>x+(b[i]-x)*w)
 const blank=()=>[0,0,0]
 // Compare non-overlapping groups. The score is a smoothed likelihood
 // contrast, not a probability. Small groups and sparse old evidence pay
 // a penalty before searching across possible changes.
 function gap(x,y){
  const a=x.map(t=>t+.15),b=y.map(t=>t+.15)
  return 2*(logFit(a)+logFit(b)-logFit(plus(a,b)))
 }
 const scale=(v,w)=>v.map(x=>x*w)
 const sub=(a,b)=>a.map((x,i)=>Math.max(0,x-b[i]))
 function contrast(blocks,hands,mode,anchors){
  const ends=[],raw=[blank()],aged=[blank()]
  function append(v,live,last){
   ends.push(last)
   raw.push(plus(raw.at(-1),v))
   aged.push(plus(aged.at(-1),mode===2?scale(live,decay**(hands-last)):v))
  }
  for(const b of blocks)append(b.slice(1,4),b.slice(4,7),b[7])
  const all=aged.at(-1),count=Math.round(mass(raw.at(-1)))
  for(const a of anchors)append(a.slice(0,3),a.slice(0,3),a[3])
  const total=raw.at(-1),fresh=mode===2&&count?decay**(hands-ends[0]):1
  const support=clamp(mass(all)/3,0,1)*Math.sqrt(fresh)
  const splits=[]
  for(let i=1;i<ends.length&&i<=maxBlocks;i++){
   const recent=raw[i],older=sub(total,recent),live=aged[i]
   const n=mass(recent),b=mass(older)
   if(n<4-1e-6)continue
   const confidence=Math.min(1,n/8,b/8,mass(sub(aged.at(-1),live)))
   const score=gap(recent,older)*confidence
   splits.push({i,recent,older,live,score,confidence,priorEnd:ends[i]})
  }
  const whole={recent:total,older:blank(),live:all,score:0}
  const best=splits.reduce((a,b)=>a.score>=b.score?a:b,whole)
  return {...best,count,all,support,splits,raw,aged,ends,change:support*clamp((best.score-5)/5,0,1)}
 }
 // Read the other bettors across the SAME break. Similar earlier play
 // makes them a useful control. If their responses also changed, test
 // for common movement instead of treating them as a stable baseline.
 function compare(own,peer){
  let best=own,high=0,broad=0
  for(const s of own.splits){
   let score=s.score,shared=0
   const i=peer.ends.findIndex(t=>t<=s.priorEnd+1)
   if(i>0&&mass(peer.raw[i])>=4-1e-6){
    const now=peer.raw[i],before=sub(peer.raw.at(-1),now)
    if(mass(before)>=6&&mass(sub(peer.aged.at(-1),peer.aged[i]))>=.75){
     const match=clamp(1-gap(s.older,before)/10,0,1)*peer.support
     const drift=gap(before,now)*Math.min(1,mass(now)/8,mass(before)/8)
     const controls=plus(before,now)
     const weight=match*clamp(1-drift/7,0,1)*Math.min(1,2*mass(s.older)/mass(controls))
     const reference=plus(s.older,scale(controls,weight))
     // Require movement in the direct sample as well as vs the control.
     const adjusted=gap(reference,s.recent)*s.confidence
     score=Math.max(score*.90,Math.min(adjusted,score*1.45+1.2))
     const common=gap(plus(s.older,before),plus(s.recent,now))
     const agreement=common-Math.max(s.score,drift)
     if(agreement>0&&s.score>1.6&&drift>1.6){
      const joint=common*Math.min(1,mass(now)/8,mass(before)/8)*s.confidence*peer.support
      shared=clamp((joint-5)/4,0,1)*clamp(agreement/2.4,0,1)
      score=Math.max(score,joint-1.7)
     }
    }
   }
   if(score>high){best=s;high=score;broad=shared}
  }
  return {...best,score:high,broad}
 }
 // A return needs both edges of an excursion. Compare early + recent
 // against the intervening period, penalizing disagreement between the
 // two endpoints. Never infer a return from the passage of time alone.
 function excursion(history){
  const {raw,aged,splits,support}=history
  if(support<.5||raw.length<7)return null
  let best=null
  for(const s of splits){
   if(mass(s.recent)<6)continue
   for(let j=s.i+2;j<=raw.length-3;j++){
    const early=sub(raw.at(-1),raw[j]),earlyLive=sub(aged.at(-1),aged[j])
    const middle=sub(raw[j],s.recent)
    const weight=Math.min(1,mass(earlyLive),mass(s.recent)/8)*support
    if(weight<.45)continue
    const start=gap(early,middle),end=gap(s.recent,middle)
    if(start<2.4||end<2.4)continue
    const apart=gap(early,s.recent)
    // A large spike can make even two different endpoint styles look
    // relatively close. Also require absolute agreement at both ends.
    const distance=mass(sub(frequencies(early),frequencies(s.recent)))
    if(apart>4.6||distance>.32||apart>=Math.min(start,end))continue
    const score=weight*(gap(plus(early,s.recent),middle)-.85*apart)
    if(score>4&&(!best||score>best.score))
     best={...s,older:early,middle,score,earlyLive}
   }
  }
  return best
 }
 function interpret(history,peer,k,image,pool){
  const f=priors[k===null?2:k+1],prior=[f,.88-f,.12]
  const split=compare(history,peer),back=excursion(history)
  // A convincing ongoing change must not be erased by a weaker excursion.
  const merit=back?back.score-Math.max(0,split.score-back.score):0
  const recovery=clamp((merit-5)/5,0,1)
  const recovered=merit>=10
  const own={...history,...(recovered?back:split)}
  const old=smooth(prior,own.older,1.5)
  const direction=except(smooth(old,own.recent,1),old)
  const increase=direction.map((x,i)=>Math.max(0,x)*(i===1?1+.25*image:i===2?1-.25*image:1))
  const lift=mass(increase)
  const broad=split.broad
  // Two well-populated sources introduce a second search (targeted
  // versus common movement) at every possible break. Charge for extra
  // supported cuts once both pooled histories contain three full blocks.
  // Leave sparse observations and direct-only play untouched.
  const paired=pool[0].count>=12&&pool[1].count>=12&&peer.count>=12
  const cuts=paired?history.splits.filter(s=>mass(s.recent)>=8-1e-6&&mass(s.older)>=8-1e-6).length:0
  const penalty=Math.min(2.25,.70*Math.max(0,cuts-2))
  const trend=own.support*clamp((split.score-penalty-5.1)/4.8,0,1)*(1-recovery)
  // A preference supports pricing before it supports a claim of reversal.
  const preference=own.support*Math.min(.20,lift*.35)*(1-recovery)
  const moved=lift?clamp(trend*.98+(1-trend)*preference,0,.98):0
  const target=lift?moved*(1-broad)/lift:0
  const weights=[1-moved,increase[1]*target,increase[2]*target,moved*broad,increase[0]*target]
  const strength=Math.max(moved,Math.min(.44,(mass(own.all)+.7*mass(peer.all))/10),
    recovered?Math.min(.98,merit/15):0)
  const returned=recovered?{n:mass(back.middle),r:frequencies(back.middle)}:null
  const data=mix(own.all,own.live,trend)
  // Restore the earlier read gradually. Preserve decay and exclude the
  // middle votes from the recovered estimate, even at a window rollover.
  const estimate=back?mix(data,plus(back.live,back.earlyLive),recovery):data
  // Use independent public responses as a weak prior on a return only
  // when they agree with both endpoints. Never include the intervening run.
  if(paired&&back&&recovery>0&&mass(peer.all)>=4){
   const agree=Math.max(gap(back.older,peer.all),gap(back.recent,peer.all))
   const strength=2*recovery*clamp(1-agree/6,0,1)
   for(let i=0;i<3;i++)estimate[i]+=strength*peer.all[i]/mass(peer.all)
  }
  return {k,n:mass(own.recent),b:mass(own.older),u:mass(peer.recent),
   r:frequencies(own.recent),h:frequencies(own.older),p:frequencies(peer.recent),
   strength,weights,cut:trend>=.55&&moved>=.5,trend,recovered,returned,estimate,
   own:{all:own.all},others:{all:peer.all,live:peer.live,change:peer.change},
   direct:pool[0].count,peer:pool[1].count,pooled:k===null}
 }
 // Model continuation and conditional re-raising separately. Only actual
 // continuations inform the second rate. Blend predictions, never add the
 // counts of a price band to the pooled counts that already include it.
 function forecast(p,local,pooled){
  const conditional=q=>q[2]/Math.max(1e-9,q[1]+q[2])
  function predict(signal){
   const {others,trend,weights,estimate:d}=signal
   const c=mix(others.all,others.live,others.change)
   const trust=(.68+.25*weights[3])/(1+mass(d)/4)*(1-.85*trend*(1-weights[3]))
   const control=trust*Math.min(1,7/Math.max(.01,mass(c)))
   const evidence=d.map((x,i)=>x+control*c[i])
   const prior=signal.pooled?3.8:2.7
   const fold=(evidence[0]+prior*p[0])/(mass(evidence)+prior)
   const calls=evidence[1],raises=evidence[2]
   const k=4-1.9*trend
   const reRaise=(raises+k*conditional(p))/(calls+raises+k)
   return [fold,reRaise]
  }
  const weight=mass(local.own.all)+.55*mass(local.others.all)
  const share=clamp(weight/6,0,1)
  const [fold,raise]=mix(predict(pooled),predict(local),share)
  return [fold,(1-fold)*(1-raise),(1-fold)*raise]
 }
 const locked=p=>[p[0],p[1]+p[2],0]
 // Each statistic shrinks towards a neutral reference as evidence dwindles.
 // A hundred hands with no 3-bet opportunity say nothing about folding to one.
 function tune(base,row,mode,weight=1,heat=0){
  const adjusted={...base},list=mode===2?row?.recent:row?.all
  const adapt=base.adaptability*weight
  function evidence(key,prior,shrink=7){
   const i=keys.indexOf(key)*2,total=list?.[i+1]||0
   if(total<1.9||!adapt)return 0
   return clamp((list[i]-total*prior)/(total+shrink)*2.6,-1,1)
  }
  const action=evidence('aggression',.37),wide=evidence('vpip',.32,12),raises=evidence('pfr',.21,12)
  const steal=evidence('steal',.35),three=evidence('fold3bet',.52,4)
  const cbet=evidence('foldCbet',.46,5),fold=evidence('foldBet',.44)
  const river=evidence('riverCall',.43,5),weak=evidence('weakShow',.13,6)
  const giveUp=evidence('checkFold',.52,5)
  const upset=base.tilt*heat
  // Limit both absolute and proportional shifts around a fixed starting point.
  function shift(key,delta,limit=.14,mood=0){
   const x=base[key],cap=Math.min(limit,.55*x,.55*(1-x))
   const learned=clamp(delta,-cap,cap)*adapt
   adjusted[key]=x+clamp(learned+mood*upset,-cap,cap)
  }
  shift('loose',.085*steal+.045*raises+.07*three)
  shift('fold3bet',-.14*raises-.04*steal)
  shift('aggression',.12*three+.07*wide+.05*fold,.14,.135)
  shift('bluff',.15*fold+.08*giveUp-.095*river+.035*three,.12)
  shift('call',.075*action+.065*raises+.11*weak+.075*steal,.14,.11)
  shift('slow',.12*action+.055*raises)
  shift('risk',-.065*fold+.045*river,.14,.16)
  shift('cbet',.17*cbet+.05*giveUp+.04*fold,.16)
  shift('doubleBarrel',.095*fold+.06*giveUp+.025*cbet)
  shift('tripleBarrel',.09*fold-.12*river)
  shift('checkRaise',.125*action+.045*raises)
  shift('bluffCatch',.19*weak+.10*action+.035*raises,.16)
  return adjusted
 }
 // Levels 0,1,2 correspond to original, memory and mind game. This is a
 // read-only prediction: no calls to add(), no RNG, same tilt at every level.
 // n and folds are all postflop response opportunities and folds vs this
 // agent (preflop: 3-bets), fractional for gradually decayed memory.
 function policy(id,base,row,mode,weight,heat,v,level=2){
  const active=level>0&&weight>0&&base.adaptability>0&&row
  const out=tune(base,active?row:null,mode,weight,heat)
  const list=active&&(mode===2?row.recent:row.all)
  const table=active&&(mode===2?row.short:row.long)
  const mind=table&&level>=2&&tier(id)==='C'
  const street=v.street||0
  const k=street?10:6
  const n=list?.[k+1]||0,folds=list?.[k]||0
  const image=mind?impression(table,row.fast):0
  out.evidence={n,folds,image,weights:[]}
  out.maskSizes=0
  out.confidence=street&&n>=1.9?weight*base.adaptability*n/(n+6):0
  out.foldAt=priors.map(p=>(p*9+folds)/(9+n))
  if(tier(id)==='C'&&street){
   out.responseAt=out.foldAt.map(f=>[f,(1-f)*.8,(1-f)*.2])
   out.lockedAt=out.responseAt.map(locked)
  }
  if(!table)return out
  const strength=base.adaptability*weight
  function shift(key,delta){
   const x=base[key],cap=Math.min(.18,x*.66,(1-x)*.66)
   out[key]=x+clamp(out[key]-x+strength*delta,-cap,cap)
  }
  if(!street){
   // Mia reads the opening range; Iris specializes in blind defense.
   const late=Observations.latePosition(v), i=position+2*Number(late)
   const opportunities=table[i+1]
   if(opportunities>=1.9){
    const edge=clamp((table[i]-opportunities*(late?.31:.18))/(opportunities+6),-.5,.5)
    const heroOpened=v.log?.some(x=>x.seat===0&&x.street===0&&x.type==='raise')
    const attention=id===7&&late?1.75:id===0?1.4:1
    if(heroOpened){
     shift('loose',edge*.18*attention)
     shift('call',edge*.23*attention)
     shift('aggression',edge*.16*attention)
    }
   }
   return out
  }
  // Preserve the memory-only policy exactly, including on sparse histories.
  let memory=out.responseAt
  if(n>=1.9 && mass(sum(table,0,peers))>=1.9){
   const board=Observations.texture(v.board,street)
   const before=out.foldAt
   memory=priors.map((_,size)=>baseline(table,{own:true,size,street,board}))
   out.foldAt=memory.map(p=>p[0])
   if(out.responseAt){
    out.responseAt=memory
    out.lockedAt=memory.map(locked)
   }
   const edge=n/(n+5)*(out.foldAt[1]-before[1])
   shift('bluff',edge*.16)
   shift(['','cbet','doubleBarrel','tripleBarrel'][street],edge*(id===4?.48:.22))
  }
  if(!mind)return out
  // Level 3 is an offline comparison withholding other bettors' observations.
  const directOnly=level===3
  const read=(blocks,k,peer=false)=>directOnly&&peer?contrast([],row.hands,mode,[]):
   contrast(blocks,row.hands,mode,row.anchors?.[k]||[])
  const pool=[read(row.pool[0],6),read(row.pool[1],7,true)]
  const signals=[0,1,2].map(k=>interpret(read(row.bands[k],k),
    read(row.bands[k+3],k+3,true),k,image,pool))
  const combined=interpret(...pool,null,image,pool)
  const density=s=>mass(s.own.all)+mass(s.others.all)
  const rank=s=>s.recovered?s.strength:s.trend
  const specific=signals.reduce((a,b)=>rank(a)>rank(b)||
   (rank(a)===rank(b)&&density(a)>=density(b))?a:b)
  // V4 retains its contextual baseline. The new two-hand gate requires
  // genuinely distinct observations collected since pooling was introduced.
  if(combined.direct+combined.peer<2||Math.max(density(combined),density(specific))<1.25)return out
  const focus=density(specific)>=.7*density(combined)||specific.cut||specific.recovered?specific:combined
  if(focus.pooled)focus.k=specific.k
  const support=Math.max(density(combined),density(specific))
  out.evidence={n,folds,image,applied:true,weights:focus.weights,peers:focus.peer,focus}
  out.responseAt=memory.map((p,i)=>forecast(p,signals[band(i)],combined))
  out.lockedAt=out.responseAt.map(locked)
  out.foldAt=out.responseAt.map(p=>p[0])
  out.adaptAt=out.responseAt.map((p,i)=>except(p,memory[i]))
  // Downweight early reads and only apply them to this player. The other
  // live players in a multiway pot retain their own neutral price curves.
  out.confidence=Math.max(out.confidence,strength*support/(support+3.5))
  const i=[1,2,3][focus.k]
  const [fold,call,raise]=out.adaptAt[i]
  const [,moreCalls,moreRaises,broad,moreFolds]=focus.weights
  // A table-wide trend affects pricing but is weaker evidence of targeting.
  const reads=1-.35*broad
  const caught=reads*Math.max(0,call)+.15*moreCalls
  const targeted=reads*Math.max(0,raise)+.15*moreRaises
  const retreat=reads*Math.max(0,fold)+.15*moreFolds
  const pressure=retreat-caught-targeted
  // A frequent caller is a source of value, a frequent re-raiser can
  // make a thin bet expensive. Preserve the individual pricing style.
  out.playerRead=strength*clamp(support/4,0,1)
  const lastRaise=v.log?.findLast(a=>a.street===street&&(a.type==='bet'||a.type==='raise'))
  if(lastRaise?.seat===0&&lastRaise.type==='raise'){
   shift('call',(id===5?.49:.33)*targeted)
   shift('risk',.2*targeted)
  }
  const line=['','cbet','doubleBarrel','tripleBarrel'][street]
  if(id===6){
   // Theo prices thin leads more conservatively when he expects resistance.
   shift('bluff',.48*pressure)
   shift(line,.35*pressure)
   shift('aggression',.32*caught-.22*targeted)
   shift('bluffCatch',.34*targeted)
  }else if(id===5){
   // Luna takes immediate value from callers and invites aggressive raises.
   shift('slow',.42*targeted-.56*caught-.15*retreat)
   shift('checkRaise',.41*targeted-.14*caught)
   shift('aggression',.42*caught-.13*targeted)
   shift('bluff',.32*pressure)
  }else if(id===9){
   // Zoe mixes more sizes and gives fewer inexpensive bluff opportunities.
   const small=sum(table,0,36),large=sum(table,54,36)
   const response=a=>(a[0]+2)/(mass(a)+4)
   const gap=mass(small)&&mass(large)?Math.abs(response(large)-response(small)):0
   out.maskSizes=clamp(strength*focus.strength*(.68+gap),0,.80)
   shift('slow',.28*targeted-.22*caught)
   shift('bluff',.30*pressure)
   shift('aggression',.26*caught-.24*targeted)
   shift(line,.24*pressure)
  }
  return out
 }
 function heatAfter(prev,netBB){
  return netBB<0?Math.min(1,prev*.70+Math.min(.70,Math.max(0,-netBB-1)/50)+(prev>0?.075:.025))
    :Math.max(0,prev*.55-(netBB>0?.15:.035))
 }
 return {clean,add,tune,heatAfter,policy,tier}
})();
