import { useMemo, useState } from 'react'
import {
  ChatCircleDotsIcon, BellIcon, ChatTextIcon, NewspaperIcon, BriefcaseIcon, ArrowRightIcon, InfoIcon,
  StethoscopeIcon, ScalesIcon, TrendUpIcon, VideoCameraIcon, QuestionIcon, FolderIcon, ChatsCircleIcon, SparkleIcon,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { fmtRange, fmtDate } from '../format'
import { SERVICES, STATIONS, VITALS, PHOTO, PHOTOS, SHORT_LABELS } from '../data'
import { vitalsScore, minutesFor } from '../logic'
import { LineStrip, DateBox, Row, Sheet, CountUp, Photo, MonthGrid, StatusTag, Tour } from '../components/ui'
import { dueText, STATION_ICONS, statusLabel } from '../components/helpers'

export default function Today() {
  const { t, lang, go, profile, health, done, line, setLine, say, answers, answer, data, toured, setToured, isDemo, unreadTotal } = useStore()
  const [lineOpen, setLineOpen] = useState(false)
  const [explain, setExplain] = useState(false)
  const [sim, setSim] = useState({})
  const [day, setDay] = useState(null)
  const { score, counts, exposure, plan, stations, checked } = health
  const hour = new Date().getHours()
  const hello = hour < 12 ? t('Good morning', 'สวัสดีค่ะ') : hour < 17 ? t('Good afternoon', 'สวัสดีค่ะ') : t('Good evening', 'สวัสดีค่ะ')
  const open = data.deadlines.filter((d) => !done[d.id]).sort((a, b) => a.date.localeCompare(b.date))
  const upcoming = day ? open.filter((d) => new Date(d.date).toDateString() === day) : open.slice(0, 4)
  const top = plan.slice(0, 4)
  const stationOf = (id) => STATIONS.find((s) => s.id === id)
  const keyOf = (it) => `${it.station_id}.${it.question_id}`

  const projected = useMemo(() => {
    const keys = Object.keys(sim).filter((k) => sim[k])
    if (!keys.length) return null
    const next = { ...answers }; keys.forEach((k) => { next[k] = 'yes' })
    return vitalsScore(next, profile)
  }, [sim, answers, profile])
  const nextStep = (id) => plan.find((p) => p.station_id === id)
  const simCount = Object.values(sim).filter(Boolean).length

  return (
    <>
      <header className="topbar mobile-only">
        <div className="brandmark title"><span>SME<b>mate</b></span></div>
        <button className="iconbtn" aria-label={t('Ask SMEmate', 'ถาม SMEmate')} onClick={() => go('ask')}><SparkleIcon size={22} /></button>
        <button className="iconbtn" aria-label={t('Vault', 'คลังเอกสาร')} onClick={() => go('vault')}><FolderIcon size={22} /></button>
        <button className="iconbtn" aria-label={unreadTotal ? t(`Messages, ${unreadTotal} unread`, `ข้อความ ยังไม่อ่าน ${unreadTotal}`) : t('Messages', 'ข้อความ')} onClick={() => go('messages')}><ChatsCircleIcon size={22} />{unreadTotal > 0 && <span className="dot" />}</button>
      </header>

      <div className="page wide">
        <div className="pagehead">
          <div>
            <p className="muted">{hello}{profile?.owner ? (lang === 'th' ? ` คุณ${profile.owner}` : `, ${profile.owner}`) : ''}</p>
            <h1 className="display" style={{ fontSize: 'clamp(26px, 3vw, 34px)' }}>{(isDemo ? t(profile.company, profile.company_th || profile.company) : profile?.company) || t('Your business', 'ธุรกิจของคุณ')}</h1>
          </div>
          <div className="pagehead-actions">
            <button className="btn" onClick={() => go('ask')}><SparkleIcon size={18} />{t('Ask SMEmate', 'ถาม SMEmate')}</button>
            <button className="btn primary" onClick={() => go('route?check=1')}><StethoscopeIcon size={18} />{t(...VITALS.check)}</button>
          </div>
        </div>

        <div className="cockpit">
        <section className="panel c-score" aria-label={t(...VITALS.score)}>
          <div className="hero-main">
            {score === null ? (
              <>
                <h2 className="display" style={{ fontSize: 'clamp(28px, 3.4vw, 40px)', marginTop: 8 }}>{t('Let’s take your business’s vital signs', 'มาตรวจสัญญาณชีพธุรกิจของคุณกัน')}</h2>
                <p className="muted" style={{ margin: '10px 0 20px', maxWidth: '48ch' }}>{t(...VITALS.tagline)}</p>
                <button className="btn accent" onClick={() => go('route/business-setup?check=1')}>{t('Start the vitals check', 'เริ่มตรวจสัญญาณชีพ')}<ArrowRightIcon size={18} weight="bold" /></button>
              </>
            ) : (
              <>
                <div className="score-row">
                  <div className="display score-num"><span aria-hidden="true"><CountUp value={score} /></span><span className="sr">{t(`Vitals score ${score} out of 100`, `คะแนนสัญญาณชีพ ${score} จาก 100`)}</span><span className="score-of" aria-hidden="true">/100</span><span className="score-glow" key={'g' + score} aria-hidden="true" /></div>
                  <div className="projected" data-show={projected !== null && projected.score > score}>
                    <TrendUpIcon size={18} weight="bold" />
                    <span aria-hidden="true"><b className="num"><CountUp value={projected?.score ?? score} duration={350} /></b> {t(`if you fix ${simCount}`, `ถ้าแก้ ${simCount} ข้อ`)}</span>
                  </div>
                </div>
                <p className="muted small" style={{ marginTop: 6 }}><StethoscopeIcon size={15} style={{ verticalAlign: -2, marginRight: 4 }} />{t(...VITALS.score)} · {t(`${checked} of 12 vitals checked`, `ตรวจแล้ว ${checked} จาก 12 สัญญาณชีพ`)}</p>
                <button className="linkbtn explain-btn" onClick={() => setExplain(true)}><QuestionIcon size={15} style={{ verticalAlign: -2, marginRight: 4 }} />{t('How is this score worked out?', 'คะแนนนี้คิดอย่างไร?')}</button>

                <div className="statusbar mob-only" role="list" aria-label={t('All 12 vitals', 'สัญญาณชีพทั้ง 12')}>
                  {stations.map((s) => (
                    <button key={s.id} role="listitem" className={`seg-${s.status}`} title={`${s.sort_order}. ${t(s.label_en, s.label_th)} · ${statusLabel(s.status, t)}`} onClick={() => go(`route/${s.id}`)} aria-label={`${s.sort_order}. ${t(s.label_en, s.label_th)}: ${statusLabel(s.status, t)}`} />
                  ))}
                </div>
                <div className="legend">
                  {['risk', 'gap', 'ok', 'na', 'idle'].map((k) => counts[k] > 0 && (
                    <span key={k}><i className={`sdot ${k}`} />{counts[k]} {statusLabel(k, t).toLowerCase()}</span>
                  ))}
                </div>

                {exposure[1] > 0 && (
                  <div className="exposure">
                    <div className="amt num">{fmtRange(exposure[0], exposure[1], lang)}</div>
                    <div className="note">{t(`Money at stake from ${plan.length} open issues. Sample figures, pending lawyer review.`, `มูลค่าความเสี่ยงจากเรื่องที่ต้องแก้ ${plan.length} ข้อ ตัวเลขตัวอย่าง รอทนายตรวจสอบ`)}</div>
                  </div>
                )}
                {open[0] && (
                  <button className="next-due" onClick={() => go('calendar')}>
                    <DateBox iso={open[0].date} />
                    <span className="grow">
                      <span className="small muted" style={{ display: 'block' }}>{t('Next due', 'ครบกำหนดถัดไป')} · {dueText(open[0].date, t, lang)}</span>
                      <strong>{t(open[0].en, open[0].th)}</strong>
                    </span>
                    <ArrowRightIcon size={16} />
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        <section className="panel c-vitals">
          <div className="section-head">
            <div>
              <h2 className="h3">{t(`Your ${VITALS.name[0]}`, VITALS.name[1])}</h2>
              <p className="faint">{t('12 checks that keep a Thai business healthy. Pick one to open it.', '12 สัญญาณชีพที่ทำให้ธุรกิจแข็งแรง เลือกเพื่อดูรายละเอียด')}</p>
            </div>
            <button className="linkbtn" onClick={() => go('route')}>{t('See all Business Vitals', 'ดูสัญญาณชีพทั้งหมด')}<ArrowRightIcon size={14} weight="bold" style={{ marginLeft: 4, verticalAlign: -2 }} /></button>
          </div>
          <div className="mob-only"><LineStrip stations={stations} /></div>
          <ol className="vtiles">
            {stations.map((st, i) => {
              const Icon = STATION_ICONS[st.id]
              return (
                <li key={st.id} style={{ '--i': i }}>
                  <button className={`vtile ${st.status}${projected?.per[st.id] > (st.score ?? 0) ? ' boosted' : ''}`} onClick={() => go(`route/${st.id}`)} aria-label={`${st.sort_order}. ${t(st.label_en, st.label_th)}: ${statusLabel(st.status, t)}`}>
                    <span className="vt-top">
                      <span className={`node ${st.status}`}>{st.sort_order}</span>
                      <Icon size={20} className="vt-icon" />
                    </span>
                    <span className="vt-name">{t(...SHORT_LABELS[st.id])}</span>
                    <span className="vt-meta">
                      {st.status === 'na' ? t('Doesn’t apply', 'ไม่เกี่ยวข้อง')
                        : st.answered === 0 ? t(`Not checked · ${minutesFor(st.total)} min`, `ยังไม่ตรวจ · ${minutesFor(st.total)} นาที`)
                          : st.gaps ? t(`${st.gaps} to fix`, `ต้องแก้ ${st.gaps} ข้อ`)
                            : st.answered < st.total ? t(`In progress · ${st.answered} of ${st.total}`, `กำลังตรวจ ${st.answered}/${st.total}`)
                              : t('All clear', 'เรียบร้อย')}
                    </span>
                    {nextStep(st.id) && <span className="vt-next">{t('Next: ', 'ถัดไป: ')}{t(nextStep(st.id).recommended_action_en, nextStep(st.id).recommended_action_th)}</span>}
                    <span className={`vt-bar ${projected?.per[st.id] > (st.score ?? 0) ? 'boost' : ''}`}>
                      <b style={{ '--s': (projected?.per[st.id] ?? st.score ?? 0) / 100 }} />
                      <i style={{ '--s': (st.score ?? 0) / 100 }} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="panel c-photo">
            <Photo src={PHOTO(PHOTOS.today, 900, 900)} alt={t('A fruit seller serving a customer at a Thai market', 'แม่ค้าผลไม้กำลังขายของให้ลูกค้าในตลาด')} />
            {open[0] && (
              <button className="float-card" onClick={() => go('calendar')}>
                <DateBox iso={open[0].date} />
                <span>
                  <span className="small muted" style={{ display: 'block' }}>{t('Next due', 'ครบกำหนดถัดไป')}</span>
                  <strong>{t(open[0].en, open[0].th)}</strong>
                </span>
              </button>
            )}
        </section>
          {/* Fix first, with what-if */}
          <section className="c-fix">
            <div className="section-head">
              <h2 className="h2" tabIndex={-1}>{t('Fix these first', 'แก้เรื่องเหล่านี้ก่อน')}</h2>
              {plan.length > 4 && <button className="linkbtn" onClick={() => go('route')}>{t(`See all ${plan.length}`, `ดูทั้งหมด ${plan.length} ข้อ`)}</button>}
            </div>
            {top.length === 0 ? (
              <div className="panel pad muted">{score === null ? t('Your priorities appear here after the vitals check.', 'เรื่องที่ควรทำก่อนจะแสดงที่นี่หลังการตรวจ') : t('Nothing urgent. Nice work.', 'ไม่มีเรื่องเร่งด่วน เยี่ยมมาก')}</div>
            ) : (
              <div className="panel">
                <p className="faint" style={{ padding: '12px 18px 0' }}>{t('Tick what you plan to fix to preview your new score.', 'ติ๊กเรื่องที่จะแก้ เพื่อดูคะแนนใหม่')}</p>
                <ul className="rows">
                  {top.map((it) => {
                    const Icon = STATION_ICONS[it.station_id]
                    const k = keyOf(it)
                    const svc = SERVICES.find((s) => s.id === it.service_link) || SERVICES.find((s) => s.station === it.station_id)
                    const open = svc && data.cases.find((c) => c.serviceId === svc.id && c.stage < c.steps.length - 1)
                    return (
                      <li key={k} className="fix">
                        <label className="fix-check">
                          <input type="checkbox" checked={!!sim[k]} onChange={(e) => setSim((x) => ({ ...x, [k]: e.target.checked }))} aria-label={t(`Preview fixing: ${it.recommended_action_en}`, `ดูผลถ้าแก้: ${it.recommended_action_th}`)} />
                        </label>
                        <div className="grow">
                          <p className="title">{t(it.recommended_action_en, it.recommended_action_th)}</p>
                          <p className="sub"><Icon size={14} style={{ verticalAlign: -2, marginRight: 4 }} />{t(it.station_label_en, it.station_label_th)} · {it.unsure && <><span className="tag idle">{t('You weren’t sure', 'คุณยังไม่แน่ใจ')}</span>{' · '}</>}<span className={it.priority === 'now' ? 'txt-risk' : 'txt-gap'}>{it.priority === 'now' ? t('Do now', 'ทำทันที') : t('This quarter', 'ไตรมาสนี้')}</span></p>
                          <div className="fix-actions">
                            {open ? <button className="btn sm" onClick={() => go(`cases/${open.id}`)}><BriefcaseIcon size={15} />{t(`In progress · ${open.ref}`, `กำลังดำเนินการ · ${open.ref}`)}</button>
                              : svc && <button className="btn sm" onClick={() => go(`book/${svc.id}?from=${it.station_id}`)}><ScalesIcon size={15} />{t('Have D&A do it', 'ให้ D&A ทำ')}</button>}
                            <button className="btn sm ghost nowrap" onClick={() => {
                              const prev = answers[k]
                              answer(it.station_id, it.question_id, 'yes'); setSim((x) => ({ ...x, [k]: false }))
                              say(t('Marked as fixed', 'ทำเครื่องหมายว่าแก้แล้ว'), { label: t('Undo', 'เลิกทำ'), fn: () => answer(it.station_id, it.question_id, prev) })
                              setTimeout(() => document.querySelector('.c-fix .fix input, .c-fix h2')?.focus(), 60)
                            }}>{t('Mark fixed', 'แก้แล้ว ✓')}</button>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

          </section>

          {/* Calendar */}
          <section className="c-cal">
            <div className="section-head">
              <h2 className="h2">{t('Coming up', 'กำหนดการที่ใกล้ถึง')}</h2>
              <button className="linkbtn" onClick={() => go('calendar')}>{t('Calendar', 'ปฏิทิน')}</button>
            </div>
            <div className="panel">
              <div className="desk-only" style={{ padding: '10px 12px 0' }}>
                <MonthGrid items={open} selected={day} onSelect={(k) => setDay(k)} />
              </div>
              {day && <p className="faint" style={{ padding: '10px 18px 0' }}>{fmtDate(day, lang, { weekday: 'long', day: 'numeric', month: 'long' })} · <button className="linkbtn" onClick={() => setDay(null)}>{t('Show all', 'ดูทั้งหมด')}</button></p>}
              <ul className="rows">
                {upcoming.map((d) => (
                  <li key={d.id}>
                    <Row icon={<DateBox iso={d.date} />} title={t(d.en, d.th)}
                      sub={`${dueText(d.date, t, lang)} · ${t(stationOf(d.station).label_en, stationOf(d.station).label_th)}`} onClick={() => go('calendar')} />
                  </li>
                ))}
              </ul>
              {!line && (
                <div style={{ padding: '0 14px 14px' }}>
                  <div className="notice">
                    <ChatTextIcon size={20} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600 }}>{t('Get reminders on LINE', 'รับการแจ้งเตือนทาง LINE')}</p>
                      <p className="small muted">{t('A weekly summary and a nudge 7 days before each deadline.', 'สรุปรายสัปดาห์ และเตือนก่อนครบกำหนด 7 วัน')}</p>
                      <button className="btn sm" style={{ marginTop: 10 }} onClick={() => setLineOpen(true)}>{t('Connect LINE', 'เชื่อมต่อ LINE')}</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right rail */}
          <section className="c-side">
            <div className="lawyer-card panel">
              <Photo src={PHOTO(PHOTOS.lawyer, 800, 500)} alt={t('A D&A lawyer reviewing documents with a client', 'ทนาย D&A กำลังตรวจเอกสารกับลูกค้า')} className="lawyer-photo" />
              <div className="pad">
                <h2 className="h3">{t('Talk to a lawyer today', 'คุยกับทนายวันนี้')}</h2>
                <p className="small muted" style={{ margin: '4px 0 14px' }}>{t('A D&A lawyer replies within 2 business hours. First 15 minutes free.', 'ทนาย D&A ตอบกลับภายใน 2 ชั่วโมงทำการ คุยฟรี 15 นาทีแรก')}</p>
                <button className="btn accent block" onClick={() => go('book/consult')}><VideoCameraIcon size={18} />{t('Book a call', 'จองเวลาคุย')}</button>
              </div>
            </div>

            <div className="section">
              <div className="section-head"><h2 className="h3">{t('In progress with D&A', 'งานที่ D&A กำลังทำ')}</h2></div>
              <div className="panel">
                {data.cases.length === 0 && <p className="pad small muted">{t('Nothing yet. When you hand something to D&A, you can follow every step here.', 'ยังไม่มีงาน เมื่อคุณส่งงานให้ D&A จะติดตามได้ทุกขั้นตอนที่นี่')}</p>}
                <ul className="rows">
                  {data.cases.map((c) => {
                    const svc = SERVICES.find((s) => s.id === c.serviceId)
                    return (
                      <li key={c.id}>
                        <Row icon={<BriefcaseIcon size={22} />} title={t(svc.en, svc.th)} sub={`${t(...c.steps[c.stage])} · ${t(...c.lawyer)}`}
                          right={c.todo && <span className="tag brand">{t('Needs you', 'รอคุณ')}</span>} onClick={() => go(`cases/${c.id}`)} />
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
            {data.news.length > 0 && <div className="section">
              <div className="section-head"><h2 className="h3">{t('New rules that affect you', 'กฎใหม่ที่กระทบคุณ')}</h2></div>
              <div className="panel">
                <ul className="rows">
                  {data.news.map((n) => (
                    <li key={n.id}>
                      <Row icon={<NewspaperIcon size={22} />} title={t(n.en, n.th)} sub={t(...n.why)} onClick={() => go(`ask?q=${encodeURIComponent(t(n.en, n.th))}`)} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>}
          </section>
        </div>

        <p className="faint" style={{ marginTop: 32, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <InfoIcon size={16} style={{ flex: 'none', marginTop: 2 }} />
          {t('SMEmate gives general guidance, not legal advice. For your specific situation, talk to a D&A lawyer.', 'SMEmate ให้ข้อมูลทั่วไป ไม่ใช่คำปรึกษาทางกฎหมาย หากต้องการคำแนะนำเฉพาะกรณี โปรดปรึกษาทนาย D&A')}
        </p>
      </div>

      {projected !== null && simCount > 0 && (
        <div className="whatif-chip" aria-live="polite">
          <TrendUpIcon size={18} weight="bold" />
          {t(`Your score would be ${projected.score} if you fix ${simCount}`, `คะแนนจะเป็น ${projected.score} ถ้าแก้ ${simCount} ข้อ`)}
        </div>
      )}

      <Sheet open={lineOpen} onClose={() => setLineOpen(false)} label="LINE">
        <h2 className="h2">{t('Connect LINE', 'เชื่อมต่อ LINE')}</h2>
        <p className="muted" style={{ margin: '8px 0 18px' }}>
          {t('Add the SMEmate official account and we’ll send your weekly summary and deadline reminders there. Turn it off any time in Account.', 'เพิ่มบัญชีทางการของ SMEmate แล้วเราจะส่งสรุปรายสัปดาห์และการแจ้งเตือนไปที่นั่น ปิดได้ทุกเมื่อในหน้าบัญชี')}
        </p>
        <div className="line-preview">
          <p className="small" style={{ fontWeight: 600 }}>SMEmate</p>
          <p className="small">{open.length ? `${t('Coming up', 'ใกล้ถึง')}: ${open.slice(0, 2).map((d) => `${t(d.en, d.th)} (${dueText(d.date, t, lang).toLowerCase()})`).join(', ')}. ` : ''}{t(VITALS.score[0], VITALS.score[1])} {score ?? '—'}.</p>
        </div>
        <button className="btn accent block" onClick={() => { setLine(true); setLineOpen(false); say(t('LINE reminders on', 'เปิดการแจ้งเตือน LINE แล้ว')) }}>{t('Add SMEmate on LINE', 'เพิ่มเพื่อน SMEmate ใน LINE')}</button>
      </Sheet>

      <Sheet open={explain} onClose={() => setExplain(false)} label={t('How your score is worked out', 'วิธีคิดคะแนน')}>
        <h2 className="h2">{t('How your score is worked out', 'วิธีคิดคะแนน')}</h2>
        <p className="muted" style={{ margin: '8px 0 14px' }}>
          {t('Each vital gets a score from the questions you answered: “Yes” counts for you, “No” and “Not sure” count against. Your Vitals score is the average of the vitals you’ve checked. Questions you skip, and vitals that don’t apply to you, never lower it.',
            'แต่ละสัญญาณชีพได้คะแนนจากคำถามที่คุณตอบ: “ใช่” ได้คะแนน ส่วน “ไม่ใช่” และ “ไม่แน่ใจ” ไม่ได้คะแนน คะแนนสัญญาณชีพคือค่าเฉลี่ยของสัญญาณชีพที่ตรวจแล้ว คำถามที่ข้าม และสัญญาณชีพที่ไม่เกี่ยวกับธุรกิจคุณ จะไม่ทำให้คะแนนลดลง')}
        </p>
        <ul className="explain-list">
          {stations.map((s) => (
            <li key={s.id}>
              <span className="grow">{s.sort_order}. {t(s.label_en, s.label_th)}</span>
              {s.score !== null ? <b className="num">{s.score}</b> : <StatusTag status={s.status} />}
            </li>
          ))}
        </ul>
        <p className="faint" style={{ marginTop: 12 }}>{t('The money at stake is a sample range per open issue, to be confirmed by a D&A lawyer.', 'มูลค่าความเสี่ยงเป็นช่วงตัวอย่างต่อหนึ่งเรื่อง รอทนาย D&A ยืนยัน')}</p>
      </Sheet>

      {!toured && score !== null && (
        <Tour onDone={() => setToured(true)} steps={[
          { sel: '.c-score', title: t('Your Vitals score', 'คะแนนสัญญาณชีพของคุณ'), body: t('One number for the health of your whole business. Tap “How is this score worked out?” any time.', 'ตัวเลขเดียวที่บอกสุขภาพของธุรกิจทั้งหมด แตะ “คะแนนนี้คิดอย่างไร?” ได้ทุกเมื่อ') },
          { sel: '.c-vitals', title: t('12 Business Vitals', 'สัญญาณชีพธุรกิจ 12 ด้าน'), body: t('Each one is a part of your business. Open one to answer a few questions or see what to fix.', 'แต่ละด้านคือส่วนหนึ่งของธุรกิจ เปิดเพื่อตอบคำถามหรือดูสิ่งที่ต้องแก้') },
          { sel: '.c-fix', title: t('Fix these first', 'แก้เรื่องเหล่านี้ก่อน'), body: t('Your most urgent issues. Tick one to preview your new score, or hand it to a D&A lawyer.', 'เรื่องเร่งด่วนที่สุด ติ๊กเพื่อดูคะแนนใหม่ หรือส่งให้ทนาย D&A ดำเนินการ') },
        ]} />
      )}
    </>
  )
}
