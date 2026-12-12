import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CaretRightIcon, CaretLeftIcon, ArrowLeftIcon, XIcon,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { daysUntil, urgency } from '../format'
import { statusLabel } from './helpers'
import { SHORT_LABELS } from '../data'
import { minutesFor } from '../logic'

export function StatusTag({ status }) {
  const { t } = useStore()
  return <span className={`tag ${status}`}><span className={`sdot ${status}`} aria-hidden="true" />{statusLabel(status, t)}</span>
}

export function TopBar({ title, backTo, actions }) {
  const { back, t } = useStore()
  return (
    <header className="topbar">
      {backTo !== undefined && (
        <button className="iconbtn" onClick={() => back(backTo)} aria-label={t('Back', 'ย้อนกลับ')}><ArrowLeftIcon size={20} /></button>
      )}
      <div className="title">{title}</div>
      {actions}
    </header>
  )
}

/* The signature: the 12 Business Vitals drawn as a line, each stop coloured by health.
   On a pointer device, hovering or focusing a stop previews that vital. */
export function LineStrip({ stations }) {
  const { go, t } = useStore()
  const [drawn, setDrawn] = useState(false)
  const [peek, setPeek] = useState(null)
  const instant = useRef(false)
  const timer = useRef()
  useEffect(() => { const id = requestAnimationFrame(() => setDrawn(true)); return () => cancelAnimationFrame(id) }, [])
  const lastChecked = stations.reduce((n, s, i) => (s.status !== 'idle' ? i : n), -1)
  const p = lastChecked < 0 ? 0 : lastChecked / (stations.length - 1)
  // First preview waits a beat; once one is open, neighbours open instantly.
  const open = (i) => {
    clearTimeout(timer.current)
    if (instant.current) { setPeek(i); return }
    timer.current = setTimeout(() => { instant.current = true; setPeek(i) }, 180)
  }
  const close = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { instant.current = false; setPeek(null) }, 120)
  }
  const s = peek !== null ? stations[peek] : null
  return (
    <div className={`line-h ${drawn ? 'drawn' : ''}`} onMouseLeave={close}>
      <div className="track"><i style={{ '--p': drawn ? p : 0 }} /></div>
      <ol>
        {stations.map((st, i) => (
          <li key={st.id} style={{ '--i': i }}>
            <button className="stop" onClick={() => go(`route/${st.id}`)}
              onMouseEnter={() => open(i)} onFocus={() => { instant.current = true; setPeek(i) }} onBlur={close}
              aria-label={`${st.sort_order}. ${t(st.label_en, st.label_th)}: ${statusLabel(st.status, t)}`}>
              <span className={`node ${st.status}`}>{st.sort_order}</span>
              <span className="lbl">{t(...SHORT_LABELS[st.id])}</span>
            </button>
          </li>
        ))}
      </ol>
      {s && (
        <div className="peek" role="tooltip" style={{ '--x': `${((peek + 0.5) / stations.length) * 100}%` }} data-edge={peek < 2 ? 'start' : peek > 9 ? 'end' : 'mid'}
          onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={close}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
            <strong>{t(s.label_en, s.label_th)}</strong>
            {s.status === 'idle' && s.answered > 0 ? <span className="tag idle">{t('In progress', 'กำลังตรวจ')}</span> : <StatusTag status={s.status} />}
          </div>
          <p className="small muted" style={{ marginTop: 4 }}>{t(s.subtitle_en, s.subtitle_th)}</p>
          <p className="small" style={{ marginTop: 8, fontWeight: 600 }}>
            {s.status === 'na' ? t('Doesn’t apply to your business', 'ไม่เกี่ยวกับธุรกิจของคุณ')
              : s.answered === 0 ? t(`Not checked yet · ${minutesFor(s.total)} min`, `ยังไม่ตรวจ · ${minutesFor(s.total)} นาที`)
              : s.gaps ? t(`${s.gaps} to fix · score ${s.score}`, `ต้องแก้ ${s.gaps} ข้อ · คะแนน ${s.score}`)
                : s.answered < s.total ? t(`In progress · ${s.answered} of ${s.total} answered`, `กำลังตรวจ · ตอบแล้ว ${s.answered}/${s.total}`)
                  : t(`All clear · score ${s.score}`, `เรียบร้อย · คะแนน ${s.score}`)}
          </p>
        </div>
      )}
    </div>
  )
}

