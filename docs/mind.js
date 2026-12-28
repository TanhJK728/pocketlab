'use strict';

// Freeze comparisons at decision time. Never replay a deal or read current
// memory when inspecting archived decisions.
const Mind=(()=>{
  // Largest remainders keep percentages on screen at exactly 100%.
  function shares(values){
    const sum=values.reduce((a,b)=>a+b,0)
    if(!sum)return []
    const precise=values.map(x=>x*1000/sum)
    const result=precise.map(Math.floor)
    const order=precise.map((_,i)=>i).sort((a,b)=>(precise[b]-result[b])-(precise[a]-result[a]))
    const left=1000-result.reduce((a,b)=>a+b,0)
    for(let i=0;i<left;i++)result[order[i]]++
    return result
  }
  // A legal, comparable counterfactual even if the agent checked or folded.
  // Store percentages and effective sample sizes, never the underlying history.
  function snapshot(view,policies,signal){
    const {k,n,b,u,r,h,p,strength,cut}=signal
    const counts=x=>Math.round(x*10)/10
    const pct=x=>x?shares(x):null
    const g={k,n:counts(n),b:counts(b),u:counts(u),r:pct(r),h:pct(h),p:pct(p),
      sources:[signal.direct,signal.peer],pool:+signal.pooled,
      c:Math.round(strength*100),z:+cut}
    if(signal.recovered)g.returned={n:counts(signal.returned.n),r:pct(signal.returned.r)}
    const l=view.legal
    if(l.canRaise){
      const after=view.pot+l.call
      const target=l.current+Math.round(after*[.5,.75,1][k])
      const cap=Math.min(l.maxTo,view.players[0].stack+view.players[0].bet)
      const to=Math.max(l.minTo,Math.min(target,cap))
      const quotes=policies.slice(1).map(q=>Bots.quote(q,view,to))
      if(quotes.every(Boolean)){
        g.t=to
        g.j=+quotes[1].canRaise
        g.x=quotes.map(q=>shares(q.probs))
      }
    }
    return g
  }
  // Hold the hand, equity, mood and personality fixed. Only withhold the
  // player's responses to other bettors. Store the largest observed change.
  function peerEffect(direct,full){
    function chances(list){
      const groups=[0,0,0],sizes=new Map()
      for(const a of list){
        const j=a.type==='fold'?0:a.type==='raise'?2:1
        groups[j]+=a.prob
        if(j===2)sizes.set(a.to,(sizes.get(a.to)||0)+a.prob)
      }
      return {groups:shares(groups),sizes}
    }
    const a=chances(direct),b=chances(full)
    let best=null,largest=0
    function consider(i,x,y){
      if(Math.abs(x-y)>largest){best=[i,x,y];largest=Math.abs(x-y)}
    }
    a.groups.forEach((x,i)=>consider(-i,x,b.groups[i]))
    for(const to of new Set([...a.sizes.keys(),...b.sizes.keys()]))
      consider(to,Math.round(1000*(a.sizes.get(to)||0)),Math.round(1000*(b.sizes.get(to)||0)))
    return best
  }
  function play(id,view,row,mode,heat,rng=Math.random){
    const hero=view.players[0], n=view.players.filter(p=>!p.folded && p.seat!==view.actor).length
    const weight=hero.folded||hero.out||!hero.stack?0:1/Math.max(1,n)
    const estimate=Cards.equity(view.players[view.actor].hole,view.board,n,300,rng)
    const stages=Learning.tier(id)==='C'?[0,1,2]:[0,1]
    const policies=stages.map(level=>Learning.policy(id,Bots.profiles[id],row,mode,weight,heat,view,level))
    const lists=policies.map(p=>Bots.analyze(p,view,estimate))
    const decision=Bots.choose(lists.at(-1),rng)
    // Fold, check/call, then exact raise-to totals shared across policies.
    const sizes=[...new Set(lists.flat().filter(a=>a.type==='raise').map(a=>a.to))].sort((a,b)=>a-b)
    const rows=lists.map(list=>{
      const chances=Array(sizes.length+2).fill(0)
      for(const a of list){
        const j=a.type==='raise'?2+sizes.indexOf(a.to):a.type==='fold'?0:1
        chances[j]+=a.prob
      }
      return shares(chances)
    })
    for(let i=rows.length-1;i>0;i--)if(rows[i].every((v,j)=>v===rows[i-1][j]))rows[i]=null
    const last=policies.at(-1), e=last.evidence
    const trace={p:view.pot,c:view.legal.call,r:view.legal.current,t:sizes,s:rows}
    if(weight){
      trace.o=[Math.round(e.n*10),Math.round(e.folds*10),Math.round(e.image*100)]
      if(e.applied){
        trace.w=shares(e.weights)
        // The pooled count gives precedence to direct responses. A later
        // street in the very same hand may still inform a peer price band.
        trace.d=+(e.peers>0||row.bands.slice(3).some(list=>list.length>0))
        trace.g=snapshot(view,policies,e.focus)
        if(trace.d){
          const direct=Learning.policy(id,Bots.profiles[id],row,mode,weight,heat,view,3)
          trace.g.effect=peerEffect(Bots.analyze(direct,view,estimate),lists.at(-1))
        }
      }
      if(stages.length===2 && view.street && last.confidence>0 && n===1 && hero.stack && view.legal.canRaise)
        trace.f=policies.slice(1).map(p=>Math.round(p.foldAt[1]*1000))
    }
    return {decision,trace}
  }
  function row(trace,level){
    while(level>0 && !trace.s[level])level--
    return trace.s[level]
  }
  function change(m,level){
    const a=row(m,level),b=row(m,level-1)
    return a.reduce((sum,x,i)=>sum+Math.max(0,x-b[i]),0)
  }
  // Prefer decisions where adaptation changed a distribution.
  function highlight(s,seat){
    if(!s?.ended || !s.mindVersion)return null
    let best=null
    s.hands.forEach((hand,index)=>hand.log.forEach((a,pos)=>{
      const m=a.note?.m
      if(!m || (seat && seat!==a.seat))return
      const shift=change(m,1)+(m.s.length>2?change(m,2)*2:0)
      const explained=m.g&&change(m,2)>0?150+(m.g.returned?70:m.g.z?50:0)+(m.g.effect?55:0):0
      const rank=explained+(shift>0?100+shift:0)+(m.o?12:0)+(m.s.length>2?5:0)+a.street
      if(!best || rank>=best.rank)best={index,pos,a,rank}
    }))
    return best
  }
  return Object.freeze({play,row,change,highlight})
})()
