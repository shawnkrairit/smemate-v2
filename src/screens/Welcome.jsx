import { useEffect, useRef, useState } from 'react'
import {
  ArrowRightIcon, MoonIcon, SunIcon, HeartbeatIcon, CalendarCheckIcon, ChatsCircleIcon,
  CheckCircleIcon, WarningCircleIcon, FilePdfIcon, BellRingingIcon, ShieldCheckIcon,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { STATIONS } from '../data'

const STATUSES = ['ok', 'ok', 'ok', 'risk', 'gap', 'ok', 'ok', 'gap', 'ok', 'risk', 'ok', 'ok']

const SLIDES = [
  {
    icon: HeartbeatIcon,
    title: ['See how healthy your business is', 'รู้ว่าธุรกิจคุณแข็งแรงแค่ไหน'],
    body: ['Answer simple yes/no questions across 12 Business Vitals. Get a score and the fixes that matter most.', 'ตอบคำถามง่าย ๆ ใน 12 สัญญาณชีพธุรกิจ แล้วรับคะแนนและสิ่งที่ควรแก้ก่อน'],
  },
  {
    icon: CalendarCheckIcon,
    title: ['Never miss a deadline', 'ไม่พลาดทุกกำหนดส่ง'],
    body: ['Tax, social security and licence dates in one calendar, with reminders on LINE.', 'ภาษี ประกันสังคม และใบอนุญาต รวมไว้ในปฏิทินเดียว พร้อมแจ้งเตือนทาง LINE'],
  },
  {
    icon: ChatsCircleIcon,
    title: ['A lawyer in your pocket', 'มีทนายอยู่ใกล้ตัว'],
    body: ['Chat with D&A lawyers, book a free 15-minute call and follow every case.', 'แชตกับทนาย D&A จองคุยฟรี 15 นาที และติดตามทุกงาน'],
  },
]

/* ---------- Live app previews, built from the app's own look ---------- */
function VisualScore({ on }) {
  const { t } = useStore()
  const r = 44; const c = 2 * Math.PI * r
  return (
    <div className="wv wv-score" aria-hidden="true">
      <div className="wv-card">
        <div className="wv-ring">
          <svg viewBox="0 0 100 100" width="104" height="104">
            <circle cx="50" cy="50" r={r} className="ring-bg" />
            <circle cx="50" cy="50" r={r} className="ring-fg" style={{ strokeDasharray: c, strokeDashoffset: on ? c * 0.28 : c }} />
          </svg>
          <span className="wv-num">72</span>
        </div>
        <div>
          <p className="wv-label">{t('Vitals score', 'คะแนนสัญญาณชีพ')}</p>
          <p className="wv-up">+12 {t('this month', 'เดือนนี้')}</p>
        </div>
      </div>
      <div className="wv-dots">{STATUSES.map((s, i) => <i key={i} className={s} style={{ '--i': i }} />)}</div>
      <div className="wv-rows">
        <p><CheckCircleIcon size={18} weight="fill" className="ok" />{t(STATIONS[1].label_en, STATIONS[1].label_th)}</p>
        <p><WarningCircleIcon size={18} weight="fill" className="gap" />{t(STATIONS[5].label_en, STATIONS[5].label_th)}</p>
        <p><WarningCircleIcon size={18} weight="fill" className="risk" />{t(STATIONS[3].label_en, STATIONS[3].label_th)}</p>
      </div>
    </div>
  )
}

function VisualDeadlines() {
  const { t, lang } = useStore()
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x }
  const m = (x) => x.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { month: 'short' })
  const rows = [
    [d(3), ['VAT return (P.P.30)', 'ยื่นภาษีมูลค่าเพิ่ม (ภ.พ.30)'], ['In 3 days', 'อีก 3 วัน'], 'gap'],
    [d(8), ['Social security payment', 'นำส่งเงินสมทบประกันสังคม'], ['In 8 days', 'อีก 8 วัน'], ''],
    [d(26), ['Food licence renewal', 'ต่อใบอนุญาตจำหน่ายอาหาร'], ['In 26 days', 'อีก 26 วัน'], ''],
  ]
  return (
    <div className="wv wv-dead" aria-hidden="true">
      <div className="wv-notif">
        <span className="wv-line">LINE</span>
        <div><b>SMEmate</b><p>{t('VAT return is due in 3 days. Tap to see what to file.', 'อีก 3 วันครบกำหนดยื่น VAT แตะเพื่อดูว่าต้องยื่นอะไร')}</p></div>
      </div>
      {rows.map(([dt, title, when, tone], i) => (
        <div className="wv-drow" key={i} style={{ '--i': i }}>
          <span className="wv-date"><small>{m(dt)}</small>{dt.getDate()}</span>
          <span className="grow"><b>{t(...title)}</b><small className={tone}>{t(...when)}</small></span>
        </div>
      ))}
    </div>
  )
}

