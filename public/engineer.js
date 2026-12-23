// Mobile menu
const nav = document.getElementById('nav')
const navLinks = document.getElementById('navLinks')
const navToggle = document.getElementById('navToggle')

function setMenu(open) {
    navLinks.classList.toggle('open', open)
    navToggle.setAttribute('aria-expanded', String(open))
    navToggle.textContent = open ? '×' : '☰'
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}
navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')))
navLinks.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false) })
document.addEventListener('pointerdown', e => {
    if (navLinks.classList.contains('open') && !nav.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        setMenu(false)
        navToggle.focus()
    }
})
matchMedia('(max-width:860px)').addEventListener('change', () => setMenu(false))

// Border under the nav once the page scrolls
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8)
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

// Highlight the nav link for the section in view
const links = [...navLinks.querySelectorAll('a')]
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean)
if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return
            links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id))
        })
    }, { rootMargin: '-45% 0px -50% 0px' })
    sections.forEach(s => spy.observe(s))
    // Nothing is highlighted while the hero is on screen
    spy.observe(document.querySelector('.hero'))

    document.body.classList.add('tracking')
    document.querySelectorAll('.chip,.term-row,.commit').forEach(item => {
        const index = [...item.parentElement.children].indexOf(item)
        item.style.setProperty('--step', (100 + index*45)+'ms')
    })
    const reveal = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return
            entry.target.classList.add('in')
            reveal.unobserve(entry.target)
        })
    }, { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((el, i) => {
        el.style.setProperty('--lag', (i % 2) * 75 + 'ms')
        reveal.observe(el)
    })
} else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'))
}

document.getElementById('year').textContent = new Date().getFullYear()

// Scroll progress and interactive lighting
const calm = matchMedia('(prefers-reduced-motion: reduce)')
function progress() {
    const distance = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    nav.style.setProperty('--progress', Math.max(0,Math.min(1,scrollY/distance)))
}
addEventListener('scroll', progress, {passive:true})
new ResizeObserver(progress).observe(document.body)
document.querySelectorAll('.card,.terminal').forEach(card => {
    card.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || calm.matches) return
        const rect = card.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        card.style.setProperty('--mx', x+'px')
        card.style.setProperty('--my', y+'px')
        if (card.classList.contains('project')) {
            card.style.setProperty('--rx', (0.5-y/rect.height)*5+'deg')
            card.style.setProperty('--ry', (x/rect.width-0.5)*5+'deg')
        }
    })
    card.addEventListener('pointerleave', () => {
        for (const property of ['--mx','--my','--rx','--ry']) card.style.removeProperty(property)
    })
})

const filters = document.querySelector('.filters')
const projects = [...document.querySelectorAll('.projects .project')]
filters.hidden = false
filters.addEventListener('click', event => {
    const choice = event.target.closest('button')
    if (!choice || choice.getAttribute('aria-pressed') === 'true') return
    for (const button of filters.children) button.setAttribute('aria-pressed',String(button===choice))
    let index = 0
    for (const card of projects) {
        const group = card.querySelector('a[href]') ? 'public' : 'private'
        card.hidden = choice.dataset.filter !== 'all' && choice.dataset.filter !== group
        if (!card.hidden && !calm.matches && card.animate) {
            card.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],
                {duration:400, delay:Math.min(index++,3)*55, easing:'ease-out',fill:'backwards'})
        }
    }
})
