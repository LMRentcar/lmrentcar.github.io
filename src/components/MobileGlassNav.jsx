import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './MobileGlassNav.css'

export default function MobileGlassNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const navRef = useRef(null)
  const gesture = useRef(null)
  const [compact, setCompact] = useState(false)

  const isAuto = pathname === '/flotta' || pathname.startsWith('/auto/')
  const isHome = pathname === '/'

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY)

    function scroll() {
      if (gesture.current) return

      const y = Math.max(0, window.scrollY)

      if (y < 50 || y < lastY - 10) {
        setCompact(false)
        lastY = y
      } else if (y > lastY + 12) {
        setCompact(true)
        lastY = y
      }
    }

    setCompact(false)
    window.addEventListener('scroll', scroll, { passive: true })

    return () => window.removeEventListener('scroll', scroll)
  }, [pathname])

  useEffect(() => {
    const nav = navRef.current
    const lens = nav.querySelector('.lm-glass-indicator')

    let frame = 0
    let next = 0
    let blockClickUntil = 0

    function start(e) {
      if (e.touches.length !== 1) return

      const t = e.touches[0]
      const rect = nav.getBoundingClientRect()

      gesture.current = {
        id: t.identifier,
        x: t.clientX,
        y: t.clientY,
        width: lens.offsetWidth || 86,
        start: isAuto ? 100 : 0,
        target: t.clientX < rect.left + rect.width / 2
          ? '/'
          : '/flotta',
        moved: false
      }

      nav.dataset.pressed = 'true'
    }

    function move(e) {
      const g = gesture.current
      if (!g) return

      const t = Array.from(e.touches).find(
        t => t.identifier === g.id
      )
      if (!t) return

      const dx = t.clientX - g.x

      if (Math.abs(dx) < 3 && !g.moved) return

      if (e.cancelable) e.preventDefault()

      g.moved = true
      nav.dataset.liveDrag = 'true'

      next = Math.max(
        0,
        Math.min(100, g.start + dx / g.width * 100)
      )

      if (!frame) {
        frame = requestAnimationFrame(() => {
          lens.style.transform = `translate3d(${next}%,0,0)`
          lens.style.opacity = '1'
          frame = 0
        })
      }
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      gesture.current = null
      nav.dataset.pressed = 'false'
      nav.removeAttribute('data-live-drag')
      lens.style.removeProperty('transform')
      lens.style.removeProperty('opacity')
    }

    function end(e) {
      const g = gesture.current
      if (!g) return

      const t = Array.from(e.changedTouches).find(
        t => t.identifier === g.id
      )
      if (!t) return

      if (e.cancelable) e.preventDefault()

      const dx = t.clientX - g.x
      const dragged = g.moved || Math.abs(dx) >= 3

      const target = dragged
        ? (g.start + dx / g.width * 100 >= 50
            ? '/flotta' : '/')
        : g.target

      blockClickUntil = Date.now() + 400

      reset()
      setCompact(false)

      if (target !== pathname) navigate(target)
    }

    function click(e) {
      if (Date.now() < blockClickUntil) {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    nav.addEventListener('touchstart', start, { passive: true })
    nav.addEventListener('touchmove', move, { passive: false })
    nav.addEventListener('touchend', end, { passive: false })
    nav.addEventListener('touchcancel', reset)
    nav.addEventListener('click', click, true)

    return () => {
      nav.removeEventListener('touchstart', start)
      nav.removeEventListener('touchmove', move)
      nav.removeEventListener('touchend', end)
      nav.removeEventListener('touchcancel', reset)
      nav.removeEventListener('click', click, true)
      reset()
    }
  }, [pathname, isAuto, navigate])

  return (
    <nav
      ref={navRef}
      className="lm-glass-nav"
      data-active={isAuto ? 'auto' : isHome ? 'home' : 'none'}
      data-compact={compact}
      aria-label="Navigazione rapida"
    >
      <span className="lm-glass-indicator" aria-hidden="true"/>

      <Link to="/"
        aria-label="Home"
        aria-current={isHome ? 'page' : undefined}
        className={`lm-glass-item ${isHome ? 'active' : ''}`}>
        <svg viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5"/>
          <path d="M5 9v12h5v-7h4v7h5V9"/>
        </svg>
        <span>Home</span>
      </Link>

      <Link to="/flotta"
        aria-label="Auto"
        aria-current={isAuto ? 'page' : undefined}
        className={`lm-glass-item ${isAuto ? 'active' : ''}`}>
        <svg viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 11 2-6h10l2 6"/>
          <rect x="3" y="11" width="18" height="7" rx="2"/>
          <path d="M5 18v2M19 18v2M7 14.5h2M15 14.5h2"/>
        </svg>
        <span>Auto</span>
      </Link>
    </nav>
  )
}
