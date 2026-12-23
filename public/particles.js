// A single viewport-sized layer stays in place as each section scrolls past.
(() => {
    const canvas = document.querySelector('.particles')
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let width, height, stars, pointer, frame, last, time = 0

    function resize() {
        const nextWidth = canvas.clientWidth
        const nextHeight = canvas.clientHeight
        const touch = matchMedia('(pointer:coarse)').matches
        // Ignore address-bar height changes while scrolling on a phone.
        if (touch && width === nextWidth && Math.abs(height-nextHeight) < 150) return
        width = nextWidth
        height = nextHeight
        const ratio = Math.min(devicePixelRatio, touch ? 1.5 : 2)
        canvas.width = width * ratio
        canvas.height = height * ratio
        ctx.setTransform(ratio,0,0,ratio,0,0)
        ctx.fillStyle = '#c5baff'
        ctx.strokeStyle = '#cabbff'
        ctx.shadowColor = '#9672ff'
        ctx.lineWidth = .85
        const count = Math.min(220, Math.ceil(width*height/7600))
        stars = Array.from({length:count}, () => ({
            x: Math.random()*width, y: Math.random()*height,
            phase: Math.random()*Math.PI*2, size: .55 + Math.random()*1.1,
            offsetX: 0, offsetY: 0, light: 0
        }))
        paint(1)
    }

    function paint(ease) {
        ctx.clearRect(0,0,width,height)
        const near = []
        for (const star of stars) {
            const a = star.phase + time*(.14 + star.size*.06)
            const x = star.x + Math.sin(a)*12
            const y = star.y + Math.cos(a*.8)*15
            const dx = pointer ? x-pointer.x : 0
            const dy = pointer ? y-pointer.y : 0
            const proximity = pointer ? Math.max(0,1-Math.hypot(dx,dy)/235) : 0
            const force = proximity**3
            star.offsetX += (dx*force*1.35-star.offsetX)*ease
            star.offsetY += (dy*force*1.35-star.offsetY)*ease
            star.light += (proximity-star.light)*ease
            star.px = x+star.offsetX
            star.py = y+star.offsetY
            ctx.globalAlpha = .32 + .15*Math.sin(a*3) + star.light*.5
            ctx.beginPath()
            ctx.arc(star.px,star.py,star.size+star.light,0,Math.PI*2)
            ctx.fill()
            if (star.light > .035) near.push(star)
        }

        // Only compare points inside the fading halo around the pointer.
        ctx.shadowBlur = 5
        for (let i=0; i<near.length; i++) {
            const a = near[i]
            for (let j=0; j<i; j++) {
                const b = near[j]
                const distance = Math.hypot(a.px-b.px,a.py-b.py)
                if (distance >= 150) continue
                ctx.globalAlpha = .68*Math.sqrt(a.light*b.light)*(1-distance/150)
                ctx.beginPath()
                ctx.moveTo(a.px,a.py)
                ctx.lineTo(b.px,b.py)
                ctx.stroke()
            }
        }
        ctx.shadowBlur = 0
    }

    function tick(now) {
        const dt = Math.min(.05,(now-last)/1000)
        last = now
        time += dt
        paint(1-Math.exp(-10*dt))
        frame = requestAnimationFrame(tick)
    }
    function leave() { pointer = null }
    function sync() {
        cancelAnimationFrame(frame)
        leave()
        if (reduced.matches) paint(1)
        else if (!document.hidden) {
            last = performance.now()
            frame = requestAnimationFrame(tick)
        }
    }
    window.addEventListener('pointermove', e => {
        if (!reduced.matches && e.isPrimary) pointer = {x:e.clientX,y:e.clientY}
    }, {passive:true})
    window.addEventListener('pointerup', e => {if (e.pointerType !== 'mouse') leave()})
    window.addEventListener('pointercancel',leave)
    window.addEventListener('blur',leave)
    document.documentElement.addEventListener('pointerleave',leave)
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    window.addEventListener('resize',resize)
    resize()
    sync()
})()