/* Counts up to a number once, on first paint. */
export function CountUp({ value, duration = 900 }) {
  const [n, setN] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? value : 0))
  const from = useRef(0)
  useEffect(() => {
    if (value == null) return
    const dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : duration
    const start = performance.now(); const a = from.current; let raf
    const tick = (now) => {
      const k = dur ? Math.min(1, (now - start) / dur) : 1
      const e = 1 - Math.pow(1 - k, 4)
      const cur = Math.round(a + (value - a) * e)
      from.current = cur
      setN(cur)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <span className="num">{n}</span>
}

/* Photo with a calm fallback if the network blocks it. */
export function Photo({ src, alt = '', className = '', style }) {
  const [ok, setOk] = useState(true)
  const [loaded, setLoaded] = useState(false)
  return (
    <div className={`photo ${className}`} style={style} data-loaded={loaded}>
      {ok && <img src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setLoaded(true)} onError={() => setOk(false)} />}
    </div>
  )
}

/* Month grid with deadline dots. */
export function MonthGrid({ items, selected, onSelect }) {
  const { lang, t } = useStore()
  const [offset, setOffset] = useState(0)
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + offset)
  const y = base.getFullYear(); const m = base.getMonth()
  const startDay = (new Date(y, m, 1).getDay() + 6) % 7
  const days = new Date(y, m + 1, 0).getDate()
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const byDay = {}
  items.forEach((d) => { const x = new Date(d.date); if (x.getFullYear() === y && x.getMonth() === m) (byDay[x.getDate()] ||= []).push(d) })
  const wk = lang === 'th' ? ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const cells = [...Array(startDay).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  return (
    <div className="month">
      <div className="month-head">
        <button className="iconbtn" onClick={() => setOffset(offset - 1)} aria-label={t("Previous month", "เดือนก่อน")}><CaretLeftIcon size={18} /></button>
        <strong aria-live="polite">{base.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { month: 'long', year: 'numeric' })}</strong>
        <button className="iconbtn" onClick={() => setOffset(offset + 1)} aria-label={t('Next month', 'เดือนถัดไป')}><CaretRightIcon size={18} /></button>
      </div>
      <div className="month-grid">
        {wk.map((w, i) => <span key={i} className="wk">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={'e' + i} aria-hidden="true" />
          const date = new Date(y, m, d)
          const list = byDay[d] || []
          const worst = list.length ? urgency(daysUntil(list[0].date)) : null
          const key = date.toDateString()
          return (
            <button key={i} className="day" data-today={date.getTime() === today.getTime()} data-has={!!list.length} aria-pressed={list.length ? selected === key : undefined}
              disabled={!list.length} tabIndex={list.length ? 0 : -1}
              onClick={() => onSelect?.(selected === key ? null : key, list)}
              aria-label={`${date.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'long' })}${list.length ? ', ' + list.length + ' ' + t('due', 'กำหนดการ') : ''}`}>
              {d}{list.length > 0 && <i className={`ddot ${worst}`} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function LineList({ stations, activeId, onPick, compact }) {
  const { t } = useStore()
  return (
    <ol className="line-v">
      {stations.map((s) => (
        <li key={s.id}>
          <button className="vrow" aria-current={activeId === s.id} onClick={() => onPick?.(s)} tabIndex={onPick ? 0 : -1}>
            <span className={`node ${s.status}`}>{s.sort_order}</span>
            <span className="grow">
              <span className="title" style={{ display: 'block' }}>{t(s.label_en, s.label_th)}</span>
              {!compact && (
                <span className="sub" style={{ display: 'block' }}>
                  {s.status === 'na'
                    ? t('Doesn’t apply to your business', 'ไม่เกี่ยวกับธุรกิจของคุณ')
                    : s.answered === 0
                    ? t(`${s.total} questions · about ${minutesFor(s.total)} min`, `${s.total} คำถาม · ประมาณ ${minutesFor(s.total)} นาที`)
                    : s.gaps > 0
                      ? t(`${s.gaps} to fix`, `ต้องแก้ ${s.gaps} ข้อ`)
                      : t('Nothing open', 'ไม่มีเรื่องค้าง')}
                </span>
              )}
            </span>
            {!compact && <StatusTag status={s.status} />}
          </button>
        </li>
      ))}
    </ol>
  )
}

export function DateBox({ iso }) {
  const { lang } = useStore()
  const d = new Date(iso)
  const days = daysUntil(iso)
  return (
    <div className={`datebox ${urgency(days)}`} aria-hidden="true">
      <div className="m">{d.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { month: 'short' })}</div>
      <div className="d">{d.getDate()}</div>
    </div>
  )
}

export function Row({ icon, title, sub, right, onClick, as = 'button' }) {
  const Tag = as
  return (
    <Tag className="row" onClick={onClick} type={as === 'button' ? 'button' : undefined}>
      {icon}
      <span className="grow">
        <span className="title" style={{ display: 'block' }}>{title}</span>
        {sub && <span className="sub" style={{ display: 'block' }}>{sub}</span>}
      </span>
      {right}
      {onClick && <CaretRightIcon size={16} className="chev" />}
    </Tag>
  )
}

export function Sheet({ open, onClose, children, label }) {
  const { t } = useStore()
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const box = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose })
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mount before animating in
      setMounted(true)
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      // If frames are throttled (background tab), still show it.
      const fallback = setTimeout(() => setShown(true), 80)
      return () => { cancelAnimationFrame(id); clearTimeout(fallback) }
    }
    setShown(false)
    const timer = setTimeout(() => setMounted(false), 240)
    return () => clearTimeout(timer)
  }, [open])
  // Focus in, trap Tab, lock scroll, hide the page from assistive tech, restore focus on close.
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const root = document.getElementById('root')
    document.documentElement.style.overflow = 'hidden'
    if (root) root.inert = true
    const id = setTimeout(() => {
      const first = box.current?.querySelector('input, select, textarea, button:not(.sheet-close)') || box.current?.querySelector('button')
      first?.focus({ preventScroll: true })
    }, 40)
    const onKey = (e) => {
      if (e.key === 'Escape') { closeRef.current(); return }
      if (e.key !== 'Tab' || !box.current) return
      const f = [...box.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled)
      if (!f.length) return
      const a = f[0]; const z = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id); removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      if (root) root.inert = false
      prev?.focus?.({ preventScroll: true })
    }
  }, [open])
  // Drag the sheet down by its top edge to dismiss, like a native bottom sheet.
  const drag = useRef(null)
  const onDown = (e) => {
    if (matchMedia('(min-width: 960px)').matches || e.button > 0) return
    if (box.current.scrollTop > 0 && !e.target.closest('.grab')) return
    drag.current = { y: e.clientY, dy: 0, t: performance.now() }
    box.current.style.transition = 'none'
  }
  const onMove = (e) => {
    if (!drag.current) return
    const dy = Math.max(0, e.clientY - drag.current.y)
    drag.current.dy = dy
    box.current.style.transform = `translateY(${dy}px)`
  }
  const onUp = () => {
    if (!drag.current) return
    const { dy, t: t0 } = drag.current
    const fast = dy / (performance.now() - t0) > 0.6
    drag.current = null
    box.current.style.transition = ''
    box.current.style.transform = ''
    if (dy > 110 || (fast && dy > 30)) closeRef.current()
  }
  if (!mounted) return null
  return createPortal(
    <>
      <div className="scrim" data-open={shown} onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} data-open={shown} ref={box}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="grab" />
        <button className="iconbtn sheet-close" onClick={onClose} aria-label={t('Close', 'ปิด')}><XIcon size={20} /></button>
        {children}
      </div>
    </>,
    document.body,
  )
}

