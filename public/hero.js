(() => {
    const hero = document.querySelector('.hero')
    const portrait = hero.querySelector('.portrait')
    const photo = portrait.querySelector('img')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame, last = 0
    let pointer = null, hovering = false
    let tiltX = 0, tiltY = 0, lift = 0

    function tick(now) {
        const dt = Math.min(.05,(now-last)/1000)
        last = now
        const ease = 1-Math.exp(-10*dt)
        if (hovering || lift > 0) {
            lift += (Number(hovering)-lift)*ease
            tiltX += ((hovering ? pointer.tiltX : 0)-tiltX)*ease
            tiltY += ((hovering ? pointer.tiltY : 0)-tiltY)*ease
            if (lift < .001 && !hovering) {
                lift = 0
                photo.style.transform = ''
            } else {
                photo.style.transform = 'perspective(1050px) translateY('+(-8*lift)+'px) rotateX('+tiltX+'deg) rotateY('+tiltY+'deg) scale('+(1+.035*lift)+')'
            }

        }
        frame = hovering || lift ? requestAnimationFrame(tick) : null
    }

    function setHover(active) {
        if (active === hovering) return
        hovering = active
        if (active && !frame) {
            last = performance.now()
            frame = requestAnimationFrame(tick)
        }
        portrait.classList.toggle('lit',active)

    }
    let finger = null
    let releaseTimer
    function aim(e) {
        const rect = portrait.getBoundingClientRect()
        pointer = {
            tiltX: (.5-(e.clientY-rect.top)/rect.height)*8,
            tiltY: ((e.clientX-rect.left)/rect.width-.5)*11
        }
        setHover(true)
    }
    portrait.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'touch' || reduced.matches) return
        if (!e.isPrimary) return leave()
        clearTimeout(releaseTimer)
        finger = e.pointerId
        aim(e)
    }, {passive:true})
    portrait.addEventListener('pointerup', e => {
        if (e.pointerId !== finger) return
        finger = null
        releaseTimer = setTimeout(leave, 115)
    })
    portrait.addEventListener('pointercancel', leave)
    hero.addEventListener('pointermove', e => {
        if (e.pointerId === finger) return aim(e)
        if (reduced.matches || e.pointerType !== 'mouse') return
        if (portrait.contains(e.target)) aim(e)
        else leave()
    })
    function leave() {
        clearTimeout(releaseTimer)
        finger = null
        pointer = null
        setHover(false)
    }
    hero.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)
    window.addEventListener('scroll', leave, {passive:true})
    function reset() {
        leave()
        cancelAnimationFrame(frame)
        frame = null
        lift = tiltX = tiltY = 0
        photo.style.transform = ''
    }
    document.addEventListener('visibilitychange', reset)
    reduced.addEventListener('change', reset)
})()
