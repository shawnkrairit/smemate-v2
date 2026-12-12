import { createPortal } from 'react-dom'
import { SERVICES } from './data'
import { useEffect } from 'react'
import {
  HouseIcon, HeartbeatIcon, CalendarBlankIcon, BriefcaseIcon, UserCircleIcon, FolderIcon,
  ChatCircleDotsIcon, ScalesIcon, CheckIcon,
} from '@phosphor-icons/react'
import { useStore } from './store'
import { daysUntil } from './format'
import Welcome from './screens/Welcome'
import Setup from './screens/Setup'
import Today from './screens/Today'
import RouteScreen from './screens/Route'
import Calendar from './screens/Calendar'
import { Services, ServiceDetail, Book } from './screens/Services'
import { Cases, CaseDetail } from './screens/Cases'
import Vault from './screens/Vault'
import Ask from './screens/Ask'
import Account from './screens/Account'

const NAV = [
  { id: 'today', icon: HouseIcon, en: 'Today', th: 'วันนี้', tab: true },
  { id: 'route', icon: HeartbeatIcon, en: 'Business Vitals', th: 'สัญญาณชีพธุรกิจ', short: ['Vitals', 'สัญญาณชีพ'], tab: true },
  { id: 'calendar', icon: CalendarBlankIcon, en: 'Calendar', th: 'ปฏิทิน', tab: true },
  { id: 'services', icon: ScalesIcon, en: 'Services', th: 'บริการ', tab: true },
  { id: 'cases', icon: BriefcaseIcon, en: 'Cases', th: 'งานของฉัน' },
  { id: 'vault', icon: FolderIcon, en: 'Vault', th: 'คลังเอกสาร' },
  { id: 'ask', icon: ChatCircleDotsIcon, en: 'Ask SMEmate', th: 'ถาม SMEmate' },
  { id: 'account', icon: UserCircleIcon, en: 'Account', th: 'บัญชี', short: ['Account', 'บัญชี'], tab: true },
]

const SECTION_OF = { book: 'services', booked: 'services', setup: 'route' }

