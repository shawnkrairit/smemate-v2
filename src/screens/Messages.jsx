import { useEffect, useRef, useState } from 'react'
import {
  PaperPlaneRightIcon, PaperclipIcon, FilePdfIcon, ImageIcon, ChatsCircleIcon, ArrowLeftIcon,
  BriefcaseIcon, VideoCameraIcon, ArrowRightIcon, ChecksIcon, InfoIcon,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { SERVICES } from '../data'
import { fmtDate } from '../format'
import { TopBar, Avatar, useWide } from '../components/ui'

const timeOf = (iso, lang) => new Date(iso).toLocaleTimeString(lang === 'th' ? 'th-TH' : 'en-GB', { hour: '2-digit', minute: '2-digit' })
function whenShort(iso, lang) {
  const d = new Date(iso); const now = new Date()
  if (d.toDateString() === now.toDateString()) return timeOf(iso, lang)
  const y = new Date(now); y.setDate(now.getDate() - 1)
  if (d.toDateString() === y.toDateString()) return lang === 'th' ? 'เมื่อวาน' : 'Yesterday'
  return fmtDate(iso, lang)
}
function dayLabel(iso, lang) {
  const d = new Date(iso); const now = new Date()
  if (d.toDateString() === now.toDateString()) return lang === 'th' ? 'วันนี้' : 'Today'
  const y = new Date(now); y.setDate(now.getDate() - 1)
  if (d.toDateString() === y.toDateString()) return lang === 'th' ? 'เมื่อวาน' : 'Yesterday'
  return fmtDate(iso, lang, { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function Messages({ id }) {
  const { t, conversations, go } = useStore()
  const wide = useWide()
  const activeId = id || (wide ? conversations[0]?.id : null)
  const active = conversations.find((c) => c.id === activeId)

  if (!wide && active) return <Thread c={active} />
  const list = <ConvoList activeId={wide ? activeId : null} />
  if (!wide) {
    return (
      <>
        <TopBar title={t('Messages', 'ข้อความ')} />
        <div className="page narrow">
          <h1 className="display h1">{t('Messages', 'ข้อความ')}</h1>
          <p className="muted" style={{ margin: '6px 0 18px' }}>{t('Talk to your lawyer and the D&A advisors. Replies within 2 business hours.', 'คุยกับทนายและทีมที่ปรึกษา D&A ตอบภายใน 2 ชั่วโมงทำการ')}</p>
          {list}
          <button className="btn block" style={{ marginTop: 16 }} onClick={() => go('book/consult')}><VideoCameraIcon size={18} />{t('Book a free 15-minute call', 'จองคุยกับทนายฟรี 15 นาที')}</button>
        </div>
      </>
    )
  }
  return (
    <div className="msg-layout">
      <section className="msg-list" aria-label={t('Conversations', 'บทสนทนา')}>
        <div className="msg-list-head">
          <h1 className="display h2" data-focus-first tabIndex={-1}>{t('Messages', 'ข้อความ')}</h1>
          <p className="small muted">{t('Replies within 2 business hours', 'ตอบภายใน 2 ชั่วโมงทำการ')}</p>
        </div>
        {list}
      </section>
      {active ? <Thread c={active} wide /> : <div className="msg-empty muted">{t('Pick a conversation', 'เลือกบทสนทนา')}</div>}
      {active && <ThreadInfo c={active} />}
    </div>
  )
}

function ConvoList({ activeId }) {
  const { t, lang, conversations, go } = useStore()
  return (
    <ul className="convos" role="list">
      {conversations.map((c) => (
        <li key={c.id}>
          <button className="convo" aria-current={c.id === activeId ? 'true' : undefined} onClick={() => go(`messages/${c.id}`)}>
            <Avatar initials={c.initials} team={c.id === 'team'} />
            <span className="convo-body">
              <span className="convo-top">
                <span className="convo-name">{t(...c.name)}</span>
                {c.last && <span className="convo-time num">{whenShort(c.last.at, lang)}</span>}
              </span>
              <span className="convo-role">{t(...c.role)}</span>
              {c.last && (
                <span className={`convo-last${c.unread ? ' unread' : ''}`}>
                  {c.last.from === 'me' && <>{t('You: ', 'คุณ: ')}</>}
                  {c.last.file && !c.last.text?.[0] ? `📎 ${c.last.file.name}` : t(...c.last.text)}
                </span>
              )}
            </span>
            {c.unread > 0 && <span className="badge-dot num" aria-label={t(`${c.unread} unread`, `ยังไม่อ่าน ${c.unread}`)}>{c.unread}</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}

const QUICK = [
  ['What documents do you need from me?', 'ต้องใช้เอกสารอะไรบ้างคะ?'],
  ['Can we talk by phone?', 'ขอคุยทางโทรศัพท์ได้ไหมคะ?'],
  ['How much will this cost?', 'ค่าใช้จ่ายประมาณเท่าไรคะ?'],
  ['What happens next?', 'ขั้นตอนต่อไปคืออะไรคะ?'],
]

function Thread({ c, wide }) {
  const { t, lang, sendMessage, markRead, typing, go, addDoc } = useStore()
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const end = useRef(null)
  const picker = useRef(null)
  const box = useRef(null)
  const isTyping = !!typing[c.id]

  // Opening the thread reads it; new messages scroll into view.
  useEffect(() => { if (c.unread) markRead(c.id) }, [c.id, c.unread, markRead])
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    end.current?.scrollIntoView({ block: 'end', behavior: reduce ? 'auto' : 'smooth' })
  }, [c.msgs.length, isTyping])

  const send = (msg = text) => {
    const body = msg.trim()
    if (!body && !file) return
    sendMessage(c.id, body, file || undefined)
    if (file?.raw) addDoc(file.raw)
    setText(''); setFile(null)
    box.current?.focus()
  }
  const onFile = (e) => {
    const f = e.target.files?.[0]; if (!f) return
    setFile({ name: f.name, kind: f.type === 'application/pdf' ? 'pdf' : 'image', raw: f })
    e.target.value = ''
  }

  // Group messages by day.
  const groups = []
  c.msgs.forEach((m) => {
    const k = new Date(m.at).toDateString()
    if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, at: m.at, items: [] })
    groups[groups.length - 1].items.push(m)
  })
  const lastMine = [...c.msgs].reverse().find((m) => m.from === 'me')
  const seen = lastMine && c.msgs.some((m) => m.from === 'them' && !m.auto && m.at > lastMine.at)

  return (
    <section className={`thread${wide ? ' wide' : ''}`} aria-label={t(`Conversation with ${c.name[0]}`, `บทสนทนากับ${c.name[1]}`)}>
      <header className="thread-head">
        {!wide && <button className="iconbtn" onClick={() => go('messages')} aria-label={t('Back to messages', 'กลับไปที่ข้อความ')}><ArrowLeftIcon size={20} /></button>}
        <Avatar initials={c.initials} size={40} team={c.id === 'team'} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1 className="thread-name" data-focus-first={!wide || undefined} tabIndex={-1}>{t(...c.name)}</h1>
          <p className="thread-role">{isTyping ? <span className="typing-label">{t('typing…', 'กำลังพิมพ์…')}</span> : t(...c.role)}</p>
        </div>
        {c.caseId && <button className="btn sm ghost" onClick={() => go(`cases/${c.caseId}`)}><BriefcaseIcon size={16} /><span className="hide-xs">{t('Case', 'ดูงาน')}</span></button>}
      </header>

      <div className="thread-scroll" role="log" aria-live="polite">
        {groups.map((g) => (
          <div key={g.k} className="thread-day">
            <p className="day-sep"><span>{dayLabel(g.at, lang)}</span></p>
            {g.items.map((m) => (
              <div key={m.id} className={`msg ${m.from === 'me' ? 'me' : 'them'}`}>
                <div className="msg-bubble">
                  {m.text?.[0] && <p>{t(...m.text)}</p>}
                  {m.file && (
                    <span className="msg-file">
                      {m.file.kind === 'pdf' ? <FilePdfIcon size={22} /> : <ImageIcon size={22} />}
                      <span><b>{m.file.name}</b><span className="small">{m.file.kind === 'pdf' ? 'PDF' : t('Photo', 'รูปภาพ')}</span></span>
                    </span>
                  )}
                </div>
                <span className="msg-meta num">
                  {m.auto && <>{t('Automatic reply · ', 'ตอบกลับอัตโนมัติ · ')}</>}
                  {timeOf(m.at, lang)}
                  {m === lastMine && <>{' · '}{seen ? <><ChecksIcon size={13} weight="bold" style={{ verticalAlign: -2 }} /> {t('Read', 'อ่านแล้ว')}</> : t('Sent', 'ส่งแล้ว')}</>}
                </span>
              </div>
            ))}
          </div>
        ))}
        {isTyping && (
          <div className="msg them"><div className="msg-bubble typing" aria-label={t('Typing', 'กำลังพิมพ์')}><i /><i /><i /></div></div>
        )}
        <div ref={end} />
      </div>

      <div className="composer-wrap">
        {c.msgs.filter((m) => m.from === 'me').length === 0 && !text && (
          <div className="quick" role="group" aria-label={t('Suggested messages', 'ข้อความแนะนำ')}>
            {QUICK.map((q) => <button key={q[0]} className="chip" onClick={() => send(t(...q))}>{t(...q)}</button>)}
          </div>
        )}
        {file && (
          <div className="pending-file">
            {file.kind === 'pdf' ? <FilePdfIcon size={18} /> : <ImageIcon size={18} />}<span>{file.name}</span>
            <button className="linkbtn" onClick={() => setFile(null)}>{t('Remove', 'ลบ')}</button>
          </div>
        )}
        <form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}>
          <button type="button" className="iconbtn" onClick={() => picker.current?.click()} aria-label={t('Attach a photo or file', 'แนบรูปหรือไฟล์')}><PaperclipIcon size={22} /></button>
          <input ref={picker} type="file" accept="image/*,application/pdf" hidden onChange={onFile} />
          <label className="sr" htmlFor={`msg-${c.id}`}>{t('Message', 'ข้อความ')}</label>
          <textarea
            id={`msg-${c.id}`} ref={box} rows={1} className="composer-input" value={text}
            placeholder={t('Write a message…', 'พิมพ์ข้อความ…')}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }}
          />
          <button type="submit" className="send" disabled={!text.trim() && !file} aria-label={t('Send', 'ส่ง')}><PaperPlaneRightIcon size={20} weight="fill" /></button>
        </form>
        {wide && <p className="faint composer-hint">{t('Enter to send · Shift+Enter for a new line', 'Enter เพื่อส่ง · Shift+Enter ขึ้นบรรทัดใหม่')}</p>}
      </div>
    </section>
  )
}

function ThreadInfo({ c }) {
  const { t, lang, data, go } = useStore()
  const cs = c.caseId && data.cases.find((x) => x.id === c.caseId)
  const svc = cs && SERVICES.find((s) => s.id === cs.serviceId)
  const files = c.msgs.filter((m) => m.file)
  return (
    <aside className="msg-info">
      <div className="msg-info-card">
        <Avatar initials={c.initials} size={64} team={c.id === 'team'} />
        <h2 className="h3" style={{ marginTop: 12 }}>{t(...c.name)}</h2>
        <p className="small muted">{c.id === 'team' ? t('D&A advisors, Bangkok', 'ทีมที่ปรึกษา D&A กรุงเทพฯ') : t('Lawyer, Dej-Udom & Associates', 'ทนายความ Dej-Udom & Associates')}</p>
        <p className="small muted" style={{ marginTop: 6 }}>{t('Mon–Fri, 9:00–18:00 · Thai or English', 'จันทร์–ศุกร์ 9:00–18:00 · ไทยหรืออังกฤษ')}</p>
      </div>
      {cs && (
        <div className="panel pad">
          <p className="eyebrow">{t('Case', 'งาน')} · {cs.ref}</p>
          <p style={{ fontWeight: 600, margin: '4px 0 8px' }}>{t(svc.en, svc.th)}</p>
          <p className="small muted">{t('Now:', 'ตอนนี้:')} {t(...cs.steps[Math.min(cs.stage, cs.steps.length - 1)])}</p>
          {cs.slot && <p className="small muted" style={{ marginTop: 4 }}>{t('Call:', 'นัดคุย:')} {fmtDate(cs.slot.iso, lang, { weekday: 'short', day: 'numeric', month: 'short' })} · {cs.slot.time}</p>}
          <button className="btn sm block" style={{ marginTop: 12 }} onClick={() => go(`cases/${cs.id}`)}>{t('Open case', 'เปิดหน้างาน')}<ArrowRightIcon size={14} /></button>
        </div>
      )}
      <div className="panel pad">
        <p className="eyebrow">{t('Shared files', 'ไฟล์ที่แชร์')}</p>
        {files.length === 0 ? <p className="small muted" style={{ marginTop: 6 }}>{t('Files you or your lawyer send show up here.', 'ไฟล์ที่คุณหรือทนายส่งจะแสดงที่นี่')}</p> : (
          <ul className="file-list">
            {files.map((m) => <li key={m.id}>{m.file.kind === 'pdf' ? <FilePdfIcon size={18} /> : <ImageIcon size={18} />}<span>{m.file.name}</span></li>)}
          </ul>
        )}
      </div>
      {!cs && (
        <div className="panel pad">
          <p className="small muted"><InfoIcon size={15} style={{ verticalAlign: -3 }} /> {t('For a specific matter, book a free call and you get your own lawyer and case thread.', 'ถ้าเป็นเรื่องเฉพาะ จองคุยฟรีแล้วคุณจะได้ทนายประจำและแชตของงานนั้น')}</p>
          <button className="btn sm accent block" style={{ marginTop: 12 }} onClick={() => go('book/consult')}><ChatsCircleIcon size={16} />{t('Book a free call', 'จองคุยฟรี')}</button>
        </div>
      )}
    </aside>
  )
}
