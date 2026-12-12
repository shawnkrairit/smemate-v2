import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  STATIONS,
  EXPOSURE_BY_PRIORITY, DEMO_PROFILE, DEMO_ANSWERS, DEADLINES, CASES, VAULT, NEWS, SERVICES,
} from './data'
import { stationHealth, buildPlan } from './logic'

const Ctx = createContext(null)
const KEY = 'smemate.v2'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}
function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode */ }
}

function parseHash() {
  const raw = (location.hash || '').replace(/^#\/?/, '')
  const [path, query] = raw.split('?')
  const parts = path.split('/').filter(Boolean)
  return { name: parts[0] || '', param: parts[1] || null, query: new URLSearchParams(query || '') }
}

const dayIso = (offset) => { const d = new Date(); d.setHours(9, 0, 0, 0); d.setDate(d.getDate() + offset); return d.toISOString() }

export function StoreProvider({ children }) {
  const [initial] = useState(load)
  const [lang, setLang] = useState(initial.lang || 'en')
  const [theme, setTheme] = useState(initial.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const [profile, setProfile] = useState(initial.profile || null)
  const [answers, setAnswers] = useState(initial.answers || {})
  const [done, setDone] = useState(initial.done || {}) // reminders/tasks marked done
  const [line, setLine] = useState(initial.line ?? false) // LINE reminders connected
  const [myCases, setMyCases] = useState(initial.myCases || []) // requests booked by this user
  const [toured, setToured] = useState(initial.toured ?? false)
  const [myDocs, setMyDocs] = useState(initial.myDocs || [])
  const [route, setRoute] = useState(parseHash)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()

  useEffect(() => { save({ lang, theme, profile, answers, done, line, myCases, toured, myDocs }) }, [lang, theme, profile, answers, done, line, myCases, toured, myDocs])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => {
    // Swap all surfaces at once instead of each fading at its own speed.
    const root = document.documentElement
    root.classList.add('no-anim')
    root.dataset.theme = theme
    const id = setTimeout(() => root.classList.remove('no-anim'), 50)
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', theme === 'dark' ? '#07131f' : '#f6f3ee'))
    return () => clearTimeout(id)
  }, [theme])
  useEffect(() => {
    const on = () => { setRoute(parseHash()); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((path) => { location.hash = '/' + path.replace(/^\//, '') }, [])
  const back = useCallback((fallback = 'today') => {
    if (history.length > 1) history.back(); else go(fallback)
  }, [go])
  const t = useCallback((en, th) => (lang === 'th' && th ? th : en), [lang])
  const say = useCallback((msg, action) => {
    clearTimeout(toastTimer.current)
    setToast({ msg, action, id: Date.now() })
    toastTimer.current = setTimeout(() => {
      setToast((x) => (x ? { ...x, leaving: true } : x))
      toastTimer.current = setTimeout(() => setToast(null), 160)
    }, action ? 5000 : 2600)
  }, [])

  const dismiss = useCallback(() => { clearTimeout(toastTimer.current); setToast(null) }, [])
  const answer = useCallback((stationId, qId, value) => {
    setAnswers((a) => ({ ...a, [`${stationId}.${qId}`]: value }))
  }, [])

  const loadDemo = useCallback(() => {
    setProfile({ ...DEMO_PROFILE, demo: true })
    setAnswers(DEMO_ANSWERS)
    setToured(false)
  }, [])
  const addDoc = useCallback((file) => {
    const doc = { id: 'f' + Date.now(), station: 'business-setup', en: file.name, th: file.name, issued: new Date().toISOString(), expires: null, kind: file.type === 'application/pdf' ? 'pdf' : 'image', mine: true }
    setMyDocs((x) => [doc, ...x])
  }, [])
  const updateCase = useCallback((id, fn) => setMyCases((x) => x.map((c) => (c.id === id ? fn(c) : c))), [])
  const addCase = useCallback((serviceId, note, slot) => {
    const svc = SERVICES.find((s) => s.id === serviceId) || SERVICES.find((s) => s.id === 'consult')
    const c = {
      id: 'm' + Date.now(), serviceId: svc.id, ref: 'SM-' + String(Date.now()).slice(-5), lawyer: ['Assigning a lawyer', 'กำลังจัดทนาย'],
      stage: 0, updated: new Date().toISOString(), note,
      steps: [['Request received', 'ได้รับคำขอ'], ['Lawyer confirms the time', 'ทนายยืนยันเวลา'], ['Intake call', 'คุยเบื้องต้น'], ['Quote and next steps', 'ใบเสนอราคาและขั้นตอนต่อไป']],
      todo: null, mine: true, slot, thread: [],
    }
    setMyCases((x) => [c, ...x])
    return c
  }, [])
  const reset = useCallback(() => {
    setProfile(null); setAnswers({}); setDone({}); setLine(false); setMyCases([]); setToured(false); setMyDocs([])
    try { localStorage.removeItem('smemate.v2.custom') } catch { /* ignore */ }
  }, [])

  // Demo business sees the sample world; a real user only sees what fits their answers.
  const isDemo = !!profile && (profile.demo || (profile.company === DEMO_PROFILE.company && profile.regNo === DEMO_PROFILE.regNo))
  // Booked calls show up in the calendar.
  const bookingDates = useMemo(() => myCases.filter((c) => c.slot).map((c) => ({
    id: 'b-' + c.id, station: 'governance-events', date: c.slot.iso, who: 'SMEmate', caseId: c.id,
    en: `Call with D&A at ${c.slot.time}`, th: `นัดคุยกับ D&A เวลา ${c.slot.time} น.`,
  })), [myCases])
  const data = useMemo(() => {
    if (isDemo) return { deadlines: [...DEADLINES, ...bookingDates], cases: [...myCases, ...CASES], vault: [...myDocs, ...VAULT], news: NEWS.map((n) => ({ ...n })) }
    const staff = profile?.headcount && profile.headcount !== 'just_me'
    const vat = profile?.revenue === 'over'
    const deadlines = DEADLINES.filter((d) => d.when === 'all' || (d.when === 'staff' && staff) || (d.when === 'vat' && vat) || (d.when === 'ltd' && ['ltd', 'ltd_foreign'].includes(profile?.entity_type)))
      .map((d) => (d.who === 'HR' || d.who === 'Accountant' ? { ...d, who: 'You' } : d))
    if (profile?.has_foreign_staff) deadlines.push({ id: 'g-90', station: 'foreign-workforce', date: dayIso(30), en: '90-day report for foreign staff', th: 'รายงานตัว 90 วันของพนักงานต่างชาติ', who: 'You', serviceId: 'ninety-day' })
    const news = NEWS.filter((n) => n.when !== 'foreign' || profile?.has_foreign_staff).map((n) => ({ ...n, why: n.whyAll }))
    return { deadlines: [...deadlines, ...bookingDates], cases: myCases, vault: myDocs, news }
  }, [isDemo, profile, myCases, myDocs, bookingDates])

  const health = useMemo(() => {
    const stations = STATIONS.map((s) => ({ ...s, ...stationHealth(s, answers, profile) }))
    const scored = stations.filter((s) => s.score !== null)
    const score = scored.length ? Math.round(scored.reduce((n, s) => n + s.score, 0) / scored.length) : null
    const plan = buildPlan(answers, profile)
    const exposure = plan.reduce(([lo, hi], it) => {
      const [a, b] = EXPOSURE_BY_PRIORITY[it.priority] || [0, 0]
      return [lo + a, hi + b]
    }, [0, 0])
    const checked = stations.filter((s) => s.status !== 'idle').length
    const counts = { ok: 0, gap: 0, risk: 0, idle: 0, na: 0 }
    stations.forEach((s) => { counts[s.status] += 1 })
    return { stations, score, plan, exposure, checked, counts }
  }, [answers, profile])

  const value = {
    lang, setLang, theme, setTheme, t,
    profile, setProfile, answers, answer, loadDemo, reset,
    done, setDone, line, setLine, isDemo, data, addCase, updateCase, addDoc, toured, setToured,
    route, go, back, toast, say, dismiss, health,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook lives beside its provider
export const useStore = () => useContext(Ctx)
