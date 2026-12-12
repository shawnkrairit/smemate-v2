import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifyingGlassIcon, ScalesIcon, ClockIcon, FileTextIcon, ArrowRightIcon, VideoCameraIcon, PhoneIcon, ChatTextIcon, CheckCircleIcon, ArrowLeftIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { SERVICES, AREAS, STATIONS, PHOTO, AREA_PHOTO_BY_PRACTICE } from '../data'
import { Row, TopBar, Progress, Photo, Burst } from '../components/ui'

export function Services() {
  const { t, go, health, profile } = useStore()
  const [q, setQ] = useState('')
  const [area, setArea] = useState('all')
  // Most relevant first: the free call, then services for vitals with open issues; hide-to-bottom what can't apply.
  const rank = (s) => {
    if (s.id === 'consult') return -100
    const st = health.stations.find((x) => x.id === s.station)
    if (st?.status === 'na') return 50
    if (s.station === 'foreign-workforce' && profile?.has_foreign_staff === false) return 50
    return -(st?.gaps || 0) * 10 + (health.plan.some((p) => p.service_link === s.id) ? -5 : 0)
  }
  const list = SERVICES.filter((s) =>
    (area === 'all' || s.area === area) &&
    (!q || (s.en + ' ' + s.th + ' ' + s.summary.join(' ')).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => rank(a) - rank(b))
  const featured = list.filter((s) => s.id !== 'consult').slice(0, 2)

  return (
    <>
      <TopBar title={t('Services', 'บริการ')} />
      <div className="page wide svc-page">
        <h1 className="display h1">{t('Get it done by a lawyer', 'ให้ทนายดำเนินการแทนคุณ')}</h1>
        <p className="muted" style={{ margin: '8px 0 22px' }}>{t('Fixed scope, clear timeline, a quote before any work starts.', 'ขอบเขตชัดเจน ระยะเวลาชัดเจน แจ้งราคาก่อนเริ่มงาน')}</p>
        {!q && area === 'all' && (
          <div className="svc-feature">
            {['consult', ...featured.map((x) => x.id)].map((id) => {
              const s = SERVICES.find((x) => x.id === id)
              return (
                <button key={id} className="svc-card" onClick={() => go(`services/${id}`)}>
                  <Photo src={PHOTO(AREA_PHOTO_BY_PRACTICE[s.area], 800, 500)} alt="" />
                  <div className="body">
                    <p className="title">{t(s.en, s.th)}</p>
                    <p className="small muted" style={{ marginTop: 4 }}>{t(...s.summary)}</p>
                    <p className="small" style={{ marginTop: 10, fontWeight: 600, color: 'var(--brand-ink)' }}>{t(...s.time)}</p>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        <div style={{ position: 'relative', marginBottom: 14 }}>
          <MagnifyingGlassIcon size={18} style={{ position: 'absolute', left: 14, top: 14, color: 'var(--ink-3)' }} />
          <input className="input" style={{ paddingLeft: 42 }} placeholder={t('Search: work permit, trademark, VAT…', 'ค้นหา: ใบอนุญาตทำงาน เครื่องหมายการค้า VAT…')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Search services', 'ค้นหาบริการ')} />
        </div>
        <div className="chips" style={{ marginBottom: 20 }} role="group" aria-label={t('Practice area', 'สาขา')}>
          {AREAS.map(([id, en, th]) => <button key={id} className="chip" aria-pressed={area === id} onClick={() => setArea(id)}>{t(en, th)}</button>)}
        </div>

        {list.length === 0 ? (
          <div className="panel pad">
            <p style={{ fontWeight: 600 }}>{t(`No service matches “${q}”`, `ไม่พบบริการ “${q}”`)}</p>
            <p className="muted small" style={{ margin: '4px 0 12px' }}>{t('Describe it to a lawyer instead and we’ll point you to the right one.', 'เล่าให้ทนายฟังแทน แล้วเราจะแนะนำบริการที่เหมาะสม')}</p>
            <button className="btn sm primary" onClick={() => go('book/consult')}>{t('Talk to a lawyer', 'คุยกับทนาย')}</button>
          </div>
        ) : (
          <div className="panel"><ul className="rows">
            {list.map((s) => {
              const st = STATIONS.find((x) => x.id === s.station)
              return (
                <li key={s.id}>
                  <Row icon={<ScalesIcon size={22} />} title={t(s.en, s.th)}
                    sub={`${t(...s.time)}${st ? ' · ' + t(st.label_en, st.label_th) : ''}`}
                    onClick={() => go(`services/${s.id}`)} />
                </li>
              )
            })}
          </ul></div>
        )}
      </div>
    </>
  )
}

export function ServiceDetail({ id }) {
  const { t, go } = useStore()
  const s = SERVICES.find((x) => x.id === id) || SERVICES[0]
  const st = STATIONS.find((x) => x.id === s.station)
  const how = [
    [t('Free 15-minute intake', 'คุยเบื้องต้นฟรี 15 นาที'), t('A lawyer confirms what you need.', 'ทนายยืนยันสิ่งที่คุณต้องการ')],
    [t('Fixed quote', 'ใบเสนอราคา'), t('You approve the price before work starts.', 'คุณอนุมัติราคาก่อนเริ่มงาน')],
    [t('Upload documents', 'อัปโหลดเอกสาร'), t('Straight into your vault, checked by us.', 'ส่งเข้าคลังเอกสาร เราตรวจให้')],
    [t('We file and track it', 'เรายื่นและติดตาม'), t('Every step shows up in Cases.', 'ทุกขั้นตอนแสดงในหน้างานของฉัน')],
  ]
  return (
    <>
      <TopBar title={t(s.en, s.th)} backTo="services" />
      <div className="page narrow">
        <div className="area-hero" style={{ aspectRatio: '24 / 9' }}><Photo src={PHOTO(AREA_PHOTO_BY_PRACTICE[s.area], 1400, 520)} alt="" /></div>
        {st && <p className="faint">{t(`Vital ${st.sort_order}: ${st.label_en}`, `สัญญาณชีพที่ ${st.sort_order}: ${st.label_th}`)}</p>}
        <h1 className="display h1" style={{ marginTop: 4 }}>{t(s.en, s.th)}</h1>
        <p className="muted" style={{ marginTop: 10, maxWidth: '58ch' }}>{t(...s.summary)}</p>

        <div className="grid-2 even" style={{ marginTop: 22 }}>
          <div className="panel pad" style={{ display: 'flex', gap: 12 }}><ClockIcon size={22} /><div><p className="faint">{t('Timeline', 'ระยะเวลา')}</p><p style={{ fontWeight: 600 }}>{t(...s.time)}</p></div></div>
          <div className="panel pad" style={{ display: 'flex', gap: 12 }}><ScalesIcon size={22} /><div><p className="faint">{t('Price', 'ราคา')}</p><p style={{ fontWeight: 600 }}>{s.free ? t('Free. If you need more, you get a fixed quote first.', 'ฟรี หากต้องการให้ดำเนินการต่อ จะแจ้งราคาก่อนเสมอ') : t('Fixed quote after intake', 'แจ้งราคาหลังคุยเบื้องต้น')}</p></div></div>
        </div>

        <section className="section">
          <h2 className="h3" style={{ marginBottom: 10 }}>{t('What you’ll need', 'เอกสารที่ต้องใช้')}</h2>
          <div className="panel"><ul className="rows">
            {s.needs.map((n) => <li key={n[0]} className="row" style={{ cursor: 'default' }}><FileTextIcon size={20} /><span className="grow">{t(...n)}</span></li>)}
          </ul></div>
        </section>

        <section className="section">
          <h2 className="h3" style={{ marginBottom: 14 }}>{t('How it works', 'ขั้นตอน')}</h2>
          <ol className="steps">
            {how.map(([a, b], i) => (
              <li key={a}><span className="n small num">{i + 1}</span><div><p style={{ fontWeight: 600 }}>{a}</p><p className="small muted">{b}</p></div></li>
            ))}
          </ol>
        </section>

        <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
          <button className="btn accent" onClick={() => go(`book/${s.id}`)}>{t('Request this service', 'ขอใช้บริการนี้')}<ArrowRightIcon size={18} weight="bold" /></button>
          <button className="btn" onClick={() => go(`ask?q=${encodeURIComponent(t(s.en, s.th))}`)}>{t('Ask a question first', 'ถามก่อน')}</button>
        </div>
      </div>
    </>
  )
}

function slots(lang) {
  const out = []
  const d = new Date()
  while (out.length < 3) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    out.push({ key: d.toDateString(), label: d.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), times: ['09:30', '11:00', '14:00', '16:30'] })
  }
  return out
}

export function Book({ id }) {
  const { t, lang, go, back, route, profile, say, addCase } = useStore()
  const s = SERVICES.find((x) => x.id === id) || SERVICES.find((x) => x.id === 'consult')
  const from = STATIONS.find((x) => x.id === route.query.get('from'))
  const [step, setStep] = useState(0)
  const [f, setF] = useState({
    about: from ? t(`From my vitals check: ${from.label_en}.`, `จากการตรวจสัญญาณชีพ: ${from.label_th}`) : '',
    mode: 'video', day: null, time: null,
    name: profile?.owner || '', phone: '', email: '', consent: false,
  })
  const [err, setErr] = useState('')
  const [caseId, setCaseId] = useState(null)
  const [dir, setDir] = useState('fwd')
  const stepHead = useRef(null)
  const firstStep = useRef(true)
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return }
    (stepHead.current || document.querySelector('main h1'))?.focus({ preventScroll: true })
  }, [step])
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErr(''); setErrField(null) }
  const [errField, setErrField] = useState(null)
  const inv = (id) => ({ 'aria-invalid': errField === id || undefined, 'aria-describedby': errField === id ? 'book-err' : undefined })
  const days = useMemo(() => slots(lang), [lang])

  const checks = [
    () => (f.about.trim().length >= 10 ? true : [t('Tell us a little more (at least a sentence).', 'เล่าเพิ่มอีกนิด (อย่างน้อยหนึ่งประโยค)'), 'about']),
    () => (f.day && f.time ? true : [t('Pick a day and a time.', 'เลือกวันและเวลา'), null]),
    () => {
      const digits = f.phone.replace(/\D/g, '').length
      if (!f.name.trim()) return [t('Add your name.', 'กรอกชื่อของคุณ'), 'nm']
      if (digits < 9 || digits > 10) return [t('Phone numbers have 9–10 digits, like 081 234 5678.', 'เบอร์โทรต้องมี 9–10 หลัก เช่น 081 234 5678'), 'ph']
      if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return [t('Check the email, like name@company.com. Or leave it empty.', 'ตรวจอีเมลอีกครั้ง เช่น name@company.com หรือเว้นว่างไว้'), 'em']
      if (!f.consent) return [t('Agree to the privacy notice to continue.', 'ยอมรับประกาศความเป็นส่วนตัวเพื่อดำเนินการต่อ'), 'consent']
      return true
    },
  ]
  const next = () => {
    const ok = checks[step]?.()
    if (ok !== true) {
      setErr(ok[0]); setErrField(ok[1])
      setTimeout(() => (ok[1] ? document.getElementById(ok[1]) : document.querySelector('.err-msg'))?.focus(), 30)
      return
    }
    setErrField(null)
    setDir('fwd')
    if (step < 2) { setStep(step + 1); return }
    const at = new Date(f.day); const [hh, mm] = f.time.split(':'); at.setHours(+hh, +mm, 0, 0)
    const c = addCase(s.id, f.about, { iso: at.toISOString(), time: f.time, mode: f.mode }); setCaseId(c.id)
    setStep(3); say(t('Request sent', 'ส่งคำขอแล้ว'))
  }

  if (step === 3) {
    const day = days.find((d) => d.key === f.day)
    return (
      <div className="page narrow" style={{ paddingTop: 48 }}>
        <div className="enter">
          <span className="success-mark"><Burst /><CheckCircleIcon size={56} weight="fill" style={{ color: 'var(--ok)' }} /></span>
          <h1 className="display h1" style={{ marginTop: 14 }}>{t('Request sent', 'ส่งคำขอแล้ว')}</h1>
          <p className="muted" style={{ margin: '10px 0 22px', maxWidth: '50ch' }}>
            {t(`${day.label} at ${f.time}, by ${f.mode === 'video' ? 'video call' : f.mode === 'phone' ? 'phone' : 'chat'}. A D&A lawyer will confirm within 2 business hours.`,
              `${day.label} เวลา ${f.time} ผ่าน${f.mode === 'video' ? 'วิดีโอคอล' : f.mode === 'phone' ? 'โทรศัพท์' : 'แชท'} ทนาย D&A จะยืนยันภายใน 2 ชั่วโมงทำการ`)}
          </p>
          <ol className="steps">
            <li className="done"><span className="n"><CheckCircleIcon size={16} weight="bold" /></span><div><p style={{ fontWeight: 600 }}>{t('Request received', 'ได้รับคำขอแล้ว')}</p><p className="small muted">{t(s.en, s.th)}</p></div></li>
            <li className="now"><span className="n small">2</span><div><p style={{ fontWeight: 600 }}>{t('Lawyer confirms the time', 'ทนายยืนยันเวลา')}</p><p className="small muted">{t('You’ll get a message here and by email.', 'คุณจะได้รับข้อความที่นี่และทางอีเมล')}</p></div></li>
            <li><span className="n small">3</span><div><p style={{ fontWeight: 600 }}>{t('Intake call, then your quote', 'คุยเบื้องต้น แล้วรับใบเสนอราคา')}</p></div></li>
          </ol>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn primary" onClick={() => go(caseId ? `cases/${caseId}` : 'cases', { replace: true })}>{t('Track this request', 'ติดตามคำขอนี้')}</button>
            <button className="btn" onClick={() => go(caseId ? `messages/${caseId}` : 'messages', { replace: true })}>{t('Message the team', 'ส่งข้อความถึงทีม')}</button>
            <button className="btn" onClick={() => go('today')}>{t('Back to Today', 'กลับหน้าวันนี้')}</button>
          </div>
        </div>
      </div>
    )
  }

  const titles = [t('What do you need help with?', 'ต้องการความช่วยเหลือเรื่องอะไร?'), t('When should we talk?', 'สะดวกคุยเมื่อไหร่?'), t('How do we reach you?', 'ติดต่อคุณอย่างไร?')]
  return (
    <div style={{ minHeight: '100dvh' }}>
      <header className="topbar">
        <button className="iconbtn" aria-label={t('Back', 'ย้อนกลับ')} onClick={() => { setDir('back'); setErr(''); setErrField(null); if (step) setStep(step - 1); else back('services') }}><ArrowLeftIcon size={20} /></button>
        <div style={{ flex: 1, maxWidth: 520, margin: '0 auto' }}><Progress value={(step + 1) / 3} /></div>
        <span className="faint num" style={{ width: 40, textAlign: 'right' }}>{step + 1}/3</span>
      </header>
      <div className="page narrow">
        <p className="faint">{t(s.en, s.th)}</p>
        <div className="enter" key={step} data-dir={dir}>
          <h1 className="display h1" data-focus-first tabIndex={-1} ref={stepHead} style={{ margin: '4px 0 22px', fontSize: 'clamp(28px, 4vw, 38px)' }}>{titles[step]}</h1>
          {step === 0 && (
            <div className="field">
              <label className="label" htmlFor="about">{t('A few sentences is enough', 'ไม่กี่ประโยคก็พอ')}</label>
              <textarea id="about" className="textarea" {...inv('about')} value={f.about} onChange={(e) => set('about', e.target.value)} placeholder={t('e.g. I want my shop lease checked before I renew it next month.', 'เช่น อยากให้ช่วยตรวจสัญญาเช่าร้านก่อนต่อสัญญาเดือนหน้า')} />
            </div>
          )}
          {step === 1 && (
            <>
              <div className="seg" role="group" aria-label={t('How to talk', 'ช่องทาง')} style={{ marginBottom: 20 }}>
                <button aria-pressed={f.mode === 'video'} onClick={() => set('mode', 'video')}><VideoCameraIcon size={16} style={{ verticalAlign: -3, marginRight: 6 }} />{t('Video', 'วิดีโอ')}</button>
                <button aria-pressed={f.mode === 'phone'} onClick={() => set('mode', 'phone')}><PhoneIcon size={16} style={{ verticalAlign: -3, marginRight: 6 }} />{t('Phone', 'โทร')}</button>
                <button aria-pressed={f.mode === 'chat'} onClick={() => set('mode', 'chat')}><ChatTextIcon size={16} style={{ verticalAlign: -3, marginRight: 6 }} />{t('Chat', 'แชท')}</button>
              </div>
              {days.map((d) => (
                <div key={d.key} style={{ marginBottom: 16 }}>
                  <p style={{ fontWeight: 600, marginBottom: 8 }}>{d.label}</p>
                  <div className="chips">
                    {d.times.map((tm) => (
                      <button key={tm} className="chip num" aria-label={`${d.label} ${tm}`} aria-pressed={f.day === d.key && f.time === tm} onClick={() => { set('day', d.key); set('time', tm) }}>{tm}</button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
          {step === 2 && (
            <>
              <div className="field"><label className="label" htmlFor="nm">{t('Your name', 'ชื่อของคุณ')}</label><input id="nm" className="input" {...inv('nm')} autoComplete="name" value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
              <div className="field"><label className="label" htmlFor="ph">{t('Phone', 'เบอร์โทร')}</label><input id="ph" className="input" {...inv('ph')} inputMode="tel" autoComplete="tel" placeholder="081 234 5678" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></div>
              <div className="field"><label className="label" htmlFor="em">{t('Email (optional)', 'อีเมล (ไม่บังคับ)')}</label><input id="em" className="input" {...inv('em')} type="email" autoComplete="email" placeholder="name@company.com" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14 }}>
                <input id="consent" type="checkbox" {...inv('consent')} checked={f.consent} onChange={(e) => set('consent', e.target.checked)} style={{ width: 24, height: 24, accentColor: 'var(--brand-ink)', marginTop: 0, flex: 'none' }} />
                <span className="muted">{t('I agree that D&A may use these details to handle my request, as described in the ', 'ยินยอมให้ D&A ใช้ข้อมูลนี้เพื่อดำเนินการตามคำขอ ตาม')}<button type="button" className="linkbtn inline" onClick={(e) => { e.preventDefault(); say(t('Opening privacy notice', 'กำลังเปิดประกาศความเป็นส่วนตัว')) }}>{t('privacy notice', 'ประกาศความเป็นส่วนตัว')}</button>{lang === 'th' ? '' : '.'}</span>
              </label>
            </>
          )}
        </div>
        {err && <p className="small err-msg" id="book-err" tabIndex={-1} style={{ color: 'var(--risk)', marginTop: 14 }} role="alert">{err}</p>}
        <div className="sticky-actions in-app" style={{ marginTop: 26, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn primary" onClick={next}>{step < 2 ? t('Continue', 'ต่อไป') : t('Send request', 'ส่งคำขอ')}<ArrowRightIcon size={18} weight="bold" /></button>
        </div>
      </div>
    </div>
  )
}