/* First-visit tour: spotlights one part of the screen at a time. */
export function Tour({ steps, onDone }) {
  const { t } = useStore()
  const [i, setI] = useState(0)
  const [rect, setRect] = useState(null)
  const card = useRef(null)
  const step = steps[i]
  useEffect(() => {
    const el = document.querySelector(step.sel)
    if (!el) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    let raf
    const measure = () => { const r = el.getBoundingClientRect(); setRect({ x: r.left, y: r.top, w: r.width, h: r.height }) }
    // Follow the element while the page scrolls it into view, then settle.
    const loop = () => { measure(); raf = requestAnimationFrame(loop) }
    const stop = setTimeout(() => cancelAnimationFrame(raf), 1200)
    const onEnd = () => { measure(); cancelAnimationFrame(raf) }
    addEventListener('scrollend', onEnd, { once: true })
    loop()
    const onResize = () => measure()
    addEventListener('resize', onResize); addEventListener('scroll', onResize, true)
    const f = setTimeout(() => card.current?.querySelector('.btn.primary')?.focus({ preventScroll: true }), 60)
    return () => { cancelAnimationFrame(raf); clearTimeout(stop); clearTimeout(f); removeEventListener('scrollend', onEnd); removeEventListener('resize', onResize); removeEventListener('scroll', onResize, true) }
  }, [step.sel])
  // Modal while open: page behind is inert, Tab stays in the card, Escape skips, focus lands on the page heading after.
  const doneRef = useRef(onDone)
  useEffect(() => { doneRef.current = onDone })
  useEffect(() => {
    const root = document.getElementById('root')
    if (root) root.inert = true
    const onKey = (e) => {
      if (e.key === 'Escape') { doneRef.current(); return }
      if (e.key !== 'Tab' || !card.current) return
      const f = [...card.current.querySelectorAll('button')]
      const a = f[0]; const z = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      if (root) root.inert = false
      setTimeout(() => (document.querySelector('main [data-focus-first]') || document.querySelector('main h1'))?.focus({ preventScroll: true }), 30)
    }
  }, [])
  const last = i === steps.length - 1
  const pad = 8
  // Put the card beside the highlight if there's room, else below, else above, else pinned to the bottom.
  const place = () => {
    if (!rect) return { top: '40%', left: 16 }
    const vw = innerWidth; const vh = innerHeight; const W = Math.min(340, vw - 24); const H = 200
    const clampY = (y) => Math.min(Math.max(12, y), vh - H - 12)
    const clampX = (x) => Math.min(Math.max(12, x), vw - W - 12)
    if (vw - (rect.x + rect.w) > W + 32) return { top: clampY(rect.y), left: rect.x + rect.w + 20 }
    if (rect.x > W + 32) return { top: clampY(rect.y), left: rect.x - W - 20 }
    if (rect.y + rect.h + 16 + H < vh) return { top: rect.y + rect.h + 16, left: clampX(rect.x) }
    if (rect.y - 16 - H > 0) return { top: rect.y - 16 - H, left: clampX(rect.x) }
    return { top: vh - H - 12, left: clampX(rect.x) }
  }
  return createPortal(
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body">
      {rect && <div className="tour-spot" style={{ transform: `translate(${rect.x - pad}px, ${rect.y - pad}px)`, width: rect.w + pad * 2, height: rect.h + pad * 2 }} />}
      <div ref={card} className="tour-card" key={i}
        style={place()}>
        <p className="faint num">{i + 1} / {steps.length}</p>
        <h2 className="h3" id="tour-title" style={{ margin: '4px 0 6px' }}>{step.title}</h2>
        <p className="small muted" id="tour-body">{step.body}</p>
        <div className="tour-actions">
          <button className="btn sm ghost" onClick={onDone}>{t('Skip', 'ข้าม')}</button>
          <span style={{ flex: 1 }} />
          {i > 0 && <button className="btn sm" onClick={() => setI(i - 1)}>{t('Back', 'ย้อนกลับ')}</button>}
          <button className="btn sm primary" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? t('Got it', 'เข้าใจแล้ว') : t('Next', 'ถัดไป')}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function Progress({ value }) {
  return <div className="progress" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${value})` }} /></div>
}

// True on laptop-width screens.
// eslint-disable-next-line react-refresh/only-export-components -- tiny hook shared by screens
export function useWide() {
  const q = '(min-width: 960px)'
  const [wide, setWide] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q); const on = () => setWide(m.matches)
    m.addEventListener('change', on); return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

// A person's initials in a coloured circle.
export function Avatar({ initials, size = 44, team }) {
  return <span className={`avatar${team ? ' team' : ''}`} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{initials}</span>
}

// A small burst of colour for moments worth celebrating (booking sent, a vital all clear).
export function Burst({ size = 120 }) {
  const bits = Array.from({ length: 14 }, (_, i) => i)
  return (
    <span className="burst" style={{ width: size, height: size }} aria-hidden="true">
      {bits.map((i) => <i key={i} style={{ '--a': `${(360 / bits.length) * i}deg`, '--d': `${(i % 3) * 40}ms`, '--c': ['var(--brand)', 'var(--ok)', '#5b9bd5', 'var(--gap)'][i % 4] }} />)}
    </span>
  )
}
