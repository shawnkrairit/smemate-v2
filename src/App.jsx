import { createPortal } from 'react-dom'
import { SERVICES } from './data'
import { useEffect, useState } from 'react'
import {
  HouseIcon, HeartbeatIcon, CalendarBlankIcon, BriefcaseIcon, UserCircleIcon, FolderIcon,
  SparkleIcon, ScalesIcon, CheckIcon, ChatsCircleIcon, DotsThreeCircleIcon, CaretRightIcon,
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
import Messages from './screens/Messages'
import { Sheet } from './components/ui'

// Grouped the way an owner thinks: my business, then my lawyers, then my stuff.
const NAV = [
  { id: 'today', icon: HouseIcon, en: 'Today', th: 'วันนี้', tab: true, group: 0 },
  { id: 'route', icon: HeartbeatIcon, en: 'Business Vitals', th: 'สัญญาณชีพธุรกิจ', short: ['Vitals', 'สัญญาณชีพ'], tab: true, group: 0 },
  { id: 'calendar', icon: CalendarBlankIcon, en: 'Calendar', th: 'ปฏิทิน', tab: true, group: 0 },
  { id: 'messages', icon: ChatsCircleIcon, en: 'Messages', th: 'ข้อความ', tab: true, group: 1, desc: ['Chat with your lawyer and advisors', 'แชตกับทนายและทีมที่ปรึกษา'] },
  { id: 'cases', icon: BriefcaseIcon, en: 'Cases', th: 'งานของฉัน', group: 1, desc: ['Track work D&A is doing for you', 'ติดตามงานที่ D&A ทำให้คุณ'] },
  { id: 'services', icon: ScalesIcon, en: 'Legal services', th: 'บริการกฎหมาย', group: 1, desc: ['Fixed-price help and free calls', 'บริการราคาชัดเจน และนัดคุยฟรี'] },
  { id: 'vault', icon: FolderIcon, en: 'Document vault', th: 'คลังเอกสาร', group: 2, desc: ['Licences, contracts and expiry dates', 'ใบอนุญาต สัญญา และวันหมดอายุ'] },
  { id: 'ask', icon: SparkleIcon, en: 'Ask SMEmate', th: 'ถาม SMEmate', group: 2, desc: ['Quick answers, any time', 'ถามตอบเร็ว ได้ตลอดเวลา'] },
  { id: 'account', icon: UserCircleIcon, en: 'Account', th: 'บัญชี', group: 2, desc: ['Business details, language, theme', 'ข้อมูลธุรกิจ ภาษา ธีม'] },
]
const GROUPS = [null, ['Your lawyers', 'ทนายของคุณ'], ['Your stuff', 'ของคุณ']]

const SECTION_OF = { book: 'services', booked: 'services', setup: 'route' }

export default function App() {
  const { route, profile, go, t, toast, dismiss, health, done, data, isDemo, exitDemo, hasParked, unreadTotal } = useStore()
  const [more, setMore] = useState(false)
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
    const cv = name === 'messages' && route.param && route.param
    const extra = cv ? t('Conversation', 'บทสนทนา') : st ? t(st.label_en, st.label_th) : svc ? `${name === 'book' ? t('Book: ', 'จอง: ') : ''}${t(svc.en, svc.th)}` : name === 'setup' ? t('Set up your business', 'ตั้งค่าธุรกิจ') : name === 'welcome' ? t('Welcome', 'ยินดีต้อนรับ') : null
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
    case 'messages': screen = <Messages id={route.param} />; break
    default: screen = <Today />
  }

  const counts = { calendar: dueSoon || null, route: health.counts.risk || null, messages: unreadTotal || null }
  const srCount = (id, n) => (id === 'calendar' ? t(`, ${n} due this week`, ` ครบกำหนด ${n} เรื่องสัปดาห์นี้`) : id === 'messages' ? t(`, ${n} unread`, ` ยังไม่อ่าน ${n}`) : t(`, ${n} at risk`, ` เสี่ยง ${n} ด้าน`))
  const inMore = !NAV.find((n) => n.id === section)?.tab
  const inThread = name === 'messages' && !!route.param

  return (
    <div className="app" data-thread={inThread || undefined}>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.querySelector('main [data-focus-first], main h1')?.focus() }}>{t('Skip to content', 'ข้ามไปที่เนื้อหา')}</a>
      <nav className="rail" aria-label={t('Main', 'เมนูหลัก')}>
        <div className="brandmark"><img src={import.meta.env.BASE_URL + "logo-dark.svg"} alt="SMEmate" style={{ width: 48, height: 48 }} /></div>
        {NAV.map((n, i) => (
          <div key={n.id}>
            {i > 0 && n.group !== NAV[i - 1].group && <p className="rail-group">{t(...GROUPS[n.group])}</p>}
            <button className="rail-link" aria-current={section === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
              {section === n.id && <span className="rail-pill" aria-hidden="true" />}
              <n.icon size={20} weight={section === n.id ? 'fill' : 'regular'} />
              {t(n.en, n.th)}
              {counts[n.id] && <span className="count" aria-hidden="true">{counts[n.id]}</span>}
              {counts[n.id] && <span className="sr">{srCount(n.id, counts[n.id])}</span>}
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
            <span>{t('You’re looking at a sample business. Your own data is safe.', 'คุณกำลังดูธุรกิจตัวอย่าง ข้อมูลของคุณยังอยู่ครบ')}</span>
            <button className="btn sm" onClick={() => { if (exitDemo()) go('today'); else go('setup') }}>{hasParked ? t('Back to my business', 'กลับไปธุรกิจของฉัน') : t('Start my own check', 'เริ่มตรวจธุรกิจของฉัน')}</button>
          </div>
        )}
        <div className="enter">{screen}</div>
      </main>

      <nav className="tabbar" aria-label={t('Main', 'เมนูหลัก')}>
        {NAV.filter((n) => n.tab).map((n) => (
          <button key={n.id} className="tab" aria-current={section === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
            {section === n.id && <span className="tab-pill" aria-hidden="true" />}
            <span className="tab-ico"><n.icon size={23} weight={section === n.id ? 'fill' : 'regular'} />{counts[n.id] && n.id === 'messages' && <span className="tab-badge num" aria-hidden="true">{counts[n.id]}</span>}</span>
            {t(...(n.short || [n.en, n.th]))}
            {counts[n.id] && n.id === 'messages' && <span className="sr">{srCount(n.id, counts[n.id])}</span>}
          </button>
        ))}
        <button className="tab" aria-current={inMore ? 'page' : undefined} aria-haspopup="dialog" onClick={() => setMore(true)}>
          {inMore && <span className="tab-pill" aria-hidden="true" />}
          <span className="tab-ico"><DotsThreeCircleIcon size={23} weight={inMore ? 'fill' : 'regular'} /></span>
          {t('More', 'เพิ่มเติม')}
        </button>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} label={t('More', 'เพิ่มเติม')}>
        <h2 className="h2" style={{ marginBottom: 12 }}>{t('More', 'เพิ่มเติม')}</h2>
        <ul className="more-list">
          {NAV.filter((n) => !n.tab).map((n) => (
            <li key={n.id}>
              <button className="more-item" aria-current={section === n.id ? 'page' : undefined} onClick={() => { setMore(false); go(n.id) }}>
                <span className="more-ico"><n.icon size={22} weight="duotone" /></span>
                <span className="grow"><span className="title">{t(n.en, n.th)}</span><span className="sub">{t(...n.desc)}</span></span>
                <CaretRightIcon size={16} />
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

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
