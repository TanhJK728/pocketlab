/* Visual layer only. Animate the public table the renderer has already drawn.
   No game RNG, timers, private cards or action metadata are used here. */
const Room = (() => {
  'use strict'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const moon = '<path d="M20.9 13.4A9.1 9.1 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z"/><path d="M17 3v5M14.5 5.5h5"/>'
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>'
  let settings, last = {}, lastShare

  function init(prefs) {
    settings = prefs
    const dark = prefs.dark === true
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const color = document.querySelector('meta[name="theme-color"]')
    if (color) color.content = dark ? '#111e1c' : '#f7f7f1'
  }
  function toggle(prefs) {
    prefs.dark = !prefs.dark
    init(prefs)
  }
  function button(prefs) {
    const label = prefs.dark ? '切换到浅色模式' : '切换到深色模式'
    return `<button class="tool theme" data-do="theme" title="${label}" aria-label="${label}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${prefs.dark ? sun : moon}</svg></button>`
  }

  function center(el) {
    const r = el.getBoundingClientRect()
    return {x:r.x+r.width/2, y:r.y+r.height/2}
  }
  // Slide the previous value out on a separate layer. The real text always
  // contains the settled count, including when the next action arrives early.
  function roll(el, oldValue, nextValue) {
    if (oldValue===nextValue || !el.lastChild || el.lastChild.nodeType!==3) return
    const clip=document.createElement('span'), reel=document.createElement('span')
    clip.className='room-roll'
    reel.className='room-reel'
    const prior=document.createElement('span')
    prior.className='room-prior'
    prior.setAttribute('aria-hidden','true')
    prior.textContent=oldValue.toLocaleString('en-US')
    reel.append(prior,el.lastChild)
    clip.append(reel)
    el.append(clip)
  }
  function deal(arena, seats, pot, pace) {
    const button = arena.querySelector('.role .d')
    const origin = center(button || pot)
    const start = seats.findIndex(s => s.contains(button))
    // Measure all destinations before applying the incoming transforms.
    const destinations = seats.map(s => center(s.querySelector('.hole')))
    seats.forEach((s,i) => {
      const hole = s.querySelector('.hole')
      const order = (i-start-1+seats.length)%seats.length
      hole.style.setProperty('--dx',origin.x-destinations[i].x+'px')
      hole.style.setProperty('--dy',origin.y-destinations[i].y+'px')
      hole.style.setProperty('--lag',order*13*pace+'ms')
      hole.classList.add('from-button')
    })
  }
  function fly(arena, from, to, color) {
    const rect = arena.getBoundingClientRect()
    const chip = document.createElement('i')
    chip.className = 'coin flying '+color
    chip.setAttribute('aria-hidden','true')
    chip.style.left = from.x-rect.x+'px'
    chip.style.top = from.y-rect.y+'px'
    chip.style.setProperty('--dx',to.x-from.x+'px')
    chip.style.setProperty('--dy',to.y-from.y+'px')
    chip.addEventListener('animationend',()=>chip.remove(),{once:true})
    arena.append(chip)
  }
  function coach(skip=false) {
    const ring = document.querySelector('#coach .ring')
    const share = ring?.querySelector('strong').textContent
    if (!skip && !reduced.matches && share !== lastShare) {
      if (ring) ring.classList.add(lastShare ? 'changed' : 'opened')
      else document.querySelector('#coach .sleepy, #coach .showdown')?.classList.add('opened')
    }
    lastShare = share
  }

  function render(h, session, fast=false) {
    const arena = document.getElementById('arena')
    const before = last
    // Snapshot only public counters. Tournament spectators may have no seat.
    const players = h.players.filter(p => !p.out)
    last = {started:session.started, number:h.number, moves:h.log.length, pot:h.pot, done:h.status==='done',
            stacks:players.map(p => p.stack), actor:h.actor}
    const skip = fast || reduced.matches || document.hidden
    coach(skip)
    const fresh = before.started !== last.started || before.number !== h.number
    if (skip || (session.ended && fresh)) return
    const settled = last.done && !before.done && !fresh
    const moved = !fresh && before.moves < last.moves
    const seats = [...arena.querySelectorAll('.seat')]
    const pot = arena.querySelector('.pot')
    const pace = Math.min(1, 1.9/(settings.speed || 1))
    arena.style.setProperty('--pace',pace)
    if (fresh && !last.done) deal(arena,seats,pot,pace)
    if (fresh || moved || settled || before.actor !== h.actor) {
      arena.querySelector('.focus .tag')?.classList.add('arrived')
      document.querySelector('#events .feed:last-child')?.classList.add('opened')
      document.querySelector('#controls .acts, #controls .endrow')?.classList.add('opened')
    }
    if (!fresh && last.pot === before.pot && !settled) return
    const target = center(pot.querySelector('.stacks'))
    seats.forEach((s,i) => {
      const won = settled && s.classList.contains('won')
      const paid = fresh ? !!s.querySelector('.wager') : players[i].stack < before.stacks[i]
      if (!won && !paid) return
      const counter = s.querySelector('.identity span')
      const origin = center(counter)
      counter.classList.add('changed')
      if(!fresh)roll(counter,before.stacks[i],players[i].stack)
      if (won) {
        fly(arena,target,origin,'gold')
        s.classList.add('celebrate')
      } else if (fresh || last.pot > before.pot) {
        fly(arena,origin,target,s.querySelector('.wager .red')?'red':'gold')
      }
    })
    if (fresh || last.pot !== before.pot) pot.classList.add('changed')
    if (!fresh) roll(pot.querySelector('b'),before.pot,last.pot)
  }

  return {init, toggle, button, render, coach}
})()
