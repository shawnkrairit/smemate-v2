import { STATIONS, getApplicableQuestions } from './data'

// ---------------------------------------------------------------------------
// Profile-aware questions. The shared question bank only filters by entity
// type; here we also use what the owner told us in Setup (staff count,
// industry, revenue, foreign staff) so nobody is asked about things that
// can't apply to them, and "If you have 10+ staff:" style prefixes drop away
// once we already know the answer.
// ---------------------------------------------------------------------------
const STAFF = { just_me: 1, '2_9': 2, '10_49': 10, '50_99': 50, '100_plus': 100, '2_5': 2, '6_20': 6, '21_50': 21, '51_plus': 51 }
const FOOD = ['food_beverage', 'hospitality']

// [english prefix, thai prefix] removed when the condition is known to be true
const PREFIX = {
  'people.q3': ['If you have 10+ employees: ', 'ถ้ามีพนักงานตั้งแต่ 10 คนขึ้นไป '],
  'people.q5': ['If you have 100+ employees: ', 'ถ้ามีพนักงาน 100 คนขึ้นไป '],
  'licensing.q4': ['If you serve food: ', 'ถ้าเป็นกิจการอาหาร '],
  'governance-events.q1': ['For limited companies: ', 'สำหรับบริษัทจำกัด '],
  'business-setup.q2': ['If foreign-owned, ', 'ถ้ามีต่างชาติถือหุ้น '],
  'premises.q3': ['If foreign-owned: ', 'ถ้ามีต่างชาติถือหุ้น '],
  'money-banking.q2': ['For foreign-owned companies: ', 'สำหรับบริษัทที่มีต่างชาติถือหุ้น '],
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const strip = (q, key) => {
  const p = PREFIX[key]
  if (!p) return q
  return {
    ...q,
    question_en: q.question_en.startsWith(p[0]) ? cap(q.question_en.slice(p[0].length)) : q.question_en,
    question_th: q.question_th.startsWith(p[1]) ? q.question_th.slice(p[1].length) : q.question_th,
  }
}

export function questionsFor(stationId, profile) {
  const entity = profile?.entity_type || 'ltd'
  const staff = STAFF[profile?.headcount] ?? null
  const industry = profile?.industry ?? null
  if (stationId === 'foreign-workforce' && profile?.has_foreign_staff === false) return []
  if (stationId === 'people' && staff === 1) return []
  let base = getApplicableQuestions(stationId, entity)
  // A sole owner who employs foreign staff still has foreign-workforce duties.
  if (stationId === 'foreign-workforce' && profile?.has_foreign_staff === true && base.length === 0) {
    base = (STATIONS.find((s) => s.id === stationId)?.questions || []).filter((q) => !(q.applicability || []).length || q.applicability.some((a) => a !== 'sole_prop'))
      .filter((q) => !/capital|ทุน|4:1|BOI|LTR|SMART/i.test(q.question_en))
    if (!base.length) base = STATIONS.find((s) => s.id === stationId)?.questions.slice(0, 2) || []
  }
  return base.flatMap((q) => {
    const key = `${stationId}.${q.id}`
    if (key === 'people.q3') { if (staff !== null && staff < 10) return []; if (staff !== null) return [strip(q, key)] }
    if (key === 'people.q5') { if (staff !== null && staff < 100) return []; if (staff !== null) return [strip(q, key)] }
    if (key === 'licensing.q4') { if (industry && !FOOD.includes(industry)) return []; if (industry) return [strip(q, key)] }
    if (key === 'tax-accounting.q1') {
      if (profile?.revenue === 'under') return []
      if (profile?.revenue === 'over') return [{ ...q, question_en: 'Are you registered for VAT?', question_th: 'คุณจดทะเบียนภาษีมูลค่าเพิ่ม (VAT) แล้วหรือไม่?' }]
    }
    if (PREFIX[key] && ['governance-events.q1', 'business-setup.q2', 'premises.q3', 'money-banking.q2'].includes(key)) return [strip(q, key)]
    return [q]
  })
}

// A question whose wording is still conditional ("If you sell online: ...").
export const isConditional = (q) => /^(If|For)\b/.test(q.question_en)

const isBad = (v) => v === 'no' || v === 'unsure'

// Status per vital: ok / gap (one issue) / risk (two or more) / na / idle.
export function stationHealth(station, answers, profile) {
  const qs = questionsFor(station.id, profile)
  const v = (q) => answers[`${station.id}.${q.id}`]
  const answered = qs.filter((q) => v(q) !== undefined).length
  const yes = qs.filter((q) => v(q) === 'yes').length
  const no = qs.filter((q) => v(q) === 'no').length
  const unsure = qs.filter((q) => v(q) === 'unsure').length
  const na = qs.filter((q) => v(q) === 'na').length
  const bad = no + unsure
  let status = 'idle'
  if (qs.length === 0) status = 'na'
  else if (bad >= 2) status = 'risk'
  else if (bad === 1) status = 'gap'
  else if (yes > 0 && answered === qs.length) status = 'ok' // all clear only once everything is answered
  else if (na > 0 && na === answered && answered === qs.length) status = 'na'
  const score = yes + bad ? Math.round((yes / (yes + bad)) * 100) : null
  return { questions: qs, answered, total: qs.length, status, score, gaps: bad, unsure, yes }
}

// Everything answered "No" or "Not sure", most urgent first.
export function buildPlan(answers, profile) {
  const order = { now: 0, quarter: 1, year: 2 }
  const items = []
  STATIONS.forEach((s) => {
    questionsFor(s.id, profile).forEach((q) => {
      const a = answers[`${s.id}.${q.id}`]
      if (!isBad(a)) return
      items.push({
        station_id: s.id, station_label_en: s.label_en, station_label_th: s.label_th,
        question_id: q.id, question_en: q.question_en, question_th: q.question_th,
        gap_consequence_en: q.gap_consequence_en, gap_consequence_th: q.gap_consequence_th,
        recommended_action_en: q.recommended_action_en, recommended_action_th: q.recommended_action_th,
        service_link: q.service_link, priority: q.priority, unsure: a === 'unsure',
      })
    })
  })
  return items.sort((a, b) => order[a.priority] - order[b.priority])
}

// Vitals score: yes / (yes + no + not sure) per vital, averaged over vitals that
// have at least one answer. Unanswered and "doesn't apply" never count against you.
export function vitalsScore(answers, profile) {
  const per = {}
  STATIONS.forEach((s) => {
    const h = stationHealth(s, answers, profile)
    if (h.score !== null) per[s.id] = h.score
  })
  const vals = Object.values(per)
  return { score: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null, per }
}

// About 25 seconds a question, rounded to whole minutes.
export const minutesFor = (n) => Math.max(1, Math.round((n * 25) / 60))
