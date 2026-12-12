import { useMemo, useState } from 'react'
import { PlusIcon, CheckIcon, ChatTextIcon, ArrowCounterClockwiseIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { daysUntil, fmtDate } from '../format'
import { STATIONS } from '../data'
import { DateBox, Sheet, TopBar, MonthGrid } from '../components/ui'
import { dueText } from '../components/helpers'

const CUSTOM_KEY = 'smemate.v2.custom'
const readCustom = () => { try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || [] } catch { return [] } }

export default function Calendar() {
  const { t, lang, done, setDone, go, line, say, data, isDemo } = useStore()
  const [filter, setFilter] = useState('open')
  const [custom, setCustom] = useState(readCustom)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ title: '', date: '', station: 'business-setup' })
  const [err, setErr] = useState('')
  const [day, setDay] = useState(null)

  const all = useMemo(() => [...data.deadlines, ...custom].sort((a, b) => a.date.localeCompare(b.date)), [custom, data.deadlines])
  const shown = all.filter((d) => (filter === 'open' ? !done[d.id] : filter === 'done' ? done[d.id] : d.who === 'SMEmate')).filter((d) => !day || new Date(d.date).toDateString() === day)
  const groups = shown.reduce((m, d) => {
    const k = fmtDate(d.date, lang, { month: 'long', year: 'numeric' })
    ;(m[k] ||= []).push(d); return m
  }, {})
  const week = all.filter((d) => !done[d.id] && daysUntil(d.date) <= 7).length

  const toggle = (d) => {
    setDone((x) => ({ ...x, [d.id]: !x[d.id] }))
    if (!done[d.id]) say(t('Marked done', 'ทำเครื่องหมายว่าเสร็จแล้ว'))
  }
  const add = () => {
    if (!form.title.trim() || !form.date) { setErr(t('Add a name and a date.', 'กรอกชื่อและวันที่')); return }
    const item = { id: 'u' + Date.now(), station: form.station, date: new Date(form.date + 'T09:00').toISOString(), en: form.title, th: form.title, who: 'You' }
    const next = [...custom, item]
    setCustom(next)
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(next)) } catch { /* ignore */ }
    setAdding(false); setForm({ title: '', date: '', station: 'business-setup' }); setErr('')
    say(t('Date added', 'เพิ่มกำหนดการแล้ว'))
  }

  return (
    <>
      <TopBar title={t('Calendar', 'ปฏิทิน')} actions={<button className="btn sm" onClick={() => setAdding(true)}><PlusIcon size={16} weight="bold" />{t('Add', 'เพิ่ม')}</button>} />
      <div className="page wide">
        <div className="cal-split">
        <div>
        <h1 className="display h1">{week ? t(`${week} things due this week`, `${week} เรื่องที่ครบกำหนดสัปดาห์นี้`) : t('Nothing due this week', 'ไม่มีเรื่องครบกำหนดสัปดาห์นี้')}</h1>
        <p className="muted" style={{ margin: '8px 0 18px' }}>
          {t('Every filing, renewal and report across your 12 Business Vitals, in one place.', 'ทุกการยื่น การต่ออายุ และการรายงาน ในสัญญาณชีพธุรกิจทั้ง 12 รวมไว้ที่เดียว')}
          {line && <span className="tag ok" style={{ marginLeft: 8 }}><ChatTextIcon size={14} />{t('LINE reminders on', 'แจ้งเตือน LINE เปิดอยู่')}</span>}
        </p>

        <div className="seg" role="group" aria-label={t('Filter', 'ตัวกรอง')} style={{ marginBottom: 20 }}>
          <button aria-pressed={filter === 'open'} onClick={() => setFilter('open')}>{t('To do', 'ต้องทำ')}</button>
          <button aria-pressed={filter === 'smemate'} onClick={() => setFilter('smemate')}>{t('Handled by D&A', 'D&A ดูแล')}</button>
          <button aria-pressed={filter === 'done'} onClick={() => setFilter('done')}>{t('Done', 'เสร็จแล้ว')}</button>
        </div>

        {Object.keys(groups).length === 0 && (
          <div className="panel pad muted">{filter === 'done' ? t('Things you finish show up here.', 'สิ่งที่ทำเสร็จจะแสดงที่นี่') : t('You’re all caught up.', 'ไม่มีเรื่องค้าง')}</div>
        )}

        {Object.entries(groups).map(([month, items]) => (
          <section key={month} style={{ marginBottom: 26 }}>
            <h2 className="h3" style={{ marginBottom: 10 }}>{month}</h2>
            <div className="panel"><ul className="rows">
              {items.map((d) => {
                const st = STATIONS.find((s) => s.id === d.station)
                const isDone = !!done[d.id]
                return (
                  <li key={d.id} className="row" style={{ cursor: 'default', opacity: isDone ? 0.6 : 1 }}>
                    <DateBox iso={d.date} />
                    <div className="grow">
                      <p className="title" style={{ textDecoration: isDone ? 'line-through' : 'none' }}>{t(d.en, d.th)}</p>
                      <p className="sub">{dueText(d.date, t, lang)} · {t(st.label_en, st.label_th)} · {{ SMEmate: t('D&A handles this', 'D&A ดำเนินการ'), You: t('You', 'คุณ'), Accountant: t('Accountant', 'นักบัญชี'), HR: t('HR', 'ฝ่ายบุคคล') }[d.who] || d.who}</p>
                      {d.serviceId && d.who !== 'SMEmate' && !isDone && (
                        <button className="linkbtn" style={{ marginTop: 4 }} onClick={() => go(`book/${d.serviceId}`)}>{t('Have D&A do it', 'ให้ D&A ทำให้')}</button>
                      )}
                    </div>
                    <button className="iconbtn" onClick={() => toggle(d)} aria-label={isDone ? t(`Mark not done: ${d.en}`, `ทำเครื่องหมายว่ายังไม่เสร็จ: ${d.th}`) : t(`Mark done: ${d.en}`, `ทำเครื่องหมายเสร็จ: ${d.th}`)}
                      style={{ border: '1.5px solid var(--line-strong)', background: isDone ? 'var(--ok)' : 'transparent', color: isDone ? '#fff' : 'var(--ink-3)' }}>
                      {isDone ? <ArrowCounterClockwiseIcon size={18} /> : <CheckIcon size={18} weight="bold" />}
                    </button>
                  </li>
                )
              })}
            </ul></div>
          </section>
        ))}
        </div>
        <aside className="sticky desk-only">
          <div className="panel pad"><MonthGrid items={all.filter((d) => !done[d.id])} selected={day} onSelect={(k) => setDay(k)} /></div>
          {day && <button className="linkbtn" style={{ marginTop: 10 }} onClick={() => setDay(null)}>{t('Show every date', 'แสดงทุกวัน')}</button>}
        </aside>
        <aside className="cal-aside side-stack">
          <div className="panel pad">
            <h2 className="h3" style={{ marginBottom: 12 }}>{t('At a glance', 'ภาพรวม')}</h2>
            <div className="stat-grid">
              <div><b className="num">{all.filter((d) => !done[d.id] && daysUntil(d.date) <= 7).length}</b><span>{t('this week', 'สัปดาห์นี้')}</span></div>
              <div><b className="num">{all.filter((d) => !done[d.id] && daysUntil(d.date) <= 30).length}</b><span>{t('next 30 days', '30 วันข้างหน้า')}</span></div>
              <div><b className="num">{all.filter((d) => d.who === 'SMEmate' && !done[d.id]).length}</b><span>{t('D&A handles', 'D&A ดูแล')}</span></div>
              <div><b className="num">{all.filter((d) => done[d.id]).length}</b><span>{t('done', 'เสร็จแล้ว')}</span></div>
            </div>
          </div>
          <div className="panel pad">
            <h2 className="h3">{t('Let D&A carry the dates', 'ให้ D&A ดูแลกำหนดการแทน')}</h2>
            <p className="small muted" style={{ margin: '6px 0 14px' }}>{t('Hand over a filing and it moves to “Handled by D&A”. We file, you get the receipt.', 'ส่งงานยื่นให้เรา รายการจะย้ายไปที่ “D&A ดูแล” เรายื่นให้ คุณได้รับใบเสร็จ')}</p>
            <button className="btn block" onClick={() => go('services')}>{t('See filing services', 'ดูบริการยื่นเอกสาร')}</button>
          </div>
          {!line && (
            <div className="notice">
              <ChatTextIcon size={20} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600 }}>{t('Reminders on LINE', 'แจ้งเตือนทาง LINE')}</p>
                <p className="small muted">{t('Turn them on in Account.', 'เปิดได้ที่หน้าบัญชี')}</p>
                <button className="btn sm" style={{ marginTop: 10 }} onClick={() => go('account')}>{t('Set up', 'ตั้งค่า')}</button>
              </div>
            </div>
          )}
        </aside>
        </div>
        {isDemo && <p className="faint">{t('Sample dates for the prototype. Real deadlines will come from your filings and documents.', 'วันที่ตัวอย่างสำหรับต้นแบบ กำหนดการจริงจะมาจากเอกสารและการยื่นของคุณ')}</p>}
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} label={t('Add a date', 'เพิ่มกำหนดการ')}>
        <h2 className="h2" style={{ marginBottom: 16 }}>{t('Add a date', 'เพิ่มกำหนดการ')}</h2>
        <div className="field">
          <label className="label" htmlFor="dt">{t('What’s due', 'เรื่องที่ครบกำหนด')}</label>
          <input id="dt" className="input" placeholder={t('Renew shop signage permit', 'ต่ออายุป้ายร้าน')} value={form.title} onChange={(e) => { setForm({ ...form, title: e.target.value }); setErr('') }} />
        </div>
        <div className="field">
          <label className="label" htmlFor="dd">{t('Date', 'วันที่')}</label>
          <input id="dd" type="date" className="input" value={form.date} onChange={(e) => { setForm({ ...form, date: e.target.value }); setErr('') }} />
        </div>
        <div className="field">
          <label className="label" htmlFor="ds">{t('Business Vital', 'สัญญาณชีพ')}</label>
          <select id="ds" className="select" value={form.station} onChange={(e) => setForm({ ...form, station: e.target.value })}>
            {STATIONS.map((s) => <option key={s.id} value={s.id}>{s.sort_order}. {t(s.label_en, s.label_th)}</option>)}
          </select>
        </div>
        {err && <p className="small" style={{ color: 'var(--risk)', marginBottom: 12 }} role="alert">{err}</p>}
        <button className="btn primary block" onClick={add}>{t('Add to calendar', 'เพิ่มในปฏิทิน')}</button>
      </Sheet>
    </>
  )
}
