import { BriefcaseIcon, UploadSimpleIcon, ChatTextIcon, CheckIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { fmtDate } from '../format'
import { SERVICES, PHOTO, PHOTOS } from '../data'
import { TopBar, Photo } from '../components/ui'
import { ScalesIcon, ArrowRightIcon } from '@phosphor-icons/react'

export function Cases() {
  const { t, lang, go, data } = useStore()
  const CASES = data.cases
  return (
    <>
      <TopBar title={t('Cases', 'งานของฉัน')} />
      <div className="page wide">
        <h1 className="display h1">{t('Cases', 'งานของฉัน')}</h1>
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
  const { t, lang, go, data, conversations } = useStore()
  const convo = conversations.find((x) => x.id === id)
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
              <button className="btn sm primary" style={{ marginTop: 10 }} onClick={() => go(`messages/${c.id}`)}><UploadSimpleIcon size={16} />{t('Send it in the chat', 'ส่งในแชต')}</button>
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
        <button className="btn primary" onClick={() => go(`messages/${c.id}`)}><ChatTextIcon size={18} />{t(`Chat with ${who[0]}`, `แชตกับ${who[1]}`)}{convo?.unread > 0 && <span className="badge-dot num">{convo.unread}</span>}</button>
        </div>
        <aside className="side-stack">
          <LawyerCard name={assigned ? t(...c.lawyer) : null} booked={!!c.slot} chatId={c.id} />
          {convo?.last && (
            <button className="panel pad chat-peek" onClick={() => go(`messages/${c.id}`)}>
              <span className="eyebrow">{t('Latest message', 'ข้อความล่าสุด')}{convo.unread > 0 && <span className="badge-dot num" style={{ marginLeft: 8 }}>{convo.unread}</span>}</span>
              <span className="chat-peek-text">{convo.last.from === 'me' ? t('You: ', 'คุณ: ') : ''}{t(...convo.last.text) || convo.last.file?.name}</span>
              <span className="linkbtn">{t('Open chat', 'เปิดแชต')} →</span>
            </button>
          )}
        </aside>
        </div>
      </div>
    </>
  )
}

function LawyerCard({ name, booked, chatId }) {
  const { t, go } = useStore()
  return (
    <div className="panel lawyer-card">
      <Photo src={PHOTO(PHOTOS.lawyer, 800, 500)} alt={t('A D&A lawyer reviewing documents with a client', 'ทนาย D&A กำลังตรวจเอกสารกับลูกค้า')} className="lawyer-photo" />
      <div className="pad">
        <h2 className="h3">{name ? t(`Your lawyer: ${name}`, `ทนายของคุณ: ${name}`) : t('Your D&A team', 'ทีม D&A ของคุณ')}</h2>
        <p className="small muted" style={{ margin: '4px 0 14px' }}>{t('Replies within 2 business hours, in Thai or English.', 'ตอบกลับภายใน 2 ชั่วโมงทำการ ทั้งภาษาไทยและอังกฤษ')}</p>
        <div style={{ display: 'grid', gap: 8 }}>
          <button className="btn block" onClick={() => go(chatId ? `messages/${chatId}` : 'messages')}><ChatTextIcon size={18} />{t('Send a message', 'ส่งข้อความ')}</button>
          {!booked && <button className="btn accent block" onClick={() => go('book/consult')}>{t('Book a call', 'จองเวลาคุย')}</button>}
        </div>
      </div>
    </div>
  )
}
