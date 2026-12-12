import { useEffect, useRef, useState } from 'react'
import { ArrowRightIcon, CheckCircleIcon, ScalesIcon, BookOpenTextIcon } from '@phosphor-icons/react'
import { useStore } from '../store'
import { SERVICES, VITALS, PHOTO, AREA_PHOTOS } from '../data'
import { LineList, StatusTag, TopBar, Row, Progress, DateBox, Photo, useWide, Burst } from '../components/ui'
import { dueText, STATION_ICONS } from '../components/helpers'
import { isConditional } from '../logic'


export default function RouteScreen() {
  const { route, health, go, t } = useStore()
  const wide = useWide()
  const { stations } = health
  const id = route.param || (wide ? (stations.find((s) => s.status === 'risk') || stations.find((s) => s.status === 'idle') || stations[0]).id : null)
  const station = stations.find((s) => s.id === id)

  const list = (
    <div>
      <h1 className="display h1" style={{ marginTop: 8 }}>{t(...VITALS.name)}</h1>
      <p className="muted" style={{ margin: '8px 0 18px', maxWidth: '44ch' }}>
        {t('Twelve vital signs of a healthy Thai business, in the order a founder meets them. Pick one to check it or see what to fix.', '12 สัญญาณชีพของธุรกิจไทยที่แข็งแรง เรียงตามลำดับที่ผู้ประกอบการต้องเจอ เลือกเพื่อตรวจหรือดูสิ่งที่ต้องแก้')}
      </p>
      <LineList stations={stations} activeId={wide ? id : null} onPick={(s) => go(`route/${s.id}`)} />
    </div>
  )

  if (!wide) {
    if (!station) return <div className="page wide">{list}</div>
    return (
      <>
        <TopBar title={`${station.sort_order}. ${t(station.label_en, station.label_th)}`} backTo="route" />
        <div className="page narrow"><StationDetail station={station} /></div>
      </>
    )
  }
  return (
    <div className="page wide">
      <div className="route-split">
        <div className="route-list">{list}</div>
        <div style={{ paddingTop: 12 }} key={id}><div className="enter">{station && <StationDetail station={station} />}</div></div>
        {station && <VitalAside station={station} />}
      </div>
    </div>
  )
}

