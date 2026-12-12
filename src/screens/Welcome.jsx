import { useState } from 'react'
import { ArrowRightIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { PAIN_CHIPS, STATIONS, VITALS, PHOTO, PHOTOS } from '../data'
import { LineList, Photo } from '../components/ui'

export default function Welcome() {
  const { t, lang, setLang, theme, setTheme, go, loadDemo, reset } = useStore()
  const [picked, setPicked] = useState([])
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const chips = PAIN_CHIPS.filter((c) => c.id !== 'all')

  const start = () => {
    const focus = [...new Set(chips.filter((c) => picked.includes(c.id)).flatMap((c) => c.routes_to))]
    reset()
    go(`setup${focus.length ? `?focus=${focus.join(',')}` : ''}`)
  }
  const demo = () => { loadDemo(); go('today') }

  const preview = STATIONS.map((s, i) => ({ ...s, status: ['ok', 'ok', 'ok', 'risk', 'gap', 'ok', 'ok', 'gap', 'idle', 'risk', 'ok', 'idle'][i] }))

  return (
    <div className="welcome">
      <aside className="welcome-side">
        <Photo src={PHOTO(PHOTOS.welcome, 1200, 1600)} alt={t('A cook at work in a small Thai restaurant kitchen', 'แม่ครัวกำลังทำอาหารในร้านอาหารเล็ก ๆ')} />
        <div className="side-content">
          <div className="brandmark"><img src={import.meta.env.BASE_URL + "logo-dark.svg"} alt="SMEmate" style={{ width: 52, height: 52 }} /></div>
          <div>
            <p className="display" style={{ fontSize: 30, color: '#fff', marginBottom: 16, maxWidth: '16ch' }}>{t(...VITALS.name)}</p>
            <div style={{ maxWidth: 360 }} aria-hidden="true"><LineList stations={preview} compact /></div>
            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, maxWidth: 380, marginTop: 18 }}>
              {t('Built on 50 years of Thai SME work at Dej-Udom & Associates.', 'สรุปจากประสบการณ์ 50 ปีของ Dej-Udom & Associates กับ SME ไทย')}
            </p>
          </div>
        </div>
      </aside>

      <main className="welcome-main">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div className="brandmark mobile-brand"><img src={theme === 'dark' ? import.meta.env.BASE_URL + 'logo-dark.svg' : import.meta.env.BASE_URL + 'logo-light.svg'} alt="SMEmate" style={{ width: 44, height: 44 }} /></div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <div className="seg" role="group" aria-label="Language">
              <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
              <button aria-pressed={lang === 'th'} onClick={() => setLang('th')}>ไทย</button>
            </div>
            <button className="iconbtn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t('Switch theme', 'เปลี่ยนธีม')}>
              {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
            </button>
          </div>
        </div>

        <Photo className="welcome-mobile-photo" src={PHOTO(PHOTOS.welcome, 900, 520)} alt="" />
        <div>
          <h1 className="display h1" style={{ maxWidth: '14ch' }}>{t('What’s on your mind today?', 'วันนี้คุณกังวลเรื่องอะไร?')}</h1>
          <p className="muted" style={{ marginTop: 12, maxWidth: '46ch' }}>
            {t('Pick anything that sounds like you. We’ll check those first, then take all 12 Business Vitals: a full health check for your business.',
              'เลือกเรื่องที่ตรงกับคุณ เราจะตรวจเรื่องนั้นก่อน แล้วตรวจสัญญาณชีพธุรกิจครบทั้ง 12 สัญญาณชีพ')}
          </p>
        </div>

        <div className="chips" role="group" aria-label={t('Concerns', 'เรื่องที่กังวล')}>
          {chips.map((c) => (
            <button key={c.id} className="chip" aria-pressed={picked.includes(c.id)} onClick={() => toggle(c.id)}>
              {t(c.label_en, c.label_th)}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
          <button className="btn accent block" onClick={start}>
            {picked.length ? t('Check these first', 'ตรวจเรื่องเหล่านี้ก่อน') : t('Start my free vitals check', 'เริ่มตรวจสัญญาณชีพฟรี')}
            <ArrowRightIcon size={18} weight="bold" />
          </button>
          <button className="btn block" onClick={demo}>{t('Explore with a sample business', 'ลองใช้กับธุรกิจตัวอย่าง')}</button>
          <p className="faint" style={{ textAlign: 'center', marginTop: 4 }}>
            {t('No sign-up needed. About 10 minutes. Your answers stay on this device until you create an account.',
              'ไม่ต้องสมัครสมาชิก ใช้เวลาประมาณ 10 นาที คำตอบจะเก็บไว้ในเครื่องนี้จนกว่าคุณจะสร้างบัญชี')}
          </p>
        </div>
      </main>
    </div>
  )
}
