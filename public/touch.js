// Touch feedback never captures the pointer or cancels scrolling, zooming or taps.
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let active = null
    let frame = 0
    let releaseTimer
    const clamp = value => Math.min(1, Math.max(0, value))

    function update() {
        frame = 0
        const {card, rect, x, y} = active
        const u = clamp((x-rect.left)/rect.width)
        const v = clamp((y-rect.top)/rect.height)
        card.style.setProperty('--finger-x', u*100+'%')
        card.style.setProperty('--finger-y', v*100+'%')
        card.style.rotate = (0.5-v)+' '+(u-.5)+' 0.001 '+(Math.hypot(u-.5,v-.5)*5)+'deg'
    }
    function release() {
        clearTimeout(releaseTimer)
        if (!active) return
        const {card} = active
        active = null
        cancelAnimationFrame(frame)
        frame = 0
        card.classList.remove('pressed')
        card.style.removeProperty('rotate')
        card.style.removeProperty('scale')
    }
    document.addEventListener('pointerdown', e => {
        release()
        if (!e.isPrimary || e.pointerType !== 'touch' || reduced.matches) return
        const card = e.target.closest('.project')
        if (!card || e.target.closest('a, button, summary, input, textarea')) return
        active = {card, rect:card.getBoundingClientRect(), id:e.pointerId, x:e.clientX, y:e.clientY}
        update()
        card.classList.add('touch-feedback','pressed')
        card.style.scale = '.982'
    }, {passive:true})
    document.addEventListener('pointermove', e => {
        if (active?.id !== e.pointerId) return
        active.x = e.clientX
        active.y = e.clientY
        if (!frame) frame = requestAnimationFrame(update)
    }, {passive:true})
    document.addEventListener('pointerup', e => {
        if (active?.id === e.pointerId) releaseTimer = setTimeout(release, 105)
    })
    for (const event of ['pointercancel','visibilitychange']) document.addEventListener(event,release)
    window.addEventListener('blur',release)
    window.addEventListener('scroll',release,{passive:true})
    reduced.addEventListener('change',release)
})()
