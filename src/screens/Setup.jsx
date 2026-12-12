import { useEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { ENTITY_TYPES, INDUSTRIES, HEADCOUNTS, REVENUES, PAIN_CHIPS } from '../data'
import { Progress } from '../components/ui'

export default function Setup() {
  const { t, go, back, route, setProfile, profile } = useStore()
  const [picked, setPicked] = useState([])
  const chips = PAIN_CHIPS.filter((c) => c.id !== 'all')
  const fromChips = [...new Set(chips.filter((c) => picked.includes(c.id)).flatMap((c) => c.routes_to))]
  const focus = fromChips.length ? fromChips : (route.query.get('focus') || '').split(',').filter(Boolean)
  const [step, setStep] = useState(0)
  const [p, setP] = useState(profile || { company: '', regNo: '', entity_type: null, industry: null, headcount: null, revenue: null, has_foreign_staff: null })
  const [looking, setLooking] = useState(false)
  const [err, setErr] = useState('')
  const set = (k, v) => { setP((x) => ({ ...x, [k]: v })); setErr('') }

  const lookup = () => {
    if (!/^\d{13}$/.test(p.regNo.replace(/\D/g, ''))) { setErr(t('Enter the 13-digit registration number from your company affidavit.', 'กรอกเลขทะเบียนนิติบุคคล 13 หลักจากหนังสือรับรอง')); return }
    setLooking(true)
    setTimeout(() => {
      setLooking(false)
      setP((x) => ({ ...x, company: t('Sample Trading Co., Ltd.', 'บริษัท ตัวอย่างการค้า จำกัด'), entity_type: 'ltd' }))
    }, 900)
  }

  const steps = [
    // First visit only: what's worrying them, so we check those vitals first.
    ...(profile ? [] : [{
      q: t('What brings you here today?', 'วันนี้มีเรื่องอะไรให้ช่วยบ้าง?'),
      hint: t('Pick any that sound like you and we’ll check those first. Or skip: we’ll check everything.', 'เลือกเรื่องที่ตรงกับคุณ เราจะตรวจเรื่องนั้นก่อน หรือข้ามไปก็ได้ เราจะตรวจให้ครบทุกด้าน'),
      body: (
        <div className="chips" role="group" aria-labelledby="setup-q">
          {chips.map((c) => (
            <button key={c.id} className="chip" aria-pressed={picked.includes(c.id)} onClick={() => setPicked((x) => (x.includes(c.id) ? x.filter((y) => y !== c.id) : [...x, c.id]))}>
              {t(c.label_en, c.label_th)}
            </button>
          ))}
        </div>
      ),
      ok: true,
      chips: true,
    }]),
    {
      q: t('Tell us about your business', 'เล่าเกี่ยวกับธุรกิจของคุณ'),
      hint: t('Have a registration number? We’ll fill in the rest from public DBD records.', 'มีเลขทะเบียนนิติบุคคลไหม? เราจะดึงข้อมูลที่เหลือจากฐานข้อมูลกรมพัฒนาธุรกิจการค้า'),
      body: (
        <>
          <div className="field">
            <label className="label" htmlFor="reg">{t('Registration number (optional)', 'เลขทะเบียนนิติบุคคล (ไม่บังคับ)')}</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input id="reg" className="input" inputMode="numeric" placeholder="0105565012345" value={p.regNo} onChange={(e) => set('regNo', e.target.value)} aria-invalid={!!err} aria-describedby={err ? 'reg-err' : undefined} />
              <button className="btn" onClick={lookup} disabled={looking}><MagnifyingGlassIcon size={18} />{looking ? t('Looking…', 'กำลังค้นหา…') : t('Look up', 'ค้นหา')}</button>
            </div>
            {err && <p className="small" style={{ color: 'var(--risk)', marginTop: 6 }} role="alert" id="reg-err">{err}</p>}
          </div>
          <div className="field">
            <label className="label" htmlFor="co">{t('Business name', 'ชื่อธุรกิจ')}</label>
            <input id="co" className="input" placeholder={t('e.g. Pa Daeng Boat Noodles', 'เช่น ร้านก๋วยเตี๋ยวเรือป้าแดง')} value={p.company} onChange={(e) => set('company', e.target.value)} />
          </div>
        </>
      ),
      ok: true,
    },
    {
      q: t('How is your business registered?', 'ธุรกิจของคุณจดทะเบียนรูปแบบใด?'),
      hint: t('This decides which questions apply to you.', 'คำตอบข้อนี้ช่วยเลือกคำถามที่ตรงกับธุรกิจคุณ'),
      body: <Options value={p.entity_type} onPick={(v) => set('entity_type', v)} options={ENTITY_TYPES.map((e) => [e.id, e.label_en, e.label_th])} />,
      ok: !!p.entity_type,
    },
    {
      q: t('Which industry are you in?', 'คุณอยู่ในอุตสาหกรรมใด?'),
      hint: t('Licences and inspections differ a lot by industry.', 'ใบอนุญาตและการตรวจสอบแตกต่างกันมากตามอุตสาหกรรม'),
      body: <Options value={p.industry} onPick={(v) => set('industry', v)} options={INDUSTRIES} />,
      ok: !!p.industry,
    },
    {
      q: t('How many people work with you?', 'มีพนักงานกี่คน?'),
      hint: t('Some rules start at 10 employees, others at 50. We’ll warn you before you cross a line.', 'กฎบางข้อเริ่มที่ 10 คน บางข้อที่ 50 คน เราจะเตือนก่อนคุณถึงเกณฑ์'),
      body: <Options value={p.headcount} onPick={(v) => set('headcount', v)} options={HEADCOUNTS} />,
      ok: !!p.headcount,
    },
    {
      q: t('Roughly how much do you sell in a year?', 'ยอดขายต่อปีประมาณเท่าไร?'),
      hint: t('Above 1.8 million baht you generally need to register for VAT. A rough idea is fine.', 'ถ้าเกิน 1.8 ล้านบาท โดยทั่วไปต้องจดทะเบียน VAT ตอบคร่าว ๆ ได้'),
      body: <Options value={p.revenue} onPick={(v) => set('revenue', v)} options={REVENUES} />,
      ok: !!p.revenue,
    },
    {
      q: t('Do you employ any foreign staff?', 'มีพนักงานต่างชาติหรือไม่?'),
      hint: t('Including anyone you’re about to hire.', 'รวมถึงคนที่กำลังจะจ้าง'),
      body: <Options value={p.has_foreign_staff} onPick={(v) => set('has_foreign_staff', v)} options={[[true, 'Yes', 'มี'], [false, 'No', 'ไม่มี']]} />,
      ok: p.has_foreign_staff !== null,
    },
  ]
  const head = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    head.current?.focus({ preventScroll: true })
  }, [step])
  const s = steps[step]
  const last = step === steps.length - 1

  const next = () => {
    if (!s.ok) { setErr(t('Choose one to continue.', 'เลือกหนึ่งข้อเพื่อดำเนินการต่อ')); return }
    if (!last) { setStep(step + 1); setErr(''); return }
    const editing = !!profile
    setProfile({ ...p, company: p.company.trim() })
    if (editing) { go('account'); return }
    const first = focus[0] || 'business-setup'
    go(`route/${first}?check=1${focus.length ? `&focus=${focus.join(',')}` : ''}`)
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="topbar">
        <button className="iconbtn" aria-label={t('Back', 'ย้อนกลับ')} onClick={() => { setErr(''); if (step) setStep(step - 1); else back('welcome') }}><ArrowLeftIcon size={20} /></button>
        <div style={{ flex: 1, maxWidth: 520, margin: '0 auto' }}><Progress value={(step + 1) / steps.length} /></div>
        <span className="faint num" style={{ width: 40, textAlign: 'right' }}>{step + 1}/{steps.length}</span>
      </header>
      <main className="page narrow" style={{ flex: 1, paddingTop: 24 }}>
        <div className="enter" key={step}>
          <h1 className="display h1" id="setup-q" ref={head} tabIndex={-1} style={{ fontSize: 'clamp(28px, 4vw, 38px)' }}>{s.q}</h1>
          <p className="muted" style={{ margin: '10px 0 24px' }}>{s.hint}</p>
          {s.body}
          {err && <p className="small" style={{ color: 'var(--risk)', marginTop: 10 }} role="alert">{err}</p>}
        </div>
        <div className="sticky-actions" style={{ marginTop: 28, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          {s.chips && !picked.length && <button className="btn ghost" onClick={next}>{t('Skip', 'ข้าม')}</button>}
          <button className="btn primary" onClick={next}>
            {last ? t('Start the vitals check', 'เริ่มตรวจสัญญาณชีพ') : t('Continue', 'ต่อไป')}<ArrowRightIcon size={18} weight="bold" />
          </button>
        </div>
      </main>
    </div>
  )
}

function Options({ value, onPick, options }) {
  const { t } = useStore()
  const list = useRef(null)
  const cur = Math.max(0, options.findIndex(([v]) => v === value))
  // Radio group keyboard: one tab stop, arrows move and select.
  const onKey = (e, i) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    const n = (i + d + options.length) % options.length
    onPick(options[n][0])
    list.current?.querySelectorAll('[role="radio"]')[n]?.focus()
  }
  return (
    <div className="panel" role="radiogroup" aria-labelledby="setup-q" ref={list}>
      <ul className="rows">
        {options.map(([v, en, th], i) => (
          <li key={String(v)}>
            <button className="row" role="radio" aria-checked={value === v} tabIndex={i === cur ? 0 : -1} onClick={() => onPick(v)} onKeyDown={(e) => onKey(e, i)}>
              <span className="grow title">{t(en, th)}</span>
              <span aria-hidden="true" className="radio-dot" data-on={value === v} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
