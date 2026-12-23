// Follow the mouse without intercepting clicks or replacing the system pointer.
(() => {
    const halo = document.querySelector('.cursor-halo')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let x, y, targetX, targetY, frame, last

    function follow(now) {
        const ease = 1 - Math.exp(-.028 * Math.max(0, now-last))
        last = now
        x += (targetX-x)*ease
        y += (targetY-y)*ease
        halo.style.translate = x+'px '+y+'px'
        frame = Math.abs(x-targetX)+Math.abs(y-targetY) > .1 ? requestAnimationFrame(follow) : null
    }
    function hide() {
        cancelAnimationFrame(frame)
        frame = x = null
        halo.classList.remove('active')
    }
    function highlight(element) {
        if (!element || element.closest('iframe')) return hide()
        const over = element.closest('button,a[href],[role="button"],summary') ? 'control'
            : element.closest('.project') ? 'card'
            : element.closest('.portrait') ? 'photo' : ''
        if (halo.dataset.over !== over) halo.dataset.over = over
    }
    window.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || reduced.matches) return hide()
        targetX = e.clientX
        targetY = e.clientY
        if (x == null) {
            x = targetX
            y = targetY
            halo.style.translate = x+'px '+y+'px'
            halo.classList.add('active')
        }
        highlight(e.target)
        if (x != null && !frame) {
            last = performance.now()
            frame = requestAnimationFrame(follow)
        }
    }, {passive:true})
    window.addEventListener('scroll', () => {
        if (x != null) highlight(document.elementFromPoint(targetX,targetY))
    }, {passive:true})
    document.documentElement.addEventListener('pointerleave',hide)
    document.addEventListener('pointerover', e => { if (e.target.matches('iframe')) hide() })
    window.addEventListener('blur',hide)
    document.addEventListener('visibilitychange',hide)
    reduced.addEventListener('change',hide)
})()