export default function App() {
  const { route, profile, go, t, toast, dismiss, health, done, data, isDemo, reset } = useStore()
  const name = route.name

  useEffect(() => {
    if (!name) go(profile ? 'today' : 'welcome')
  }, [name, profile, go])
  // Move focus to the new page's heading so screen readers announce the change.
  useEffect(() => {
    if (!name) return
    const id = setTimeout(() => {
      const h = document.querySelector('main [data-focus-first]') || document.querySelector('main h1')
      if (h && !document.querySelector('.sheet, .tour')) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }) }
    }, 60)
    return () => clearTimeout(id)
  }, [name, route.param])
  // If an action removes the button that had focus, don't drop keyboard users to <body>.
  useEffect(() => {
    const onClick = () => setTimeout(() => {
      if (document.activeElement === document.body && !document.querySelector('.sheet, .tour')) {
        (document.querySelector('main [data-focus-first]') || document.querySelector('main h1'))?.focus({ preventScroll: true })
      }
    }, 80)
    addEventListener('click', onClick, true)
    return () => removeEventListener('click', onClick, true)
  }, [])
  // Page titles name the actual thing on screen.
  useEffect(() => {
    const n = NAV.find((x) => x.id === (SECTION_OF[name] || name))
    const st = name === 'route' && route.param && health.stations.find((x) => x.id === route.param)
    const svc = (name === 'book' || name === 'services') && route.param && SERVICES.find((x) => x.id === route.param)
    const extra = st ? t(st.label_en, st.label_th) : svc ? `${name === 'book' ? t('Book: ', 'จอง: ') : ''}${t(svc.en, svc.th)}` : name === 'setup' ? t('Set up your business', 'ตั้งค่าธุรกิจ') : name === 'welcome' ? t('Welcome', 'ยินดีต้อนรับ') : null
    document.title = [extra, n && !['setup', 'welcome'].includes(name) ? t(n.en, n.th) : null, 'SMEmate'].filter(Boolean).join(' · ')
  }, [name, route.param, t, health.stations])

  if (!name) return null
  if (name === 'welcome') return <Welcome />
  if (name === 'setup') return <Setup />

  const section = SECTION_OF[name] || name
  const dueSoon = data.deadlines.filter((d) => !done[d.id] && daysUntil(d.date) <= 7).length

  let screen
  switch (name) {
    case 'today': screen = <Today />; break
    case 'route': screen = <RouteScreen />; break
    case 'calendar': screen = <Calendar />; break
    case 'services': screen = route.param ? <ServiceDetail id={route.param} /> : <Services />; break
    case 'book': screen = <Book id={route.param} />; break
    case 'cases': screen = route.param ? <CaseDetail id={route.param} /> : <Cases />; break
    case 'vault': screen = <Vault />; break
    case 'ask': screen = <Ask />; break
    case 'account': screen = <Account />; break
    default: screen = <Today />
  }

  const counts = { calendar: dueSoon || null, route: health.counts.risk || null }

  return (
    <div className="app">
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.querySelector('main [data-focus-first], main h1')?.focus() }}>{t('Skip to content', 'ข้ามไปที่เนื้อหา')}</a>
      <nav className="rail" aria-label={t('Main', 'เมนูหลัก')}>
        <div className="brandmark"><img src={import.meta.env.BASE_URL + "logo-dark.svg"} alt="SMEmate" style={{ width: 48, height: 48 }} /></div>
        {NAV.map((n, i) => (
          <div key={n.id}>
            {i === 4 && <div className="rail-sep" />}
            <button className="rail-link" aria-current={section === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
              <n.icon size={20} weight={section === n.id ? 'fill' : 'regular'} />
              {t(n.en, n.th)}
              {counts[n.id] && <span className="count" aria-hidden="true">{counts[n.id]}</span>}
              {counts[n.id] && <span className="sr">{n.id === 'calendar' ? t(`, ${counts[n.id]} due this week`, ` ครบกำหนด ${counts[n.id]} เรื่องสัปดาห์นี้`) : t(`, ${counts[n.id]} at risk`, ` เสี่ยง ${counts[n.id]} ด้าน`)}</span>}
            </button>
          </div>
        ))}
        <div className="rail-foot">
          <strong>{(isDemo ? t(profile.company, profile.company_th || profile.company) : profile?.company) || t('Your business', 'ธุรกิจของคุณ')}</strong>
          {t('Backed by Dej-Udom & Associates', 'ดูแลโดย Dej-Udom & Associates')}
        </div>
      </nav>

      <main className="main" id="content" key={route.name + (route.param || '')}>
        {isDemo && (
          <div className="demo-bar" role="note">
            <span>{t('You’re looking at a sample business.', 'คุณกำลังดูธุรกิจตัวอย่าง')}</span>
            <button className="btn sm" onClick={() => { reset(); go('setup') }}>{t('Start my own check', 'เริ่มตรวจธุรกิจของฉัน')}</button>
          </div>
        )}
        <div className="enter">{screen}</div>
      </main>

      <nav className="tabbar" aria-label={t('Main', 'เมนูหลัก')}>
        {NAV.filter((n) => n.tab).map((n) => (
          <button key={n.id} className="tab" aria-current={section === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
            <n.icon size={23} weight={section === n.id ? 'fill' : 'regular'} />
            {t(...(n.short || [n.en, n.th]))}
          </button>
        ))}
      </nav>

      {createPortal(
        <>
          {/* One persistent live region, outside #root so it still speaks while a sheet is open. */}
          <div className="sr" role="status" aria-live="polite">{toast?.msg || ''}</div>
          {toast && (
            <div className="toast" key={toast.id} data-leaving={!!toast.leaving} aria-hidden={!toast.action}>
              <CheckIcon size={16} weight="bold" />{toast.msg}
              {toast.action && <button className="toast-action" onClick={() => { toast.action.fn(); dismiss() }}>{toast.action.label}</button>}
            </div>
          )}
        </>,
        document.body,
      )}
    </div>
  )
}
