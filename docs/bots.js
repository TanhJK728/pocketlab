'use strict';
// Policy only consumes the acting seat's Dealer.view. Keep reasons private until the session ends.
const Bots = (() => {
  const params = [
    {key:'loose', label:'松紧度', detail:'越高，愿意参与的起手牌范围越宽。'},
    {key:'aggression', label:'进攻性', detail:'有一定优势时，主动下注或加注的倾向。'},
    {key:'bluff', label:'诈唬率', detail:'弱牌偷盲、诈唬或半诈唬的基础概率。连续下注和过牌加注另受相应倾向调节。'},
    {key:'call', label:'跟注倾向', detail:'面对下注时，愿意用边缘牌跟注的程度。'},
    {key:'slow', label:'慢打率', detail:'强牌仍有诱导机会时，选择过牌或跟注隐藏牌力的概率。'},
    {key:'risk', label:'风险偏好', detail:'越高，下注尺度越大，也越愿意承担大额跟注。'},
    {key:'position', label:'位置意识', detail:'根据行动顺序收紧或放宽起手牌范围的幅度。'},
    {key:'cbet', label:'持续下注', detail:'翻牌前最后加注，翻牌圈无人下注时主动再打的倾向。'},
    {key:'doubleBarrel', label:'转牌二枪', detail:'翻牌持续下注被跟注后，在转牌圈继续下注的倾向。'},
    {key:'tripleBarrel', label:'河牌三枪', detail:'翻牌和转牌连续下注都被跟注后，在河牌圈继续下注的倾向。'},
    {key:'fold3bet', label:'面对 3-bet 弃牌', detail:'翻牌前率先加注后遇到再加注，数值越高，继续投入的起手牌范围越窄。'},
    {key:'checkRaise', label:'过牌加注', detail:'自己先过牌、对手随后下注时，用强牌或合适的诈唬牌加注的倾向。'},
    {key:'bluffCatch', label:'抓诈唬', detail:'河牌单挑中，边缘牌略低于跟注门槛时额外尝试抓诈唬的概率。'},
    {key:'adaptability', label:'适应性', detail:'根据玩家已公开的行动调整打法的程度。'},
    {key:'tilt', label:'情绪波动', detail:'连输几手或输掉大底池后，进攻、跟注和风险偏好暂时改变的幅度。'}
  ].map(x=>Object.freeze(x));
  Object.freeze(params);
  const profiles = Object.freeze([
    ['Mia', '紧凶型', '挑牌严格，入池后喜欢主动加注。留意她在前位的大额下注。', .31,.82,.11,.30,.12,.49,.86, .74,.58,.42,.54,.30,.25,.70,.16],
    ['Hugo','跟注站', '爱看翻牌，经常跟到摊牌。用好牌向他多取价值。', .84,.20,.04,.96,.31,.31,.17, .32,.22,.14,.20,.09,.83,.18,.41],
    ['Leo', '狂攻型', '常用大注施压，弱牌也敢出手。好牌可以留给他继续进攻。', .88,.92,.40,.56,.04,.95,.37, .93,.87,.77,.24,.61,.56,.35,.85],
    ['Nora','岩石型', '只肯为少数强牌投入大量筹码。她守盲偏紧，反击时要当心。', .12,.45,.02,.12,.18,.14,.60, .49,.34,.20,.79,.15,.06,.29,.07],
    ['Kai', '松凶型', '参与面广，喜欢带着主动权看翻牌。观察他在后续各轮是否持续下注。', .68,.83,.26,.46,.16,.67,.72, .84,.73,.55,.40,.48,.46,.74,.48],
    ['Luna','埋伏型', '拿到强牌也常跟注或过牌。她暂时示弱时，要留意下一轮的反击。', .43,.46,.08,.66,.71,.46,.66, .40,.35,.31,.42,.81,.54,.63,.24],
    ['Theo','算牌型', '在意跟注价格，很少为听牌付出过多筹码。下注大小会影响他的决定。', .42,.61,.08,.43,.18,.31,.80, .61,.49,.39,.55,.34,.20,.92,.05],
    ['Iris','位置型', '前位谨慎，后位爱偷盲。结合她的行动顺序判断加注强度。', .46,.73,.29,.31,.11,.47,.99, .81,.58,.43,.66,.28,.32,.83,.29],
    ['Max', '冒险型', '乐意带着听牌迎接大底池，常下重注。强牌可以向他收取更高的跟注成本。', .76,.60,.19,.75,.21,.93,.31, .66,.61,.57,.22,.38,.74,.26,.92],
    ['Zoe', '均衡型', '入池范围适中，价值下注中会混入诈唬。观察她面对反加注时的选择。', .50,.66,.14,.49,.23,.53,.69, .66,.53,.41,.50,.37,.43,.78,.32]
  ].map(([name,style,description,...values],id)=>
      Object.freeze({id,name,style,description,...Object.fromEntries(params.map(({key},i)=>[key,values[i]]))})));

  const clip = (x,low=0,high=1) => Math.min(high,Math.max(low,x));
  const aggressive = a => a.type==='raise' || a.type==='bet';
  function lineFor(p,actor,street,log,actions,raises) {
    if (raises.length===1 && actions.some(x=>x.seat===actor && x.type==='check')) {
      return {label:'过牌加注',rate:p.checkRaise,trap:true};
    }
    if (raises.length || actions.some(x=>x.seat===actor)) return null;
    const pre=log.filter(x=>!x.street && aggressive(x));
    if (!pre.length || pre[pre.length-1].seat!==actor) return null;
    // A checked-through street or a raise on either street breaks the sequence.
    for (let s=1;s<street;s++) {
      const bets=log.filter(x=>x.street===s && aggressive(x));
      if (bets.length!==1 || bets[0].seat!==actor || bets[0].type!=='bet') return null;
    }
    return {label:['','翻牌持续下注','转牌二枪','河牌三枪'][street],
      rate:[0,p.cbet,p.doubleBarrel,p.tripleBarrel][street]};
  }

  // A fixed opening preference, weighted by suit combinations. This is a
  // starting range ordering for the policies, separate from showdown equity.
  const order = [
    'AA KK QQ AKs JJ AKo TT AQs AQo AJs KQs',
    '99 ATs AJo KJs KQo QJs 88 KTs A9s QTs ATo JTs KJo',
    '77 A8s K9s A5s A7s QJo J9s A4s A6s T9s KTo 66 Q9s',
    'A3s A9o A2s K8s 98s QTo JTo 55 K7s T8s A8o 87s J8s',
    'K6s Q8s 44 A7o K5s 97s K9o 76s A5o A6o Q7s K4s 33',
    '86s A4o K3s T9o Q9o 65s J9o J7s A3o Q6s 22 K2s 98o',
    'T7s A2o K8o 75s 54s Q5s 96s 87o K7o 64s Q4s 85s',
    'J6s T8o K6o J8o Q3s 76o Q8o K5o 53s 74s 97o Q2s',
    'J5s 43s K4o T6s 65o 86o J4s K3o Q7o 63s 95s J3s',
    'K2o 54o 84s T5s J7o Q6o 75o 52s J2s T7o T4s 73s',
    'Q5o 96o 64o T3s 42s 94s Q4o 85o T2s J6o 62s 93s',
    'Q3o 53o 83s 74o 92s J5o T6o 43o Q2o 32s 82s 72s',
    'J4o 63o 95o T5o J3o 84o 52o J2o T4o 73o 42o T3o',
    '94o T2o 62o 93o 83o 92o 32o 82o 72o'
  ].join(' ').split(' ');
  const rank = new Map();
  let weight = 0;
  for (const name of order) {
    const combos = name.length===2 ? 6 : name.endsWith('s') ? 4 : 12;
    rank.set(name,(weight+combos/2)/1326);
    weight+=combos;
  }

  // Count draws that actually use a hole card.
  function drawType(hole,board) {
    if (board.length===5) return '';
    const cards=hole.concat(board);
    if (Cards.category(Cards.score(cards))>=4) return '';
    if (hole.some(c=>cards.filter(x=>Math.floor(c/13)===Math.floor(x/13)).length===4)) return '同花听牌';
    const mask = arr => arr.reduce((m,x)=> m | (1<<(x%13+1)) | (x%13===12 ? 1 : 0),0);
    const all=mask(cards), shared=mask(board);
    let need=0;
    for (let i=0;i<10;i++) {
      const window=31<<i, missing=window & ~all;
      if ((window & all & ~shared) && missing && !(missing & (missing-1))) need|=missing;
    }
    return (need & (need-1)) ? '顺子听牌' : '';
  }

  // Raise sizes are increments over the current bet, as a fraction of the
  // pot after calling. Clip once to the effective stack and drop duplicate prices.
  const sizes = [1/3,.5,.75,1,1.35];
  const neutralFolds = [.27,.34,.41,.47,.52];
  const baseWeights = [
    null,
    [43,35,17,4,1],
    [24,37,27,10,2],
    [24,32,28,12,4]
  ];

  const priceIndex = fraction => sizes.reduce((best,x,j)=>
    Math.abs(x-fraction)<Math.abs(sizes[best]-fraction)?j:best,0);

  // The same public price is used for both the decision and its review. In
  // heads-up play a legal raise below both stacks always reopens the action.
  function quote(p,v,to) {
    const {actor,legal:l,players}=v, hero=players[0];
    if (!p.responseAt || !v.street || !actor || !l?.canRaise ||
        !Number.isSafeInteger(to) || to<l.minTo || to>l.maxTo ||
        hero.folded || hero.out || !hero.stack ||
        players.some(s=>s.seat!==actor && s.seat!==0 && !s.folded && !s.out)) return null;
    const cap=Math.min(l.maxTo,hero.bet+hero.stack);
    const fraction=(Math.min(to,cap)-l.current)/Math.max(1,v.pot+l.call);
    // Match Observations.measure at exact half-way prices as well.
    const index=fraction<=5/12?0:fraction<=.625?1:fraction<=.875?2:fraction<=1.175?3:4;
    const canRaise=to<cap;
    const probs=(canRaise?p.responseAt:p.lockedAt)?.[index];
    return probs ? {index,canRaise,probs:probs.slice()} : null;
  }

  function wetBoard(board) {
    const ranks=new Set(board.map(c=>c%13));
    if (ranks.has(12)) ranks.add(-1);
    return board.some(c=>board.filter(x=>Math.floor(x/13)===Math.floor(c/13)).length>=2)
      || [...ranks].some(low=>[1,2,3,4].filter(i=>ranks.has(low+i)).length>=2);
  }

  // Return an explicit probability distribution. No random draws here: all
  // replay variants condition on the same estimate from the original decision.
  function analyze(p,v,{equity:eq,tie=0}) {
    const {actor,legal:l,board,big,street}=v;
    const me=v.players[actor], hole=me.hole;
    const others=v.players.filter(s=>s.seat!==actor && !s.folded && !s.out);
    const n=others.length;
    const actions=v.log.filter(x=>x.street===street && x.type!=='sb' && x.type!=='bb');
    const raises=actions.filter(aggressive);
    const active=others.filter(s=>s.stack>0);
    const behind=active.filter(s=>!actions.some(x=>x.seat===s.seat)).length;
    const last=behind===0;
    const firstAction=actions.findIndex(x=>x.seat===actor);
    const before=firstAction<0 ? actions : actions.slice(0,firstAction);
    const initialBehind=v.players.filter(s=>s.seat!==actor && !s.out && !before.some(x=>x.seat===s.seat)).length;
    const late=clip(1-(initialBehind-1)/5);
    const pot=v.pot-others.reduce((sum,s)=>sum+Math.max(0,s.total-me.total-l.call),0);
    const afterCall=Math.max(1,pot+l.call);
    const odds=l.call/afterCall;
    const threshold=Math.round(100*odds)+'%';
    const cap=Math.min(l.maxTo,Math.max(0,...active.map(s=>s.bet+s.stack)));
    const canBluff=l.canRaise && active.length===n && cap-l.current>=Math.max(big,.35*afterCall)
      && !raises.some(x=>x.seat===actor);
    const passive=l.call?'call':'check';
    const dist=[];
    function add(type,prob,reason,bluff=false,to) {
      if (prob>0) dist.push({type,prob,reason,bluff,...(to==null?{}:{to})});
    }

    // Don't pile probabilities for several too-large targets onto a shove.
    // The first target still covers a forced short all-in or legal minimum.
    function options(targets) {
      const out=[];
      targets.forEach((target,index)=>{
        if (out.length && target>cap+.05*(cap-l.current)) return;
        const to=clip(Math.round(Math.min(target,cap)),l.minTo,l.maxTo);
        if (!out.some(a=>a.to===to)) out.push({to,index});
      });
      return out;
    }

    if (!street) {
      const strength=rank.get(Cards.preflop(hole));
      const open=!raises.length;
      const defend3=raises.length===2 && raises[0].seat===actor && raises[1].seat!==actor;
      const headsUp=v.players.filter(s=>s.stack+s.total>0).length===2;
      let range=(.10+.37*p.loose)*(1+(late-.50)*(.25+1.15*p.position));
      if (headsUp) range+=.24;
      else if (actor===v.sb) range-=.04*p.position;
      const cost=l.call/big;
      if (!open) {
        const pressure=Math.max(0,Math.log2(Math.max(1,cost/2.6)));
        range*=(.44+.44*p.call)*Math.pow(.57+.14*p.risk,pressure+.70*(raises.length-1));
        range*=clip(1+(.30-odds)*1.55,.66,1.5);
      }
      if (cost<=1 && odds<.20) range+=.15*p.call;
      if (defend3) range*=1.65-1.30*p.fold3bet;

      // Integrate the old uniform ±11% opening-range jitter analytically.
      const within=x=>x<=.012 ? 1 : x>.96 ? 0 : clip((1.11-x/range)/.22);
      const top=strength<=.036;
      const inRange=within(strength);
      const play=eq>=odds+.035 && odds<.12 ? 1 : inRange;
      const slow=l.canRaise && top && cost<=6 ? p.slow*inRange : 0;
      const value=top ? play : within(strength/(open ? .75 : .35));
      const base=open ? .84*p.aggression : .13*p.aggression;
      const premium=open ? base+.20 : .78*p.aggression+.13;
      const raise=l.canRaise ? (strength<=.01 ? play-slow :
        clip(premium)*(value-slow)+(open||raises.length<2 ? base*(play-value) : 0)) : 0;
      const steal=open && actions.every(x=>x.type==='fold') && behind<=2 && behind>0 && canBluff;
      const bluff=steal ? (1-play)*p.bluff : 0;
      function opening(mass,reason,isBluff) {
        if (mass<=0) return;
        const limps=actions.filter(x=>x.type==='call').length;
        const targets=open ? [2,2.5,3].map(x=>big*(x+.8*limps))
          : [.5,.75,1].map(x=>l.current+afterCall*x);
        const menu=options(!isBluff && cap<=8*big ? [cap] : targets);
        const weights=menu.map(({index:i})=>[1-.72*p.risk,1,.08+.85*p.risk][i]);
        const sum=weights.reduce((s,w)=>s+w,0);
        menu.forEach(({to},i)=>add('raise',mass*weights[i]/sum,reason,isBluff,to));
      }
      opening(raise,defend3?'面对 3-bet，用防守范围靠前的牌再加注。':top?'强起手牌加注争取价值。':open?'主动加注，争取翻牌前的主动权。':'反加注，向先前的加注者施压。',false);
      opening(bluff,'只剩盲位未行动，尝试用弱牌偷盲。',true);
      add(passive,slow,defend3?'平跟 3-bet，隐藏强牌。':'强起手牌慢打，隐藏牌力。');
      add(passive,play-raise-slow,defend3?'这手牌在防守范围内，跟注 3-bet。':!l.call?'保留大盲，免费看翻牌。':open?'用较低成本入池看翻牌。':'这手牌可以承担当前的跟注成本。');
      add(l.call?'fold':'check',1-play-bluff,!l.call?'大盲位免费看翻牌。':defend3?'开池遇到 3-bet，这手牌超出防守范围。':open?'起手牌偏弱，放弃入池。':'面对加注，这手牌超出跟注范围。');
      return dist;
    }

    const draw=drawType(hole,board);
    const facing=l.call>0;
    const line=l.canRaise && lineFor(p,actor,street,v.log,actions,raises);
    const fair=1/(n+1);
    const strong=eq>=.85-.15*(.5-fair) && tie<.35;
    const value=eq>=fair+(facing ? .25 : .14)+.09*(.5-p.aggression)+.06*(raises.length>1) && tie<.50;
    const severe=facing && (l.call>=me.stack*.50 || l.call>=pot*.47);
    const pressure=.055+.105*facing+.056*Math.max(0,raises.length-1)+.038*severe;
    // Uniform-opponent equity is discounted against a betting range.
    const adjusted=clip(eq-(pressure+(.48-p.call)*.25+(.45-p.risk)*(severe ? .16 : .05))
      *4*eq*(1-eq)*(1-tie));
    const viable=adjusted>=odds || (draw && !severe && adjusted+.05*p.risk>=odds);
    const opportunity=canBluff && n<=2 && raises.length<=1 && !severe && tie<.40
      && (!facing ? (last || n===1) : (draw || (n===1 && street===3 && l.call<pot*.30)));
    let rest=1;
    if ((l.canRaise && value && viable) || (opportunity && !value)) {
      const bluff=!value;
      const slow=value && !line?.trap && strong && (street<3 || !last) ? p.slow : 0;
      const wet=street<3 && wetBoard(board);
      const pressureBet=strong || (bluff && (draw || street===3));
      // No generalization from human folds to an absent player or a side pot.
      const confidence=n===1 && others[0].seat===0 && others[0].stack>0 && p.foldAt ?
        clip(p.confidence||0) : 0;
      const hero=active.find(x=>x.seat===0);
      const read=hero && hero.bet+hero.stack>l.current ? clip(p.playerRead||0) : 0;
      const mask=confidence||read ? clip(p.maskSizes||0) : 0;
      const menu=options(sizes.map(s=>l.current+afterCall*s));
      let total=0, plain=0, edge=0;
      for (const item of menu) {
        const fraction=(Math.min(cap,item.to)-l.current)/afterCall;
        // Match by realizable price, including min-raise and all-in clipping.
        const response=confidence ? quote(p,v,item.to) : null;
        const i=response?.index??priceIndex(fraction);
        const predicted=response?.probs[0]??p.foldAt?.[i]??neutralFolds[i];
        const f=neutralFolds[i]+confidence*(clip(predicted)-neutralFolds[i]);
        const price=facing ? .72 : 1;
        let fold=active.length<n ? 0 : Math.pow(clip(f*price),n);
        // Replace only the human's factor in an unopened multiway pot.
        // Another seat can still raise or call. Never assume the human
        // is facing this price when already all-in or action was reopened.
        const comparable=n>1 && read && !facing && active.length===n && hero.bet+hero.stack>item.to;
        if (comparable)
          fold=Math.pow(f,n-1)*clip(f+read*(predicted-f));
        // One-step model: all fold, or a representative opponent continues.
        // Extra pressure from a stronger continuing range scales with price.
        // For a zero-equity bluff the formula reduces to F - (1-F)*fraction.
        const called=clip(adjusted-(.06+.135*fraction)*4*adjusted*(1-adjusted)*(1-tie));
        const callValue=called*(1+2*fraction)-fraction;
        let ev=fold+(1-fold)*callValue;
        // Only price the change in raise probability beyond ordinary memory.
        // A minimum re-raise costs one more increment, capped at effective
        // stacks. Against a stronger range we can also release the hand.
        const shift=response?.canRaise ? p.adaptAt?.[i]?.[2] : 0;
        if (shift) {
          const exposure=fraction+Math.min(fraction,(cap-item.to)/afterCall);
          const vsRaise=clip(called-.12*4*called*(1-called)*(1-tie));
          const raiseValue=Math.max(-fraction,vsRaise*(1+2*exposure)-exposure);
          ev+=confidence*clip(shift*(raiseValue-callValue),-.10,.10);
        }
        const gain=ev-Math.max(adjusted,odds);
        const leverage=3.3*(p.risk-.5)+.55*wet-.27*(n-1);
        const style=baseWeights[street][i]*Math.exp(leverage*(fraction-.55));
        const overbet=fraction>1 && (!pressureBet || street!==3 || n>1) ? .08 : 1;
        const slope=pressureBet ? .3 : -.9;
        const delta=p.adaptAt?.[i];
        const pricing=delta && (comparable||response?.canRaise) && fraction<=1.01
          ? read*(fraction-.55)*clip(value ? 3.5*delta[1]-1.4*delta[2] : -2.2*delta[0],-.75,.75) : 0;
        const score=clip(slope*(fraction-.55)+(1.25+confidence*2)*gain+pricing,-2.5,1.3);
        item.weight=style*overbet*Math.exp(score);
        item.plain=style*(fraction>1 ? .4 : 1);
        edge+=gain*item.weight;
        total+=item.weight;
        plain+=item.plain;
      }
      // Prefer checking a medium-strength hand that still wins at showdown.
      const conversion=street===3 ? clip(1-2.5*(eq-.28),.12,1) : 1;
      const rate=bluff ? conversion*(line ? clip(p.bluff*line.rate*1.65) : p.bluff)
        : street===3 && eq>.985 ? 1
        : clip(line ? line.rate+.20*strong : .78*p.aggression+.13+.23*strong-.12*facing+.12*(street===3 && strong));
      // Tilt the base bet/check odds, keeping hard constraints (0, 1) exact.
      const mult=Math.exp(clip(confidence*(street===3?5:3)*edge/total,-2,1.4));
      const attack=(1-slow)*rate*mult/(1-rate+rate*mult);
      const reason=bluff
        ? (line ? line.label+'，'+(draw?'带着'+draw+'半诈唬。':'诈唬争取直接赢下底池。')
          : draw?'有'+draw+'，半诈唬争取直接拿下底池。':'摊牌优势有限，诈唬争取对手弃牌。')
        : line ? line.label+'，用优势牌争取更多价值。'
          : facing?'牌力占优，加注争取更多价值。':'牌力占优，主动下注争取跟注。';
      for (const {to,weight,plain:base} of menu) {
        // Zoe can decouple hand strength from sizing by mixing in her public style.
        const share=(1-mask)*weight/total+mask*base/plain;
        add('raise',attack*share,reason,bluff,to);
      }
      add(passive,slow,'优势明显，慢打诱导对手继续下注。');
      rest=clip(1-attack-slow);
    }
    if (!facing) {
      add('check',rest,line?'放弃'+line.label+'，过牌控制底池。':draw?'免费看下一张牌，保留'+draw+'。':'控制底池，选择过牌。');
    } else if (viable) {
      add('call',rest,line?.trap?'过牌后面对下注，选择跟注控制底池。':tie>.90?'平分底池的机会很大，跟注。':draw?'有'+draw+'，跟注成本可以接受。':'跟注门槛为 '+threshold+'，当前牌力值得继续。');
    } else {
      const catchRate=street===3 && n===1 && raises.length===1 && tie<.35 && eq>=odds && adjusted>=odds-.08 ? p.bluffCatch : 0;
      add('call',rest*catchRate,'河牌单挑，估计略低于跟注门槛，用边缘牌抓诈唬。');
      add('fold',rest*(1-catchRate),'跟注需要 '+threshold+' 权益，考虑对手下注范围后选择弃牌。');
    }
    return dist;
  }

  function choose(distribution,rng=Math.random) {
    let r=rng();
    for (const option of distribution) {
      if (r<option.prob) return option;
      r-=option.prob;
    }
    return distribution[distribution.length-1];
  }
  function decide(p,v,rng=Math.random) {
    const n=v.players.filter(s=>s.seat!==v.actor && !s.folded && !s.out).length;
    const estimate=Cards.equity(v.players[v.actor].hole,v.board,n,300,rng);
    return {...choose(analyze(p,v,estimate),rng),equity:estimate.equity};
  }
  return Object.freeze({profiles,decide,analyze,choose,quote,params});
})();