function VisualChat({ on }) {
  const { t } = useStore()
  return (
    <div className="wv wv-chat" aria-hidden="true">
      <div className="wv-chathead"><span className="avatar" style={{ width: 34, height: 34, fontSize: 13 }}>P</span><div><b>{t('Khun Ploy', 'คุณพลอย')}</b><small>{t('Your lawyer · D&A', 'ทนายของคุณ · D&A')}</small></div></div>
      <div className={`wv-b them${on ? ' in' : ''}`} style={{ '--i': 0 }}>{t('Good news: your work permit was approved this morning.', 'ข่าวดีค่ะ ใบอนุญาตทำงานอนุมัติแล้วเมื่อเช้านี้')}</div>
      <div className={`wv-b them file${on ? ' in' : ''}`} style={{ '--i': 1 }}><FilePdfIcon size={20} /> WP-approval.pdf</div>
      <div className={`wv-b me${on ? ' in' : ''}`} style={{ '--i': 2 }}>{t('Thank you so much! 🙏', 'ขอบคุณมากค่ะ 🙏')}</div>
      <div className={`wv-b them typing${on ? ' in' : ''}`} style={{ '--i': 3 }}><i /><i /><i /></div>
    </div>
  )
}

const VISUALS = [VisualScore, VisualDeadlines, VisualChat]

