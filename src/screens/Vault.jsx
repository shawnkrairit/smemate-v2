import { useRef, useState } from 'react'
import { FilePdfIcon, ImageIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { daysUntil, urgency, fmtDate } from '../format'
import { STATIONS } from '../data'
import { TopBar } from '../components/ui'

export default function Vault() {
  const { t, lang, say, data, addDoc } = useStore()
  const picker = useRef(null)
  const pick = () => picker.current?.click()
  const onFile = (e) => { const f = e.target.files?.[0]; if (!f) return; addDoc(f); say(t(`Added ${f.name}`, `เพิ่ม ${f.name} แล้ว`)); e.target.value = '' }
  const VAULT = data.vault
  const [filter, setFilter] = useState('all')
  const docs = VAULT
    .filter((d) => filter === 'all' || (d.expires && daysUntil(d.expires) <= 90))
    .sort((a, b) => (a.expires || '9').localeCompare(b.expires || '9'))
  const soon = VAULT.filter((d) => d.expires && daysUntil(d.expires) <= 90).sort((a, b) => a.expires.localeCompare(b.expires))
  const expiring = soon.length

  return (
    <>
      <TopBar title={t('Vault', 'คลังเอกสาร')} actions={<button className="btn sm" onClick={pick}><UploadSimpleIcon size={16} />{t('Add document', 'เพิ่มเอกสาร')}</button>} />
      <div className="page wide">
        <div className="split-side">
        <div>
        <h1 className="display h1">{VAULT.length === 0 ? t('Your documents, with expiry dates tracked', 'เอกสารของคุณ พร้อมติดตามวันหมดอายุ') : t(`${expiring} documents expire within 90 days`, `เอกสาร ${expiring} ฉบับจะหมดอายุใน 90 วัน`)}</h1>
        <p className="muted" style={{ margin: '8px 0 18px' }}>{t('We read the expiry date from each upload and put it in your calendar.', 'เราอ่านวันหมดอายุจากเอกสารที่อัปโหลด แล้วใส่ในปฏิทินให้')}</p>
        <div className="seg" role="group" aria-label={t('Show', 'แสดง')} style={{ marginBottom: 18 }}>
          <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>{t('All documents', 'ทั้งหมด')}</button>
          <button aria-pressed={filter === 'soon'} onClick={() => setFilter('soon')}>{t('Expiring soon', 'ใกล้หมดอายุ')}</button>
        </div>
        {VAULT.length === 0 && <div className="panel pad muted" style={{ marginBottom: 14 }}>{t('Nothing here yet. Upload your company affidavit, licences, leases and work permits, and we’ll remind you before anything expires.', 'ยังไม่มีเอกสาร อัปโหลดหนังสือรับรองบริษัท ใบอนุญาต สัญญาเช่า และใบอนุญาตทำงาน แล้วเราจะเตือนก่อนหมดอายุ')}</div>}
        <ul className="doc-grid">
          {docs.map((d) => {
            const st = STATIONS.find((s) => s.id === d.station)
            const n = d.expires ? daysUntil(d.expires) : null
            const Icon = d.kind === 'pdf' ? FilePdfIcon : ImageIcon
            return (
              <li key={d.id}>
                <button className="doc-card" onClick={() => say(t('Opening preview', 'กำลังเปิดตัวอย่าง'))}>
                  <span className="doc-thumb"><Icon size={30} /></span>
                  <span className="grow">
                    <span className="title" style={{ display: 'block' }}>{t(d.en, d.th)}</span>
                    <span className="sub" style={{ display: 'block' }}>{t(st.label_en, st.label_th)} · {d.expires ? t(`expires ${fmtDate(d.expires, lang, { day: 'numeric', month: 'short', year: 'numeric' })}`, `หมดอายุ ${fmtDate(d.expires, lang, { day: 'numeric', month: 'short', year: 'numeric' })}`) : t('no expiry', 'ไม่มีวันหมดอายุ')}</span>
                  </span>
                  {n !== null && n <= 90 && <span className={`tag ${urgency(n)}`}>{t(`${n} days`, `${n} วัน`)}</span>}
                </button>
              </li>
            )
          })}
        </ul>
        </div>
        <aside className="side-stack">
          {soon.length > 0 && <div className="panel">
            <h2 className="h3" style={{ padding: '16px 18px 4px' }}>{t('Expiring soon', 'ใกล้หมดอายุ')}</h2>
            <ul className="rows">
              {soon.map((d) => {
                const n = daysUntil(d.expires)
                return (
                  <li key={d.id} className="row" style={{ cursor: 'default' }}>
                    <span className={`countdown ${urgency(n)}`}><b className="num">{n}</b><span>{t('days', 'วัน')}</span></span>
                    <span className="grow"><span className="title" style={{ display: 'block' }}>{t(d.en, d.th)}</span><span className="sub" style={{ display: 'block' }}>{fmtDate(d.expires, lang, { day: 'numeric', month: 'short', year: 'numeric' })}</span></span>
                  </li>
                )
              })}
            </ul>
          </div>}
          <button className="dropzone" onClick={pick}>
            <UploadSimpleIcon size={28} />
            <strong>{t('Take a photo or choose a file', 'ถ่ายรูปหรือเลือกไฟล์เอกสาร')}</strong>
            <span className="small muted">{t('PDF or photo. We’ll read the expiry date and remind you.', 'PDF หรือรูปถ่าย เราจะอ่านวันหมดอายุและเตือนคุณ')}</span>
          </button>
          <input ref={picker} type="file" accept="image/*,application/pdf" hidden onChange={onFile} />
        </aside>
        </div>
      </div>
    </>
  )
}