function StationDetail({ station }) {
  const { t, lang, answers, answer, route, go, health, say, data } = useStore()
  const checking = route.query.get('check') === '1'
  const focus = (route.query.get('focus') || '').split(',').filter(Boolean)
  const Icon = STATION_ICONS[station.id]
  // A small celebration the moment a vital turns all clear.
  const [cleared, setCleared] = useState(false)
  const prevStatus = useRef(station.status)
  useEffect(() => {
    const was = prevStatus.current
    prevStatus.current = station.status
    if (was === station.status || station.status !== 'ok') return
    const a = setTimeout(() => setCleared(true), 0)
    const b = setTimeout(() => setCleared(false), 2400)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [station.status])
  const allDone = station.answered === station.total
  const deadlines = data.deadlines.filter((d) => d.station === station.id)
  const services = SERVICES.filter((s) => s.station === station.id)

  const nextId = (() => {
    const remainingFocus = focus.filter((f) => f !== station.id && health.stations.find((s) => s.id === f)?.answered === 0 && health.stations.find((s) => s.id === f)?.total > 0)
    if (remainingFocus.length) return remainingFocus[0]
    const after = health.stations.find((s) => s.sort_order > station.sort_order && s.answered === 0 && s.total > 0)
    return after?.id || health.stations.find((s) => s.answered === 0 && s.total > 0 && s.id !== station.id)?.id || null
  })()
  const nextStation = health.stations.find((s) => s.id === nextId)
  const serviceFor = (link) => SERVICES.find((s) => s.id === link) || SERVICES.find((s) => s.station === station.id) || SERVICES.find((s) => s.id === 'consult')

  return (
    <article>
      <div className="area-hero">
        <Photo src={PHOTO(AREA_PHOTOS[station.id], 1400, 600)} alt="" />
        <div className="cap">
          <div>
            <p><Icon size={15} style={{ verticalAlign: -2, marginRight: 6 }} />{t(`Vital ${station.sort_order} of 12`, `สัญญาณชีพที่ ${station.sort_order} จาก 12`)}</p>
            <h2 data-focus-first tabIndex={-1}>{t(station.label_en, station.label_th)}</h2>
          </div>
          <StatusTag status={station.status} />
          {cleared && <span className="allclear" role="status"><Burst size={90} />{t('All clear!', 'เรียบร้อยครบ!')}</span>}
        </div>
      </div>
      <p className="display" style={{ fontSize: 24 }}>{t(station.subtitle_en, station.subtitle_th)}</p>
      <p className="muted" style={{ marginTop: 8 }}>{t(station.description_en, station.description_th)}</p>

      {station.total > 0 && <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 10px' }}>
        <div style={{ flex: 1 }}><Progress value={station.total ? station.answered / station.total : 0} /></div>
        <span className="faint num">{t(`${station.answered} of ${station.total} answered`, `ตอบแล้ว ${station.answered}/${station.total}`)}</span>
      </div>}

      {station.total === 0 && (
        <div className="notice" style={{ marginBottom: 16 }}>
          <CheckCircleIcon size={20} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 600 }}>{t('This vital doesn’t apply to your business', 'สัญญาณชีพนี้ไม่เกี่ยวกับธุรกิจของคุณ')}</p>
            <p className="small muted">{t('Based on your business details. If things change, update them and we’ll add the questions.', 'อ้างอิงจากข้อมูลธุรกิจของคุณ หากมีการเปลี่ยนแปลง แก้ไขข้อมูลแล้วเราจะเพิ่มคำถามให้')}</p>
            <button className="btn sm" style={{ marginTop: 10 }} onClick={() => go('setup')}>{t('Update business details', 'แก้ไขข้อมูลธุรกิจ')}</button>
          </div>
        </div>
      )}
      {station.total > 0 && <div className="panel">
        {station.questions.map((q) => {
          const a = answers[`${station.id}.${q.id}`]
          const svc = serviceFor(q.service_link)
          return (
            <div className="q" key={q.id}>
              <p className="qtext" id={`q-${station.id}-${q.id}`}>{t(q.question_en, q.question_th)}</p>
              {isConditional(q) && !a && <p className="faint" style={{ marginTop: 4 }}>{t('If this doesn’t fit your business, choose “Doesn’t apply”.', 'ถ้าข้อนี้ไม่ตรงกับธุรกิจคุณ เลือก “ไม่เกี่ยวข้อง”')}</p>}
              <div className="answers" role="group" aria-labelledby={`q-${station.id}-${q.id}`}>
                <button className="ans yes" aria-pressed={a === 'yes'} onClick={() => answer(station.id, q.id, 'yes')}>{t('Yes', 'ใช่')}</button>
                <button className="ans no" aria-pressed={a === 'no'} onClick={() => answer(station.id, q.id, 'no')}>{t('No', 'ไม่ใช่')}</button>
                <button className="ans unsure" aria-pressed={a === 'unsure'} onClick={() => answer(station.id, q.id, 'unsure')}>{t('Not sure', 'ไม่แน่ใจ')}</button>
                <button className="ans na" aria-pressed={a === 'na'} onClick={() => answer(station.id, q.id, 'na')}>{t('Doesn’t apply', 'ไม่เกี่ยวข้อง')}</button>
              </div>
              {(a === 'no' || a === 'unsure') && (
                <div className="reveal enter">
                  {a === 'unsure' && <p className="small" style={{ fontWeight: 600, marginBottom: 6 }}>{t('Worth checking. If it turns out you don’t have this, here’s what it means:', 'ถ้าไม่แน่ใจ ลองเช็กดู เพราะถ้าไม่มีจริง จะเกิดผลแบบนี้:')}</p>}
                  <p className="why">{t(q.gap_consequence_en, q.gap_consequence_th)}</p>
                  <p className="do"><strong>{t('What to do: ', 'สิ่งที่ควรทำ: ')}</strong>{t(q.recommended_action_en, q.recommended_action_th)}</p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                    <button className="btn sm primary" onClick={() => go(`book/${svc.id}?from=${station.id}`)}><ScalesIcon size={16} />{t('Get it done by D&A', 'ให้ D&A ดำเนินการ')}</button>
                    <button className="btn sm" onClick={() => { answer(station.id, q.id, 'yes'); say(t('Marked as fixed', 'ทำเครื่องหมายว่าแก้แล้ว')) }}><CheckCircleIcon size={16} />{t('I’ve fixed this', 'แก้แล้ว')}</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>}

      {(checking || allDone) && allDone && station.total > 0 && (
        <div className="panel pad enter" style={{ marginTop: 16, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <p style={{ fontWeight: 600 }}>{station.gaps ? t(`${station.gaps} ${station.gaps === 1 ? 'item' : 'items'} added to your plan`, `เพิ่มเรื่องที่ต้องแก้ ${station.gaps} ข้อในแผนของคุณ`) : station.status === 'ok' ? t('This vital is healthy', 'สัญญาณชีพนี้ปกติดี') : t('Nothing here applies to you', 'ไม่มีข้อใดเกี่ยวกับธุรกิจของคุณ')}</p>
            <p className="small muted">{nextStation ? t(`Next: ${nextStation.label_en}`, `ต่อไป: ${nextStation.label_th}`) : t('All 12 vitals checked. See your results.', 'ตรวจครบทั้ง 12 สัญญาณชีพแล้ว ดูผลลัพธ์')}</p>
          </div>
          {nextStation
            ? <button className="btn accent" onClick={() => go(`route/${nextStation.id}?check=1${focus.length ? `&focus=${focus.join(',')}` : ''}`)}>{t('Next vital', 'สัญญาณชีพถัดไป')}<ArrowRightIcon size={18} weight="bold" /></button>
            : <button className="btn accent" onClick={() => go('today')}>{t('See my results', 'ดูผลลัพธ์')}<ArrowRightIcon size={18} weight="bold" /></button>}
          {checking && nextStation && <button className="btn ghost" onClick={() => go('today')}>{t('Finish later', 'ทำต่อภายหลัง')}</button>}
        </div>
      )}

      {deadlines.length > 0 && (
        <section className="section aside-dup">
          <h3 className="h3" style={{ marginBottom: 10 }}>{t('Dates for this vital', 'กำหนดการของสัญญาณชีพนี้')}</h3>
          <div className="panel"><ul className="rows">
            {deadlines.map((d) => <li key={d.id}><Row icon={<DateBox iso={d.date} />} title={t(d.en, d.th)} sub={dueText(d.date, t, lang)} onClick={() => go('calendar')} /></li>)}
          </ul></div>
        </section>
      )}

      {services.length > 0 && (
        <section className="section aside-dup">
          <h3 className="h3" style={{ marginBottom: 10 }}>{t('How D&A can help', 'D&A ช่วยอะไรได้บ้าง')}</h3>
          <div className="panel"><ul className="rows">
            {services.map((s) => <li key={s.id}><Row icon={<ScalesIcon size={22} />} title={t(s.en, s.th)} sub={t(...s.time)} onClick={() => go(`services/${s.id}`)} /></li>)}
          </ul></div>
        </section>
      )}

      <details className="section">
        <summary className="linkbtn" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}><BookOpenTextIcon size={18} />{t('Laws behind this vital', 'กฎหมายที่เกี่ยวข้อง')}</summary>
        <ul className="muted small" style={{ marginTop: 10, paddingLeft: 20 }}>
          {station.legal_authorities?.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </details>
    </article>
  )
}

function VitalAside({ station }) {
  const { t, lang, go, data } = useStore()
  const deadlines = data.deadlines.filter((d) => d.station === station.id)
  const services = SERVICES.filter((s) => s.station === station.id)
  return (
    <aside className="vital-aside side-stack" key={station.id}>
      <div className="panel pad">
        <p className="faint">{t('This vital', 'สัญญาณชีพนี้')}</p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '4px 0 6px' }}>
          <span className="display num" style={{ fontSize: 48, lineHeight: 1 }}>{station.score ?? '—'}</span>
          <span className="faint">/100</span>
        </div>
        <StatusTag status={station.status} />
        <p className="small muted" style={{ marginTop: 10 }}>
          {station.status === 'na' ? t('Doesn’t apply to your business.', 'ไม่เกี่ยวกับธุรกิจของคุณ')
            : station.answered === 0 ? t('Answer the questions to get a score.', 'ตอบคำถามเพื่อดูคะแนน')
            : station.gaps ? t(`${station.gaps} to fix.`, `ต้องแก้ ${station.gaps} ข้อ`) : t('Nothing to fix.', 'ไม่มีเรื่องที่ต้องแก้')}
        </p>
      </div>
      {deadlines.length > 0 && (
        <div className="panel">
          <h3 className="h3" style={{ padding: '14px 18px 2px' }}>{t('Dates', 'กำหนดการ')}</h3>
          <ul className="rows">{deadlines.map((d) => <li key={d.id}><Row icon={<DateBox iso={d.date} />} title={t(d.en, d.th)} sub={dueText(d.date, t, lang)} onClick={() => go('calendar')} /></li>)}</ul>
        </div>
      )}
      {services.length > 0 && (
        <div className="panel">
          <h3 className="h3" style={{ padding: '14px 18px 2px' }}>{t('How D&A can help', 'D&A ช่วยอะไรได้บ้าง')}</h3>
          <ul className="rows">{services.map((s) => <li key={s.id}><Row icon={<ScalesIcon size={22} />} title={t(s.en, s.th)} sub={t(...s.time)} onClick={() => go(`services/${s.id}`)} /></li>)}</ul>
        </div>
      )}
    </aside>
  )
}
