import { useEffect, useRef, useState } from 'react'
import { PaperPlaneRightIcon, ScalesIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { CHAT_SUGGESTIONS, SERVICES, STATIONS, PHOTO, PHOTOS } from '../data'
import { TopBar, Photo } from '../components/ui'

// Prototype assistant: keyword routing to an area and a service. The real build
// calls the guarded Claude endpoint in /api/chat.js.
const RULES = [
  { k: ['vat', 'ภาษีมูลค่าเพิ่ม'], station: 'tax-accounting', service: 'vat-registration',
    en: 'In general, a business must register for VAT once its revenue goes over 1.8 million baht a year, and then file a VAT return every month. If you’re close to that line, it’s worth checking now rather than after an assessment.',
    th: 'โดยทั่วไป ถ้ารายได้เกิน 1.8 ล้านบาทต่อปี ต้องจดทะเบียน VAT และยื่นแบบทุกเดือนหลังจากนั้น ถ้าใกล้ถึงเกณฑ์ ควรเช็กตอนนี้ ก่อนถูกประเมินย้อนหลัง' },
  { k: ['licen', 'permit for my shop', 'ใบอนุญาต', 'ร้านอาหาร', 'สาธารณสุข', 'เปิดร้าน'], station: 'licensing', service: 'consult',
    en: 'Most shops need a commercial registration, and food businesses generally also need a food-selling permit or notification certificate from the district office or municipality. Which ones you need depends on your size, location and what you sell. Your Licensing vital walks through it.',
    th: 'ร้านค้าส่วนใหญ่ต้องจดทะเบียนพาณิชย์ และร้านอาหารโดยทั่วไปต้องมีใบอนุญาตหรือหนังสือรับรองการแจ้งจัดตั้งสถานที่จำหน่ายอาหารจากเขตหรือเทศบาล ใบอนุญาตที่ต้องมีขึ้นกับขนาด ที่ตั้ง และสิ่งที่ขาย ดูรายละเอียดได้ในสัญญาณชีพด้านใบอนุญาต' },
  { k: ['foreign', 'chef', 'work permit', 'visa', 'ต่างชาติ', 'วีซ่า', 'ใบอนุญาตทำงาน'], station: 'foreign-workforce', service: 'wp-new',
    en: 'Hiring from abroad usually means three things in order: the right visa, a work permit before they start, and keeping the Thai-to-foreign staff ratio your company needs. Start early; it often takes several weeks.',
    th: 'การจ้างพนักงานต่างชาติมักมี 3 ขั้นตอน คือ วีซ่าที่ถูกประเภท ใบอนุญาตทำงานก่อนเริ่มงาน และสัดส่วนพนักงานไทยต่อต่างชาติตามที่บริษัทต้องมี ควรเริ่มเร็ว เพราะมักใช้เวลาหลายสัปดาห์' },
  { k: ['pay', 'debt', 'owe', 'จ่าย', 'หนี้'], station: 'governance-events', service: 'demand-letter',
    en: 'Most unpaid invoices are settled by a formal demand letter before any court step. Keep the invoices, the contract and your messages together. Limitation periods apply, so don’t wait too long.',
    th: 'หนี้ค้างชำระส่วนใหญ่จบได้ด้วยหนังสือทวงถามก่อนฟ้อง เก็บใบแจ้งหนี้ สัญญา และข้อความโต้ตอบไว้ด้วยกัน และอย่ารอนานเพราะมีอายุความ' },
  { k: ['trademark', 'brand', 'logo', 'เครื่องหมาย', 'แบรนด์'], station: 'ip', service: 'tm-search',
    en: 'Before you print or advertise a brand, search the trademark register. Protection in Thailand comes from registration, not from using the name first.',
    th: 'ก่อนพิมพ์หรือโฆษณาแบรนด์ ควรสืบค้นทะเบียนเครื่องหมายการค้าก่อน ในไทยความคุ้มครองมาจากการจดทะเบียน ไม่ใช่จากการใช้ก่อน' },
  { k: ['pdpa', 'data', 'cctv', 'ข้อมูล', 'กล้อง'], station: 'data-pdpa', service: 'pdpa-pack',
    en: 'If you collect customer details or record people on camera, you need a privacy notice, a lawful basis for each use, and a plan for a data leak.',
    th: 'หากเก็บข้อมูลลูกค้าหรือบันทึกภาพบุคคล ต้องมีประกาศความเป็นส่วนตัว ฐานทางกฎหมายสำหรับแต่ละการใช้ และแผนรับมือข้อมูลรั่ว' },
]

function reply(text, t) {
  const low = text.toLowerCase()
  const rule = RULES.find((r) => r.k.some((k) => low.includes(k)))
  if (!rule) return { text: t('I can help with setting up, licences, staff, visas, tax, contracts, data, IP and disputes. Could you tell me a bit more about your situation? If it’s urgent, a lawyer can call you today.', 'ช่วยได้เรื่องการจัดตั้ง ใบอนุญาต พนักงาน วีซ่า ภาษี สัญญา ข้อมูล ทรัพย์สินทางปัญญา และข้อพิพาท เล่าสถานการณ์เพิ่มอีกนิดได้ไหม หากเร่งด่วน ทนายโทรหาคุณได้วันนี้'), service: 'consult' }
  return { text: t(rule.en, rule.th), station: rule.station, service: rule.service }
}

export default function Ask() {
  const { t, route, go } = useStore()
  const [msgs, setMsgs] = useState([{ from: 'bot', greet: true }])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef()
  const seeded = useRef(false)

  const send = (q) => {
    const body = (q ?? text).trim()
    if (!body) return
    setMsgs((m) => [...m, { from: 'me', text: body }])
    setText(''); setTyping(true)
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { from: 'bot', ...reply(body, t) }]) }, 900)
  }

  useEffect(() => {
    const q = route.query.get('q')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seed a question passed in the URL once
    if (q && !seeded.current) { seeded.current = true; send(q); history.replaceState(null, '', '#/ask') }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { end.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' }) }, [msgs, typing])

  return (
    <>
      <TopBar title={t('Ask SMEmate', 'ถาม SMEmate')} actions={<button className="btn sm" onClick={() => go('book/consult')}><ScalesIcon size={16} />{t('Talk to a lawyer', 'คุยกับทนาย')}</button>} />
      <div className="page wide ask-page"><div className="ask-split"><div className="ask-main">
          <div className="ask-head desk-only">
            <h1 className="display h2">{t('Ask SMEmate', 'ถาม SMEmate')}</h1>
            <p className="small muted">{t('Plain-language answers about running a business in Thailand. General guidance, checked against your Business Vitals.', 'คำตอบภาษาง่ายเรื่องการทำธุรกิจในไทย เป็นข้อมูลทั่วไป อ้างอิงกับสัญญาณชีพธุรกิจของคุณ')}</p>
          </div>
        <div className="chat" role="log" aria-live="polite">
          {msgs.map((m, i) => {
            const svc = m.service && SERVICES.find((s) => s.id === m.service)
            const st = m.station && STATIONS.find((s) => s.id === m.station)
            return (
              <div key={i} className={`bubble ${m.from}`}>
                {m.greet ? t('Hi, I’m SMEmate. Ask me anything about running your business in Thailand. I’ll explain it plainly and tell you when you need a lawyer.', 'สวัสดีค่ะ SMEmate ยินดีช่วยค่ะ ถามเรื่องการทำธุรกิจในไทยได้เลย จะอธิบายให้เข้าใจง่าย และบอกเมื่อควรปรึกษาทนาย') : m.text}
                {m.from === 'bot' && i > 0 && (
                  <>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                      {svc && <button className="btn sm primary" onClick={() => go(`book/${svc.id}`)}>{t(svc.en, svc.th)}</button>}
                      {st && <button className="btn sm" onClick={() => go(`route/${st.id}`)}>{t(`Check vital ${st.sort_order}`, `ตรวจสัญญาณชีพที่ ${st.sort_order}`)}</button>}
                    </div>
                    <p className="disc">{t('General information, not legal advice.', 'ข้อมูลทั่วไป ไม่ใช่คำปรึกษาทางกฎหมาย')}</p>
                  </>
                )}
              </div>
            )
          })}
          {typing && <div className="bubble bot typing" aria-label={t('SMEmate is typing', 'SMEmate กำลังพิมพ์')}><span /><span /><span /></div>}
          <div ref={end} />
        </div>

        {msgs.length === 1 && (
          <div className="chips ask-chips" style={{ marginTop: 18 }}>
            {CHAT_SUGGESTIONS.map((s) => <button key={s[0]} className="chip" onClick={() => send(t(...s))}>{t(...s)}</button>)}
          </div>
        )}

        <form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}>
          <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Ask about your business', 'ถามเรื่องธุรกิจของคุณ')}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} aria-label={t('Message', 'ข้อความ')} />
          <button className="btn accent" style={{ width: 44, padding: 0 }} aria-label={t('Send', 'ส่ง')} disabled={!text.trim()}><PaperPlaneRightIcon size={18} weight="fill" /></button>
        </form>
        </div>
        <aside className="side-stack ask-side">
          <div className="panel pad">
            <h2 className="h3" style={{ marginBottom: 10 }}>{t('Try asking', 'ลองถาม')}</h2>
            <div className="chips" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              {CHAT_SUGGESTIONS.map((s) => <button key={s[0]} className="chip" style={{ justifyContent: 'flex-start', textAlign: 'left' }} onClick={() => send(t(...s))}>{t(...s)}</button>)}
            </div>
          </div>
          <div className="panel lawyer-card">
            <Photo src={PHOTO(PHOTOS.lawyer, 800, 500)} alt="" className="lawyer-photo" />
            <div className="pad">
              <h2 className="h3">{t('Need a real answer?', 'ต้องการคำตอบเฉพาะกรณี?')}</h2>
              <p className="small muted" style={{ margin: '4px 0 14px' }}>{t('A D&A lawyer can look at your exact situation. First 15 minutes free.', 'ทนาย D&A ดูกรณีของคุณโดยเฉพาะได้ คุยฟรี 15 นาทีแรก')}</p>
              <button className="btn accent block" onClick={() => go('book/consult')}>{t('Book a call', 'จองเวลาคุย')}</button>
            </div>
          </div>
        </aside>
        </div>
      </div>
    </>
  )
}