export default function Welcome() {
  const { t, lang, setLang, theme, setTheme, go, loadDemo, reset } = useStore()
  const [slide, setSlide] = useState(0)
  const [touched, setTouched] = useState(false)
  const track = useRef(null)
  const logo = import.meta.env.BASE_URL + (theme === 'dark' ? 'logo-dark.svg' : 'logo-light.svg')

  // Gently cycle the slides until the person takes over.
  useEffect(() => {
    if (touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5000)
    return () => clearInterval(id)
  }, [touched])
  // Keep the swipe track (phone) in step with the active slide.
  useEffect(() => {
    const el = track.current
    if (!el || !el.offsetParent) return
    const x = slide * el.clientWidth
    if (Math.abs(el.scrollLeft - x) > 4) el.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [slide])
  const onScroll = () => {
    const el = track.current; if (!el) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i !== slide) setSlide(i)
  }
  const pick = (i) => { setTouched(true); setSlide(i) }

  const start = () => { reset(); go('setup') }
  const demo = () => { loadDemo(); go('today') }
  const Visual = VISUALS[slide]

  return (
    <div className="onb">
      <header className="onb-top">
        <img src={logo} alt="SMEmate" className="onb-logo" />
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div className="seg" role="group" aria-label={t('Language', 'ภาษา')}>
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button aria-pressed={lang === 'th'} onClick={() => setLang('th')}>ไทย</button>
          </div>
          <button className="iconbtn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t('Switch theme', 'เปลี่ยนธีม')}>
            {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
          </button>
        </div>
      </header>

      <main className="onb-main">
        <section className="onb-copy">
          <p className="onb-eyebrow"><ShieldCheckIcon size={16} weight="fill" />{t('Business Vitals by SMEmate', 'สัญญาณชีพธุรกิจ โดย SMEmate')}</p>
          <h1 className="display onb-h1">{t('A health check for your business, with lawyers on call.', 'ตรวจสุขภาพธุรกิจ พร้อมทนายคอยช่วย')}</h1>

          {/* Phone: swipeable slides */}
          <div className="onb-track" ref={track} onScroll={onScroll} onPointerDown={() => setTouched(true)} aria-roledescription="carousel" aria-label={t('What SMEmate does', 'SMEmate ทำอะไรได้บ้าง')}>
            {SLIDES.map((s, i) => {
              const V = VISUALS[i]
              return (
                <div className="onb-slide" key={i} role="group" aria-roledescription="slide" aria-label={t(`${i + 1} of 3: ${s.title[0]}`, `${i + 1} จาก 3: ${s.title[1]}`)}>
                  <div className="onb-stage"><V on={slide === i} /></div>
                  <h2 className="onb-title">{t(...s.title)}</h2>
                  <p className="muted onb-body">{t(...s.body)}</p>
                </div>
              )
            })}
          </div>

          {/* Laptop: the same three ideas as a list you can point at */}
          <ul className="onb-points">
            {SLIDES.map((s, i) => (
              <li key={i}>
                <button className="onb-point" aria-pressed={slide === i} onClick={() => pick(i)} onMouseEnter={() => pick(i)}>
                  <span className="onb-pico"><s.icon size={22} weight="duotone" /></span>
                  <span><b>{t(...s.title)}</b><span className="small muted">{t(...s.body)}</span></span>
                </button>
              </li>
            ))}
          </ul>

          <div className="onb-dots" role="group" aria-label={t('Slides', 'สไลด์')}>
            {SLIDES.map((s, i) => <button key={i} aria-pressed={slide === i} aria-label={t(`Show slide ${i + 1}`, `ดูสไลด์ที่ ${i + 1}`)} onClick={() => pick(i)}><i /></button>)}
          </div>

          <div className="onb-cta">
            <button className="btn accent block lg" onClick={start}>{t('Start my free check', 'เริ่มตรวจฟรี')}<ArrowRightIcon size={18} weight="bold" /></button>
            <button className="btn block" onClick={demo}>{t('Explore a sample business', 'ลองดูธุรกิจตัวอย่าง')}</button>
            <p className="faint onb-trust">{t('Free · No sign-up · About 10 minutes · Backed by Dej-Udom & Associates', 'ฟรี · ไม่ต้องสมัคร · ประมาณ 10 นาที · ดูแลโดย Dej-Udom & Associates')}</p>
          </div>
        </section>

        {/* Laptop: the app itself, in a phone */}
        <section className="onb-device" aria-hidden="true">
          <div className="onb-glow" />
          <div className="phone">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-status"><span>9:41</span><span>●●● ▮</span></div>
              <p className="phone-title">{t(...SLIDES[slide].title)}</p>
              <div className="phone-stage" key={slide}><Visual on /></div>
              <div className="phone-tabs">
                {[HeartbeatIcon, CalendarCheckIcon, ChatsCircleIcon].map((I, i) => <span key={i} className={slide === i ? 'on' : ''}><I size={20} weight={slide === i ? 'fill' : 'regular'} /></span>)}
              </div>
            </div>
          </div>
          <div className="float f1"><BellRingingIcon size={18} weight="fill" />{t('Licence renews in 26 days', 'ใบอนุญาตหมดอายุในอีก 26 วัน')}</div>
          <div className="float f2"><span className="avatar" style={{ width: 28, height: 28, fontSize: 12 }}>P</span>{t('Khun Ploy replied', 'คุณพลอยตอบกลับแล้ว')}</div>
        </section>
      </main>
    </div>
  )
}
