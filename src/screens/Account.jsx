import { flushSync } from 'react-dom'
import { BuildingsIcon, UsersIcon, ChatTextIcon, ArrowClockwiseIcon, SignOutIcon, FolderIcon, BriefcaseIcon, ChatCircleDotsIcon, ShieldCheckIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { ENTITY_TYPES, INDUSTRIES, HEADCOUNTS } from '../data'
import { Row, TopBar } from '../components/ui'

export default function Account() {
  const { t, lang, setLang, theme, setTheme: rawSetTheme, profile, line, setLine, go, reset, say } = useStore()
  // One calm crossfade instead of surfaces changing at different speeds.
  const setTheme = (v) => (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches
    ? document.startViewTransition(() => flushSync(() => rawSetTheme(v)))
    : rawSetTheme(v))
  const label = (list, v) => { const x = list.find((r) => (r.id ?? r[0]) === v); return x ? t(x.label_en ?? x[1], x.label_th ?? x[2]) : '—' }

  return (
    <>
      <TopBar title={t('Account', 'บัญชี')} />
      <div className="page wide">
        <h1 className="display h1">{profile?.company || t('Your business', 'ธุรกิจของคุณ')}</h1>
        <p className="muted" style={{ margin: '8px 0 22px' }}>
          {[label(ENTITY_TYPES, profile?.entity_type), label(INDUSTRIES, profile?.industry), label(HEADCOUNTS, profile?.headcount)].join(' · ')}
        </p>

        <div className="acct-grid">
        <div>
        <div className="panel"><ul className="rows">
          <li className="mobile-only-row"><Row icon={<BriefcaseIcon size={22} />} title={t('Cases', 'งานของฉัน')} onClick={() => go('cases')} /></li>
          <li className="mobile-only-row"><Row icon={<FolderIcon size={22} />} title={t('Vault', 'คลังเอกสาร')} sub={t('Licences, contracts and certificates', 'ใบอนุญาต สัญญา และหนังสือรับรอง')} onClick={() => go('vault')} /></li>
          <li className="mobile-only-row"><Row icon={<ChatCircleDotsIcon size={22} />} title={t('Ask SMEmate', 'ถาม SMEmate')} onClick={() => go('ask')} /></li>
          <li><Row icon={<BuildingsIcon size={22} />} title={t('Business details', 'ข้อมูลธุรกิจ')} sub={profile?.regNo || t('Add your registration number', 'เพิ่มเลขทะเบียนนิติบุคคล')} onClick={() => go('setup')} /></li>
          <li><Row icon={<UsersIcon size={22} />} title={t('Team', 'ทีม')} sub={t('Invite your accountant or HR to handle their areas', 'เชิญนักบัญชีหรือฝ่ายบุคคลมาดูแลด้านของตน')} onClick={() => say(t('Invite link copied', 'คัดลอกลิงก์เชิญแล้ว'))} /></li>
          <li><Row icon={<ArrowClockwiseIcon size={22} />} title={t('Retake your vitals', 'ตรวจสัญญาณชีพใหม่')} sub={t('Worth doing every quarter or after a big change', 'ควรทำทุกไตรมาสหรือเมื่อมีการเปลี่ยนแปลงใหญ่')} onClick={() => go('route/business-setup?check=1')} /></li>
        </ul></div>
        </div>
        <div>
        <section className="section acct-first">
          <h2 className="h3" style={{ marginBottom: 10 }}>{t('Preferences', 'การตั้งค่า')}</h2>
          <div className="panel"><ul className="rows">
            <li className="row" style={{ cursor: 'default' }}>
              <span className="grow title">{t('Language', 'ภาษา')}</span>
              <div className="seg" role="group" aria-label={t('Language', 'ภาษา')}><button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button><button aria-pressed={lang === 'th'} onClick={() => setLang('th')}>ไทย</button></div>
            </li>
            <li className="row" style={{ cursor: 'default' }}>
              <span className="grow title">{t('Appearance', 'ธีม')}</span>
              <div className="seg" role="group" aria-label={t('Appearance', 'ธีม')}><button aria-pressed={theme === 'light'} onClick={() => setTheme('light')}>{t('Light', 'สว่าง')}</button><button aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>{t('Dark', 'มืด')}</button></div>
            </li>
            <li className="row" style={{ cursor: 'default' }}>
              <ChatTextIcon size={22} />
              <span className="grow"><span className="title" style={{ display: 'block' }}>{t('LINE reminders', 'แจ้งเตือนทาง LINE')}</span><span className="sub" style={{ display: 'block' }}>{t('Weekly summary and 7-day deadline nudges', 'สรุปรายสัปดาห์และเตือนก่อนครบกำหนด 7 วัน')}</span></span>
              <button role="switch" aria-checked={line} onClick={() => setLine(!line)} aria-label={t('LINE reminders', 'แจ้งเตือนทาง LINE')}
                style={{ width: 50, height: 30, borderRadius: 99, border: 0, cursor: 'pointer', position: 'relative', background: line ? 'var(--ok)' : 'var(--line-strong)', transition: 'background-color 200ms ease' }}>
                <span style={{ position: 'absolute', top: 3, left: 3, width: 24, height: 24, borderRadius: 99, background: '#fff', transform: `translateX(${line ? 20 : 0}px)`, transition: 'transform 220ms var(--ease-out)', boxShadow: '0 1px 3px rgba(0,0,0,.25)' }} />
              </button>
            </li>
          </ul></div>
        </section>

        <section className="section">
          <div className="panel"><ul className="rows">
            <li><Row icon={<ShieldCheckIcon size={22} />} title={t('Privacy and your data', 'ความเป็นส่วนตัวและข้อมูลของคุณ')} sub={t('What we keep, why, and how to delete it', 'เราเก็บอะไร เพราะอะไร และลบอย่างไร')} onClick={() => say(t('Opening privacy notice', 'กำลังเปิดประกาศความเป็นส่วนตัว'))} /></li>
            <li><Row icon={<SignOutIcon size={22} />} title={t('Start over', 'เริ่มใหม่')} sub={t('Clears this device’s answers', 'ล้างคำตอบในเครื่องนี้')} onClick={() => { if (confirm(t('Clear all your answers on this device and start over?', 'ล้างคำตอบทั้งหมดในเครื่องนี้และเริ่มใหม่?'))) { reset(); go('welcome') } }} /></li>
          </ul></div>
        </section>
        </div>
        </div>
      </div>
    </>
  )
}
