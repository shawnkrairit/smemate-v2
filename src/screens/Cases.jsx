import { BriefcaseIcon, UploadSimpleIcon, ChatTextIcon, CheckIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { fmtDate } from '../format'
import { useState } from 'react'
import { SERVICES, PHOTO, PHOTOS } from '../data'
import { TopBar, Photo, Sheet } from '../components/ui'
import { ScalesIcon, ArrowRightIcon } from '@phosphor-icons/react'

export function Cases() {
  const { t, lang, go, data } = useStore()
  const CASES = data.cases
  return (
    <>
      <TopBar title={t('Cases', 'งานของฉัน')} />
      <div className="page wide">
        <h1 className="display h1">{t('Work in progress', 'งานที่กำลังดำเนินการ')}</h1>
        <p className="muted" style={{ margin: '8px 0 22px' }}>{t('Every step your lawyer takes shows up here.', 'ทุกขั้นตอนที่ทนายดำเนินการจะแสดงที่นี่')}</p>
        <div className="split-side">
          <div className="case-list">
            {CASES.length === 0 && (
              <div className="panel pad">
                <p style={{ fontWeight: 600 }}>{t('No work in progress yet', 'ยังไม่มีงานที่กำลังดำเนินการ')}</p>
                <p className="small muted" style={{ margin: '4px 0 14px' }}>{t('When you hand something to D&A, every step shows up here: who has it, what happens next, and anything we need from you.', 'เมื่อคุณส่งงานให้ D&A ทุกขั้นตอนจะแสดงที่นี่ ใครดูแล ขั้นต่อไปคืออะไร และเอกสารที่เราต้องการจากคุณ')}</p>
                <button className="btn primary" onClick={() => go('services')}>{t('Browse services', 'ดูบริการ')}</button>
              </div>
            )}
            {CASES.map((c) => {
              const s = SERVICES.find((x) => x.id === c.serviceId)
              return (
                <button key={c.id} className="panel case-card" onClick={() => go(`cases/${c.id}`)}>
                  <span className="case-head">
                    <BriefcaseIcon size={22} />
                    <span className="grow">
                      <span className="title">{t(s.en, s.th)}</span>
                      <span className="sub">{c.ref} · {c.mine && !c.stage ? t('Waiting for a lawyer', 'รอทนายรับเรื่อง') : t(...c.lawyer)} · {t('updated', 'อัปเดต')} {fmtDate(c.updated, lang)}</span>
                    </span>
                    {c.todo && <span className="tag brand">{t('Needs you', 'รอคุณ')}</span>}
                  </span>
                  <span className="track-steps" style={{ '--n': c.steps.length }}>
                    {c.steps.map((st, i) => (
                      <span key={st[0]} className={i < c.stage ? 'done' : i === c.stage ? 'now' : ''}>
                        <i />
                        <span className="small">{t(...st)}</span>
                      </span>
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
          <aside className="side-stack">
            {CASES.filter((c) => c.todo).map((c) => (
              <div key={c.id} className="notice">
                <UploadSimpleIcon size={20} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600 }}>{t(c.todo.en, c.todo.th)}</p>
                  <p className="small muted">{c.ref} · {t('Your lawyer needs this to keep the case moving.', 'ทนายต้องใช้เอกสารนี้เพื่อดำเนินการต่อ')}</p>
                  <button className="btn sm primary" style={{ marginTop: 10 }} onClick={() => go(`cases/${c.id}`)}><UploadSimpleIcon size={16} />{t('Upload file', 'อัปโหลดไฟล์')}</button>
                </div>
              </div>
            ))}
            <LawyerCard booked={data.cases.some((c) => c.slot)} />
            <button className="btn block" onClick={() => go('services')}><ScalesIcon size={18} />{t('Start a new matter', 'เริ่มงานใหม่')}<ArrowRightIcon size={16} /></button>
          </aside>
        </div>
      </div>
    </>
  )
}

export function CaseDetail({ id }) {
  const { t, lang, go, say, data, updateCase } = useStore()
  const [msgOpen, setMsgOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const c = data.cases.find((x) => x.id === id)
  if (!c) return <div className="page narrow"><p className="muted" style={{ marginTop: 40 }}>{t('This case isn’t available.', 'ไม่พบงานนี้')}</p><button className="btn" style={{ marginTop: 14 }} onClick={() => go('cases')}>{t('Back to cases', 'กลับไปที่งานของฉัน')}</button></div>
  const s = SERVICES.find((x) => x.id === c.serviceId)
  const assigned = !c.mine || c.stage > 0
  const who = assigned ? c.lawyer : ['the D&A legal team', 'ทีมทนาย D&A']
  return (
    <>
      <TopBar title={`${t(s.en, s.th)} · ${c.ref}`} backTo="cases" />
      <div className="page wide">
        <div className="split-side">
        <div>
        <h1 className="display h1">{t(s.en, s.th)}</h1>
        <p className="muted" style={{ margin: '8px 0 14px' }}>{c.ref} · {assigned ? t(`Handled by ${c.lawyer[0]}`, `ดูแลโดย ${c.lawyer[1]}`) : t('A lawyer will be assigned within 2 business hours.', 'จะมีทนายรับผิดชอบภายใน 2 ชั่วโมงทำการ')}</p>
        {c.slot && (
          <div className="notice" style={{ marginBottom: 22 }}>
            <VideoCameraIcon size={20} />
            <div><p style={{ fontWeight: 600 }}>{t('Your call', 'นัดคุยของคุณ')}: {fmtDate(c.slot.iso, lang, { weekday: 'long', day: 'numeric', month: 'long' })} · {c.slot.time}</p>
              <p className="small muted">{t('Waiting for the lawyer to confirm. It’s in your calendar.', 'รอทนายยืนยันเวลา บันทึกไว้ในปฏิทินแล้ว')}</p></div>
          </div>
        )}

        {c.todo && (
          <div className="notice" style={{ marginBottom: 24 }}>
            <UploadSimpleIcon size={20} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600 }}>{t(c.todo.en, c.todo.th)}</p>
              <p className="small muted">{t('Your lawyer needs this to keep the case moving.', 'ทนายต้องใช้เอกสารนี้เพื่อดำเนินการต่อ')}</p>
              <button className="btn sm primary" style={{ marginTop: 10 }} onClick={() => say(t('Upload sent to your lawyer', 'ส่งไฟล์ให้ทนายแล้ว'))}><UploadSimpleIcon size={16} />{t('Upload file', 'อัปโหลดไฟล์')}</button>
            </div>
          </div>
        )}

        <ol className="steps">
          {c.steps.map((st, i) => (
            <li key={st[0]} className={i < c.stage ? 'done' : i === c.stage ? 'now' : ''} aria-current={i === c.stage ? 'step' : undefined}>
              <span className="n small num" aria-hidden="true">{i < c.stage ? <CheckIcon size={14} weight="bold" /> : i + 1}</span>
              <div>
                <p style={{ fontWeight: 600 }}>{t(...st)}</p>
                {i === c.stage && <p className="small muted">{t('In progress now', 'กำลังดำเนินการ')}</p>}
              </div>
            </li>
          ))}
        </ol>
        <button className="btn" onClick={() => setMsgOpen(true)}><ChatTextIcon size={18} />{t('Message your lawyer', 'ส่งข้อความถึงทนาย')}</button>
        </div>
        <aside className="side-stack">
          <LawyerCard name={assigned ? t(...c.lawyer) : null} booked={!!c.slot} />
          {(c.thread || []).length > 0 && (
            <div className="panel pad">
              <h2 className="h3" style={{ marginBottom: 10 }}>{t('Messages', 'ข้อความ')}</h2>
              <div className="chat" role="log">
                {c.thread.map((m, i) => <div key={i} className="bubble me">{m.text}<p className="small" style={{ opacity: 0.7, marginTop: 4 }}>{fmtDate(m.at, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p></div>)}
              </div>
              <p className="faint" style={{ marginTop: 8 }}>{t('Your lawyer replies within 2 business hours.', 'ทนายจะตอบกลับภายใน 2 ชั่วโมงทำการ')}</p>
            </div>
          )}
        </aside>
        </div>
      </div>
      <Sheet open={msgOpen} onClose={() => setMsgOpen(false)} label={t('Message your lawyer', 'ส่งข้อความถึงทนาย')}>
        <h2 className="h2" style={{ marginBottom: 6 }}>{t(`Message ${who[0]}`, `ส่งข้อความถึง${who[1]}`)}</h2>
        <p className="small muted" style={{ marginBottom: 14 }}>{c.ref} · {t('Replies within 2 business hours.', 'ตอบกลับภายใน 2 ชั่วโมงทำการ')}</p>
        <div className="field">
          <label className="label" htmlFor="lm">{t('Your message', 'ข้อความของคุณ')}</label>
          <textarea id="lm" className="textarea" value={msg} onChange={(e) => setMsg(e.target.value)} />
        </div>
        <button className="btn primary block" disabled={!msg.trim()} onClick={() => { if (c.mine) updateCase(c.id, (x) => ({ ...x, thread: [...(x.thread || []), { text: msg.trim(), at: new Date().toISOString() }] })); setMsgOpen(false); setMsg(''); say(t('Message sent', 'ส่งข้อความแล้ว')) }}>{t('Send message', 'ส่งข้อความ')}</button>
      </Sheet>
    </>
  )
}

function LawyerCard({ name, booked }) {
  const { t, go } = useStore()
  return (
    <div className="panel lawyer-card">
      <Photo src={PHOTO(PHOTOS.lawyer, 800, 500)} alt={t('A D&A lawyer reviewing documents with a client', 'ทนาย D&A กำลังตรวจเอกสารกับลูกค้า')} className="lawyer-photo" />
      <div className="pad">
        <h2 className="h3">{name ? t(`Your lawyer: ${name}`, `ทนายของคุณ: ${name}`) : t('Your D&A team', 'ทีม D&A ของคุณ')}</h2>
        <p className="small muted" style={{ margin: '4px 0 14px' }}>{t('Replies within 2 business hours, in Thai or English.', 'ตอบกลับภายใน 2 ชั่วโมงทำการ ทั้งภาษาไทยและอังกฤษ')}</p>
        {!booked && <button className="btn accent block" onClick={() => go('book/consult')}>{t('Book a call', 'จองเวลาคุย')}</button>}
      </div>
    </div>
  )
}
