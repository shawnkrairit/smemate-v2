import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  STATIONS,
  EXPOSURE_BY_PRIORITY, DEMO_PROFILE, DEMO_ANSWERS, DEADLINES, CASES, VAULT, NEWS, SERVICES,
  TEAM_CHAT, TEAM_WELCOME, CASE_RECEIVED, DEMO_CHATS, DEMO_READ,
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
  const [chats, setChats] = useState(initial.chats || {}) // messages the user sent, plus replies, per conversation
  const [readAt, setReadAt] = useState(initial.readAt || {})
  const [since, setSince] = useState(() => initial.since || (initial.profile ? new Date().toISOString() : null)) // when this user started; anchors the welcome message
  const [typing, setTyping] = useState({})
  const [parked, setParked] = useState(initial.parked || null)
  const [route, setRoute] = useState(parseHash)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()
  const isDemoRef = useRef(false) // read inside callbacks that tag sample-only records

  useEffect(() => { save({ lang, theme, profile, answers, done, line, myCases, toured, myDocs, chats, readAt, since, parked }) }, [lang, theme, profile, answers, done, line, myCases, toured, myDocs, chats, readAt, since, parked])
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
    // Native-feeling navigation: drilling in slides forward, going back slides back,
    // switching sections cross-fades. Uses the View Transitions API where available.
    const ORDER = ['today', 'route', 'calendar', 'messages', 'cases', 'services', 'book', 'vault', 'ask', 'account']
    let prev = parseHash()
    const on = () => {
      const next = parseHash()
      const apply = () => { setRoute(next); window.scrollTo({ top: 0 }) }
      const html = document.documentElement
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      let dir = 'fade'
      if (next.name === prev.name) dir = next.param && !prev.param ? 'push' : !next.param && prev.param ? 'pop' : 'fade'
      else if (next.name === 'book' || (next.name === 'cases' && next.param) || (next.name === 'messages' && next.param)) dir = 'push'
      else if (prev.name === 'book' || prev.name === 'setup' || prev.name === 'welcome' || next.name === 'welcome') dir = 'fade'
      else dir = ORDER.indexOf(next.name) >= ORDER.indexOf(prev.name) ? 'tab-fwd' : 'tab-back'
      prev = next
      if (!document.startViewTransition || reduce || document.hidden) { apply(); return }
      html.dataset.nav = dir
      const vt = document.startViewTransition(() => flushSync(apply))
      // A quick second tap skips the running transition; that's expected, not an error.
      vt.ready.catch(() => {})
      vt.finished.finally(() => { if (html.dataset.nav === dir) delete html.dataset.nav })
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  // replace: swap the current history entry, so Back skips finished flows (like a sent booking).
  const go = useCallback((path, opts) => {
    const h = '#/' + path.replace(/^\//, '')
    if (opts?.replace) { history.replaceState(null, '', h); dispatchEvent(new HashChangeEvent('hashchange')) } else location.hash = h
  }, [])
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

  // Exploring the sample business parks the owner's own profile and answers, and puts them back on exit.
  const loadDemo = useCallback(() => {
    if (profile && !profile.demo) setParked({ profile, answers, done, toured })
    setProfile({ ...DEMO_PROFILE, demo: true })
    setAnswers(DEMO_ANSWERS)
    setToured(false)
  }, [profile, answers, done, toured])
  const exitDemo = useCallback(() => {
    if (parked) { setProfile(parked.profile); setAnswers(parked.answers); setDone(parked.done || {}); setToured(parked.toured ?? true); setParked(null); return true }
    setProfile(null); setAnswers({}); setDone({}); setToured(false)
    return false
  }, [parked])
  const addDoc = useCallback((file) => {
    const doc = { demo: isDemoRef.current || undefined, id: 'f' + Date.now(), station: 'business-setup', en: file.name, th: file.name, issued: new Date().toISOString(), expires: null, kind: file.type === 'application/pdf' ? 'pdf' : 'image', mine: true }
    setMyDocs((x) => [doc, ...x])
  }, [])
  const updateCase = useCallback((id, fn) => setMyCases((x) => x.map((c) => (c.id === id ? fn(c) : c))), [])
  const addCase = useCallback((serviceId, note, slot) => {
    const svc = SERVICES.find((s) => s.id === serviceId) || SERVICES.find((s) => s.id === 'consult')
    const c = {
      id: 'm' + Date.now(), serviceId: svc.id, ref: 'SM-' + String(Date.now()).slice(-5), lawyer: ['Assigning a lawyer', 'กำลังจัดทนาย'],
      stage: 0, updated: new Date().toISOString(), note,
      steps: [['Request received', 'ได้รับคำขอ'], ['Lawyer confirms the time', 'ทนายยืนยันเวลา'], ['Intake call', 'คุยเบื้องต้น'], ['Quote and next steps', 'ใบเสนอราคาและขั้นตอนต่อไป']],
      todo: null, mine: true, slot, demo: isDemoRef.current || undefined,
    }
    setMyCases((x) => [c, ...x])
    return c
  }, [])
  const reset = useCallback(() => {
    setProfile(null); setAnswers({}); setDone({}); setLine(false); setMyCases([]); setToured(false); setMyDocs([]); setChats({}); setReadAt({}); setSince(null); setParked(null)
    try { localStorage.removeItem('smemate.v2.custom') } catch { /* ignore */ }
  }, [])

  // Demo business sees the sample world; a real user only sees what fits their answers.
  const isDemo = !!profile && (profile.demo || (profile.company === DEMO_PROFILE.company && profile.regNo === DEMO_PROFILE.regNo))

  useEffect(() => { isDemoRef.current = isDemo }, [isDemo])
  // Booked calls show up in the calendar.
  const bookingDates = useMemo(() => myCases.filter((c) => c.slot && !!c.demo === isDemo).map((c) => ({
    id: 'b-' + c.id, station: 'governance-events', date: c.slot.iso, who: 'SMEmate', caseId: c.id,
    en: `Call with D&A at ${c.slot.time}`, th: `นัดคุยกับ D&A เวลา ${c.slot.time} น.`,
  })), [myCases, isDemo])
  const data = useMemo(() => {
    // The sample business never shows the owner's real work, and vice versa.
    if (isDemo) return { deadlines: [...DEADLINES, ...bookingDates], cases: [...myCases.filter((c) => c.demo), ...CASES], vault: [...myDocs.filter((d) => d.demo), ...VAULT], news: NEWS.map((n) => ({ ...n })) }
    const staff = profile?.headcount && profile.headcount !== 'just_me'
    const vat = profile?.revenue === 'over'
    const deadlines = DEADLINES.filter((d) => d.when === 'all' || (d.when === 'staff' && staff) || (d.when === 'vat' && vat) || (d.when === 'ltd' && ['ltd', 'ltd_foreign'].includes(profile?.entity_type)))
      .map((d) => (d.who === 'HR' || d.who === 'Accountant' ? { ...d, who: 'You' } : d))
    if (profile?.has_foreign_staff) deadlines.push({ id: 'g-90', station: 'foreign-workforce', date: dayIso(30), en: '90-day report for foreign staff', th: 'รายงานตัว 90 วันของพนักงานต่างชาติ', who: 'You', serviceId: 'ninety-day' })
    const news = NEWS.filter((n) => n.when !== 'foreign' || profile?.has_foreign_staff).map((n) => ({ ...n, why: n.whyAll }))
    return { deadlines: [...deadlines, ...bookingDates], cases: myCases.filter((c) => !c.demo), vault: myDocs.filter((d) => !d.demo), news }
  }, [isDemo, profile, myCases, myDocs, bookingDates])

  // Messaging: one thread with the advisor team, plus one per case with its lawyer.
  const conversations = useMemo(() => {
    const list = [{ ...TEAM_CHAT, seed: isDemo ? DEMO_CHATS.team : TEAM_WELCOME(since || new Date().toISOString()) }]
    data.cases.forEach((c) => {
      const svc = SERVICES.find((x) => x.id === c.serviceId)
      const assigned = !c.mine || c.stage > 0
      const name = assigned ? c.lawyer : ['D&A legal team', 'ทีมทนาย D&A']
      list.push({
        id: c.id, caseId: c.id, name, initials: assigned ? c.lawyer[0].replace('Khun ', '').slice(0, 1) : 'DA',
        role: [`${svc.en} · ${c.ref}`, `${svc.th} · ${c.ref}`],
        seed: DEMO_CHATS[c.id] && isDemo ? DEMO_CHATS[c.id] : c.mine ? CASE_RECEIVED(c.updated) : [],
      })
    })
    const k = (id) => (isDemo ? 'demo:' + id : id) // sample chats never mix with the owner's own
    return list.map((cv) => {
      const msgs = [...cv.seed, ...(chats[k(cv.id)] || [])]
      const readMark = readAt[k(cv.id)] || (isDemo ? DEMO_READ[cv.id] : '') || ''
      const unread = msgs.filter((m) => m.from === 'them' && m.at > readMark).length
      return { ...cv, msgs, last: msgs[msgs.length - 1], unread }
    }).sort((a, b) => (b.last?.at || '').localeCompare(a.last?.at || ''))
  }, [isDemo, since, data.cases, chats, readAt])
  const unreadTotal = conversations.reduce((n, c) => n + c.unread, 0)
  const chatKey = (id) => (isDemoRef.current ? 'demo:' + id : id)
  const markRead = useCallback((id) => setReadAt((r) => ({ ...r, [chatKey(id)]: new Date().toISOString() })), [])
  const replyTimer = useRef({})
  const sendMessage = useCallback((convo, text, file) => {
    const id = chatKey(convo)
    const now = new Date().toISOString()
    const msg = { id: 'm' + Date.now(), from: 'me', at: now, text: [text, text], file }
    setChats((c) => ({ ...c, [id]: [...(c[id] || []), msg] }))
    setReadAt((r) => ({ ...r, [id]: now }))
    // Honest automatic acknowledgement, so the client knows it landed. Real replies come from the lawyer.
    clearTimeout(replyTimer.current[id])
    setTyping((x) => ({ ...x, [convo]: true }))
    replyTimer.current[id] = setTimeout(() => {
      const reply = {
        id: 'r' + Date.now(), from: 'them', auto: true, at: new Date().toISOString(),
        text: file
          ? [`Got it, thanks. “${file.name}” is saved to this conversation and your lawyer has been notified.`, `ได้รับไฟล์ “${file.name}” แล้วค่ะ บันทึกไว้ในแชตนี้และแจ้งทนายแล้ว`]
          : ['Thanks, your message is with the team. We usually reply within 2 business hours (Mon–Fri, 9:00–18:00).', 'ได้รับข้อความแล้วค่ะ ทีมจะตอบกลับภายใน 2 ชั่วโมงทำการ (จันทร์–ศุกร์ 9:00–18:00)'],
      }
      setChats((c) => {
        const prev = c[id] || []
        // One acknowledgement per burst of messages is enough.
        const lastThem = [...prev].reverse().find((m) => m.from === 'them')
        if (lastThem?.auto && Date.now() - new Date(lastThem.at).getTime() < 10 * 60000) return c
        return { ...c, [id]: [...prev, reply] }
      })
      setTyping((x) => ({ ...x, [convo]: false }))
    }, 1700)
  }, [])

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

  // Saving a profile for the first time starts this user's clock (anchors the welcome message).
  const saveProfile = useCallback((p) => { setProfile(p); setSince((x) => x || new Date().toISOString()) }, [])
  const value = {
    lang, setLang, theme, setTheme, t,
    profile, setProfile: saveProfile, answers, answer, loadDemo, exitDemo, hasParked: !!parked, reset,
    done, setDone, line, setLine, isDemo, data, addCase, updateCase, addDoc, toured, setToured,
    conversations, unreadTotal, markRead, sendMessage, typing,
    route, go, back, toast, say, dismiss, health,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook lives beside its provider
export const useStore = () => useContext(Ctx)
