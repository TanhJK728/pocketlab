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
 const initial=[.57,.16,.12,.15]
 const slot=r=>r.own?6*(r.size*3+r.street-1)+3*r.board:peers+3*(r.size*3+r.street-1)
 function stats(src){
  return Array.isArray(src)&&src.length===width&&src.every(x=>Number.isFinite(x)&&x>=0&&x<=1e12)
    ?src.slice():empty()
 }
 function scores(src){
  return Array.isArray(src)&&src.length===4&&src.every(x=>Number.isFinite(x)&&Math.abs(x)<=6)
    ?src.slice():[0,0,0,0]
 }
 function extend(row,id,old){
  if(tier(id)!=='A'){
   row.long=stats(old?.long)
   row.short=stats(old?.short)
  }
  if(tier(id)==='C'){
   row.fast=stats(old?.fast)
   row.odds=scores(old?.odds)
   row.recentOdds=scores(old?.recentOdds)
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
   // Forecast using precisely the previous completed hands. Even the first
   // action and eventual showdown in THIS hand cannot affect these scores.
   if(row.fast){
    updateOdds(row.odds,row.long,row.fast,c,1)
    updateOdds(row.recentOdds,row.short,row.fast,c,decay)
   }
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
 function weights(score){
  const raw=score.map((x,i)=>initial[i]*Math.exp(x))
  const z=raw.reduce((a,b)=>a+b)
  return raw.map(x=>x/z)
 }
 // Each hypothesis predicts [fold,call,raise]. H0 habitual. H1 catches more
 // bluffs against an aggressive image. H2 raises against a cautious image.
 // H3 transfers the player's recent shift against other opponents in spots
 // with a comparable price. Without controls, it predicts exactly H0.
 function forecasts(table,fast,image,r){
  const p=baseline(table,r)
  const price=peers+9*r.size
  const typical=smooth(p,sum(table,price,9),5)
  const recent=smooth(typical,sum(fast,price,9),3)
  const move=Math.max(0,image)*.65*p[0]
  const attack=r.canRaise?Math.max(0,-image)*.54*p[0]:0
  const h=[
   p,
   [p[0]-move,p[1]+move,p[2]],
   [p[0]-attack,p[1],p[2]+attack],
   p.map((x,j)=>Math.max(.05*x,x+1.4*(recent[j]-typical[j])))
  ]
  return h.map(a=>{
   if(!r.canRaise){a[1]+=a[2];a[2]=0}
   const z=mass(a)
   return a.map(x=>x/z)
  })
 }
 function updateOdds(score,table,fast,context,discount){
  const image=impression(table,fast)
  // Log odds relative to H0, bounded so contrary evidence can recover.
  // Split the evidence budget across correlated decisions in a single hand.
  const trials=context?.responses.filter(r=>r.own)??[]
  for(let i=1;i<4;i++)score[i]*=discount
  for(const r of trials){
   const h=forecasts(table,fast,image,r)
   for(let i=1;i<4;i++){
    score[i]+=Math.log(h[i][r.action]/h[0][r.action])/trials.length
   }
  }
  for(let i=1;i<4;i++)score[i]=round(clamp(score[i],-6,6))
 }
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
  const w=mind?weights(mode===2?row.recentOdds:row.odds):[]
  out.evidence={n,folds,image,weights:w}
  out.maskSizes=0
  out.confidence=street&&n>=1.9?weight*base.adaptability*n/(n+6):0
  out.foldAt=priors.map(p=>(p*9+folds)/(9+n))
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
  // Pre-upgrade counters carry no street, size or board detail. Preserve
  // their pooled estimate until there is enough new contextual evidence.
  if(n<1.9 || mass(sum(table,0,peers))<1.9)return out
  const board=Observations.texture(v.board,street)
  const before=out.foldAt
  let mindChange=0
  out.foldAt=priors.map((_,size)=>{
   const r={own:true,size,street,board,canRaise:true}
   if(!mind)return baseline(table,r)[0]
   const h=forecasts(table,row.fast,image,r)
   const prediction=w.reduce((a,x,i)=>a+x*h[i][0],0)
   mindChange+=(prediction-h[0][0])/5
   return prediction
  })
  const certainty=n/(n+5)
  const edge=certainty*(out.foldAt[1]-before[1])
  shift('bluff',edge*.16)
  shift(['','cbet','doubleBarrel','tripleBarrel'][street],edge*(id===4?.48:.22))
  if(!mind)return out
  out.evidence.applied=true
  out.evidence.peers=mass(sum(table,peers,position-peers))
  const caught=Math.max(0,image)*w[1]*certainty
  const targeted=Math.max(0,-image)*w[2]*certainty
  // Theo follows the posterior closely, Luna changes traps as her public
  // image changes, Zoe reduces tells from sizing and mixes her lines more.
  if(id===6){
   shift('bluff',mindChange*.54*certainty)
   shift('aggression',caught*.17)
   shift('bluffCatch',targeted*.24)
  }else if(id===5){
   shift('slow',targeted*.38-caught*.4)
   shift('checkRaise',targeted*.32)
   shift('aggression',caught*.24)
   // A tight public image still respected by the player lets Luna steal.
   shift('bluff',(mindChange*.35+.12*Math.max(0,-image)*w[0])*certainty)
  }else if(id===9){
   const small=sum(table,0,36),large=sum(table,54,36)
   const response=(a)=>(a[0]+2)/(mass(a)+4)
   const divergence=mass(small)&&mass(large)?Math.abs(response(large)-response(small)):0
   out.maskSizes=clamp(strength*(1.7*divergence+1.8*(caught+targeted)),0,.86)
   shift('slow',certainty*image*.13)
   shift('bluff',mindChange*.32*certainty)
   shift('aggression',-certainty*image*.09)
  }
  return out
 }
 function heatAfter(prev,netBB){
  return netBB<0?Math.min(1,prev*.70+Math.min(.70,Math.max(0,-netBB-1)/50)+(prev>0?.075:.025))
    :Math.max(0,prev*.55-(netBB>0?.15:.035))
 }
 return {clean,add,tune,heatAfter,policy,tier}
})();
