// SMEmate 2.0 — prototype data.
// The 12-area questions come from the canonical ../../src/lib/diyStations.js.
// Everything in this file is SAMPLE DATA for the prototype. Money figures,
// deadlines and service timelines must be confirmed by D&A lawyers
// (dejudom-verify-first) before any of it is shown to real users.

import { DIY_STATIONS } from './lib/diyStations.js'

// Thai labels read more naturally with "และ" than "&".
const thFix = (x) => x?.replace(/ใบอนุญาตเฉพาะกิจ/g, 'ใบอนุญาตเฉพาะประเภทธุรกิจ')
export const STATIONS = DIY_STATIONS.map((s) => ({
  ...s,
  label_th: s.label_th.replace(/\s*&\s*/g, ' และ '),
  subtitle_th: thFix(s.subtitle_th),
  questions: s.questions.map((q) => ({ ...q, question_th: thFix(q.question_th) })),
}))

import { ENTITY_TYPES as RAW_ENTITY_TYPES } from './lib/diyStations.js'
export const ENTITY_TYPES = RAW_ENTITY_TYPES.map((e) => (e.id === 'sole_prop' ? { ...e, label_th: 'เจ้าของคนเดียว (ไม่ได้จดบริษัท)' } : e))

export const REVENUES = [
  ['over', 'Over 1.8 million baht a year', 'เกิน 1.8 ล้านบาทต่อปี'],
  ['under', '1.8 million baht or less', 'ไม่เกิน 1.8 ล้านบาทต่อปี'],
  ['unsure', 'Not sure', 'ไม่แน่ใจ'],
]

export {
  PAIN_CHIPS,
  getApplicableQuestions,
  computeStationStatus,
  computeStationScore,
  buildActionPlan,
} from './lib/diyStations.js'

export const SHORT_LABELS = {
  'business-setup': ['Setup', 'จัดตั้ง'],
  licensing: ['Licences', 'ใบอนุญาต'],
  premises: ['Premises', 'สถานที่'],
  people: ['People', 'พนักงาน'],
  'foreign-workforce': ['Visas', 'วีซ่า'],
  'tax-accounting': ['Tax', 'ภาษี'],
  'money-banking': ['Banking', 'การเงิน'],
  contracts: ['Contracts', 'สัญญา'],
  'sales-marketing': ['Sales', 'การขาย'],
  'data-pdpa': ['PDPA', 'PDPA'],
  ip: ['IP', 'ทรัพย์สินฯ'],
  'governance-events': ['Growth', 'เติบโต'],
}

// Indicative exposure per open gap, by priority (THB). SAMPLE — needs verification.
export const EXPOSURE_BY_PRIORITY = {
  now: [40000, 150000],
  quarter: [15000, 60000],
  year: [5000, 20000],
}

export const INDUSTRIES = [
  ['food_beverage', 'Food and beverage', 'อาหารและเครื่องดื่ม'],
  ['retail_trading', 'Retail and trading', 'ค้าปลีกและการค้า'],
  ['manufacturing', 'Manufacturing', 'การผลิต'],
  ['services_professional', 'Professional services', 'บริการวิชาชีพ'],
  ['tech_software', 'Tech and software', 'เทคโนโลยีและซอฟต์แวร์'],
  ['hospitality', 'Hospitality and tourism', 'โรงแรมและท่องเที่ยว'],
  ['healthcare', 'Health and wellness', 'สุขภาพ'],
  ['construction_real_estate', 'Construction and property', 'ก่อสร้างและอสังหาฯ'],
  ['other', 'Something else', 'อื่น ๆ'],
]

export const HEADCOUNTS = [
  ['just_me', 'Just me', 'คนเดียว'],
  ['2_9', '2–9', '2–9 คน'],
  ['10_49', '10–49', '10–49 คน'],
  ['50_99', '50–99', '50–99 คน'],
  ['100_plus', '100 or more', '100 คนขึ้นไป'],
]

const day = (offset) => {
  const d = new Date()
  d.setHours(9, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  return d.toISOString()
}

// Compliance calendar — sample obligations for the demo business.
export const DEADLINES = [
  { id: 'd1', station: 'tax-accounting', date: day(3), en: 'Monthly VAT return', th: 'ยื่นภาษีมูลค่าเพิ่มรายเดือน', who: 'Accountant', serviceId: null, recurring: true, when: 'vat' },
  { id: 'd2', station: 'people', date: day(5), en: 'Social Security contributions', th: 'นำส่งเงินสมทบประกันสังคม', who: 'HR', recurring: true, when: 'staff' },
  { id: 'd3', station: 'tax-accounting', date: day(7), en: 'Withholding tax filings', th: 'ยื่นภาษีหัก ณ ที่จ่าย', who: 'Accountant', recurring: true, when: 'staff' },
  { id: 'd4', station: 'foreign-workforce', date: day(12), en: '90-day report: Tom Becker', th: 'รายงานตัว 90 วัน: Tom Becker', who: 'You', serviceId: 'ninety-day' },
  { id: 'd5', station: 'foreign-workforce', date: day(24), en: 'Work permit renewal: Tom Becker', th: 'ต่ออายุใบอนุญาตทำงาน: Tom Becker', who: 'SMEmate', serviceId: 'wp-renewal' },
  { id: 'd6', station: 'licensing', date: day(38), en: 'Food sale licence renewal', th: 'ต่ออายุใบอนุญาตจำหน่ายอาหาร', who: 'You' },
  { id: 'd7', station: 'premises', date: day(55), en: 'Shop lease renewal notice', th: 'แจ้งต่อสัญญาเช่าร้าน', who: 'You', serviceId: 'contract-review' },
  { id: 'd8', station: 'governance-events', date: day(96), en: 'Annual general meeting', th: 'ประชุมสามัญผู้ถือหุ้นประจำปี', who: 'SMEmate', serviceId: 'annual-filing', when: 'ltd' },
  { id: 'd9', station: 'ip', date: day(140), en: 'Trademark renewal: Baan Som Tam', th: 'ต่ออายุเครื่องหมายการค้า: บ้านส้มตำ', who: 'SMEmate', serviceId: 'tm-filing' },
]

export const SERVICES = [
  { id: 'incorporation', station: 'business-setup', area: 'corporate', en: 'Company incorporation', th: 'จดทะเบียนจัดตั้งบริษัท', time: ['7–14 days', '7–14 วัน'],
    summary: ['We reserve the name, draft the memorandum and articles, run the first meeting and file with DBD.', 'จองชื่อ ร่างหนังสือบริคณห์สนธิและข้อบังคับ จัดประชุมจัดตั้ง และยื่นจดทะเบียนกับกรมพัฒนาธุรกิจการค้า'],
    needs: [['ID cards or passports of shareholders', 'สำเนาบัตรประชาชน/พาสปอร์ตผู้ถือหุ้น'], ['Three proposed company names', 'ชื่อบริษัทที่ต้องการ 3 ชื่อ'], ['Registered office address', 'ที่อยู่สำนักงาน']] },
  { id: 'fba-screening', station: 'business-setup', area: 'corporate', en: 'Foreign business screening', th: 'ตรวจสอบธุรกิจคนต่างด้าว', time: ['3–5 days', '3–5 วัน'],
    summary: ['A written review of whether your activities need a Foreign Business Licence or BOI route.', 'ความเห็นเป็นลายลักษณ์อักษรว่ากิจการต้องขอใบอนุญาตประกอบธุรกิจของคนต่างด้าวหรือใช้สิทธิ BOI หรือไม่'],
    needs: [['Shareholder list', 'บัญชีรายชื่อผู้ถือหุ้น'], ['Description of activities', 'รายละเอียดกิจกรรมทางธุรกิจ']] },
  { id: 'annual-filing', station: 'governance-events', area: 'corporate', en: 'Annual filing and AGM', th: 'ยื่นงบการเงินและประชุมสามัญประจำปี', time: ['5–10 days', '5–10 วัน'],
    summary: ['We prepare AGM notices and minutes and file your shareholder list and financial statements.', 'จัดทำหนังสือเชิญประชุม รายงานการประชุม และยื่นบัญชีผู้ถือหุ้นและงบการเงิน'],
    needs: [['Audited financial statements', 'งบการเงินที่ตรวจสอบแล้ว'], ['Current shareholder list', 'บัญชีผู้ถือหุ้นปัจจุบัน']] },
  { id: 'vat-registration', station: 'tax-accounting', area: 'tax', en: 'VAT registration', th: 'จดทะเบียนภาษีมูลค่าเพิ่ม', time: ['5–7 days', '5–7 วัน'],
    summary: ['Register for VAT when you cross the threshold, including the office inspection visit.', 'จดทะเบียน VAT เมื่อรายได้ถึงเกณฑ์ รวมถึงการเตรียมตรวจสถานประกอบการ'],
    needs: [['Company affidavit', 'หนังสือรับรองบริษัท'], ['Office lease and photos', 'สัญญาเช่าและรูปถ่ายสำนักงาน']] },
  { id: 'work-rules', station: 'people', area: 'labour', en: 'Work rules and employment contracts', th: 'ข้อบังคับการทำงานและสัญญาจ้าง', time: ['10–14 days', '10–14 วัน'],
    summary: ['Bilingual work rules and a contract template that match how your team actually works.', 'ข้อบังคับการทำงานและแบบสัญญาจ้างสองภาษาที่ตรงกับการทำงานจริงของทีม'],
    needs: [['Headcount and roles', 'จำนวนพนักงานและตำแหน่ง'], ['Working hours and leave policy', 'เวลาทำงานและนโยบายการลา']] },
  { id: 'termination', station: 'people', area: 'labour', en: 'Termination advice', th: 'ที่ปรึกษาการเลิกจ้าง', time: ['1–3 days', '1–3 วัน'],
    summary: ['Plan a lawful termination: grounds, notice, severance and the letter.', 'วางแผนเลิกจ้างอย่างถูกกฎหมาย เหตุผล การบอกกล่าว ค่าชดเชย และหนังสือเลิกจ้าง'],
    needs: [['Employment contract', 'สัญญาจ้าง'], ['Warning letters, if any', 'หนังสือเตือน (ถ้ามี)']] },
  { id: 'wp-new', station: 'foreign-workforce', area: 'immigration', en: 'New work permit', th: 'ขอใบอนุญาตทำงานใหม่', time: ['2–4 weeks', '2–4 สัปดาห์'],
    summary: ['Full work permit application for a new foreign hire, with the visa steps that go with it.', 'ยื่นขอใบอนุญาตทำงานสำหรับพนักงานต่างชาติใหม่ พร้อมขั้นตอนวีซ่า'],
    needs: [['Passport copy', 'สำเนาพาสปอร์ต'], ['Degree certificate', 'สำเนาวุฒิการศึกษา'], ['Medical certificate', 'ใบรับรองแพทย์']] },
  { id: 'wp-renewal', station: 'foreign-workforce', area: 'immigration', en: 'Work permit renewal', th: 'ต่ออายุใบอนุญาตทำงาน', time: ['5–10 days', '5–10 วัน'],
    summary: ['Renew a work permit and visa extension together so they stay in sync.', 'ต่อใบอนุญาตทำงานและวีซ่าพร้อมกันให้วันหมดอายุตรงกัน'],
    needs: [['Current work permit', 'ใบอนุญาตทำงานฉบับปัจจุบัน'], ['Company tax filings', 'เอกสารภาษีของบริษัท']] },
  { id: 'ninety-day', station: 'foreign-workforce', area: 'immigration', en: '90-day report', th: 'รายงานตัว 90 วัน', time: ['1 day', '1 วัน'],
    summary: ['We file the 90-day report for you and send the receipt to your vault.', 'ยื่นรายงานตัว 90 วันแทนคุณ และเก็บใบรับไว้ในคลังเอกสาร'],
    needs: [['Passport copy', 'สำเนาพาสปอร์ต'], ['Last 90-day receipt', 'ใบรับรายงานตัวครั้งล่าสุด']] },
  { id: 'contract-review', station: 'contracts', area: 'corporate', en: 'Contract review', th: 'ตรวจสัญญา', time: ['2–3 days', '2–3 วัน'],
    summary: ['A lawyer marks up one contract and explains the risks in plain language.', 'ทนายตรวจและแก้ไขสัญญาหนึ่งฉบับ พร้อมอธิบายความเสี่ยงเป็นภาษาง่าย ๆ'],
    needs: [['The contract (Word or PDF)', 'ไฟล์สัญญา (Word หรือ PDF)']] },
  { id: 'pdpa-pack', station: 'data-pdpa', area: 'corporate', en: 'PDPA starter pack', th: 'ชุดเริ่มต้น PDPA', time: ['7–10 days', '7–10 วัน'],
    summary: ['Privacy notice, consent wording, a record of processing and a breach plan.', 'ประกาศความเป็นส่วนตัว ข้อความขอความยินยอม บันทึกกิจกรรมการประมวลผล และแผนรับมือข้อมูลรั่ว'],
    needs: [['What customer data you collect', 'ข้อมูลลูกค้าที่เก็บ'], ['Systems and vendors you use', 'ระบบและผู้ให้บริการที่ใช้']] },
  { id: 'tm-search', station: 'ip', area: 'ip', en: 'Trademark availability search', th: 'สืบค้นเครื่องหมายการค้า', time: ['2–3 days', '2–3 วัน'],
    summary: ['Check whether your brand is free to register before you invest in it.', 'ตรวจว่าแบรนด์ของคุณจดทะเบียนได้ก่อนลงทุน'],
    needs: [['Logo or word mark', 'โลโก้หรือคำที่ต้องการจด'], ['Goods and services you sell', 'สินค้าและบริการ']] },
  { id: 'tm-filing', station: 'ip', area: 'ip', en: 'Trademark filing', th: 'ยื่นจดเครื่องหมายการค้า', time: ['12–18 months to register', '12–18 เดือนจนจดทะเบียน'],
    summary: ['File your mark with DIP, handle office actions and track it to registration.', 'ยื่นจดกับกรมทรัพย์สินทางปัญญา ตอบคำสั่งนายทะเบียน และติดตามจนได้รับจดทะเบียน'],
    needs: [['Logo file', 'ไฟล์โลโก้'], ['Owner details', 'ข้อมูลเจ้าของ']] },
  { id: 'demand-letter', station: 'governance-events', area: 'disputes', en: 'Demand letter', th: 'หนังสือทวงถาม', time: ['2–3 days', '2–3 วัน'],
    summary: ['A formal letter from a law firm, often enough to get paid without going to court.', 'หนังสือทวงถามจากสำนักงานกฎหมาย มักเพียงพอให้ได้รับชำระโดยไม่ต้องฟ้อง'],
    needs: [['Invoices and contract', 'ใบแจ้งหนี้และสัญญา'], ['Messages with the debtor', 'ข้อความโต้ตอบกับลูกหนี้']] },
  { id: 'legal-opinion', station: 'governance-events', area: 'disputes', en: 'Case assessment', th: 'ประเมินคดี', time: ['5–7 days', '5–7 วัน'],
    summary: ['Strengths, risks, likely costs and timeline before you decide to fight or settle.', 'จุดแข็ง ความเสี่ยง ค่าใช้จ่าย และระยะเวลา ก่อนตัดสินใจสู้คดีหรือเจรจา'],
    needs: [['Timeline of what happened', 'ลำดับเหตุการณ์'], ['Key documents', 'เอกสารสำคัญ']] },
  { id: 'consult', station: null, area: 'general', en: 'Free 15-minute call with a lawyer', th: 'คุยกับทนายฟรี 15 นาที', time: ['Within 2 business hours', 'ภายใน 2 ชั่วโมงทำการ'], free: true,
    summary: ['A free 15-minute video or phone call with a D&A lawyer. If you need more, you get a fixed quote first.', 'วิดีโอคอลหรือโทรคุยกับทนาย D&A ฟรี 15 นาที หากต้องการให้ดำเนินการต่อ จะแจ้งราคาก่อนเสมอ'],
    needs: [['A short description of your question', 'รายละเอียดคำถามโดยย่อ']] },
]

export const AREAS = [
  ['all', 'All', 'ทั้งหมด'],
  ['corporate', 'Corporate', 'บริษัท'],
  ['tax', 'Tax', 'ภาษี'],
  ['labour', 'Labour', 'แรงงาน'],
  ['immigration', 'Immigration', 'ตรวจคนเข้าเมือง'],
  ['ip', 'IP', 'ทรัพย์สินทางปัญญา'],
  ['disputes', 'Disputes', 'ข้อพิพาท'],
]

export const VAULT = [
  { id: 'v1', station: 'business-setup', en: 'Company affidavit', th: 'หนังสือรับรองบริษัท', issued: day(-60), expires: day(120), kind: 'pdf' },
  { id: 'v2', station: 'business-setup', en: 'Memorandum of association', th: 'หนังสือบริคณห์สนธิ', issued: day(-900), expires: null, kind: 'pdf' },
  { id: 'v3', station: 'licensing', en: 'Food sale licence', th: 'ใบอนุญาตจำหน่ายอาหาร', issued: day(-327), expires: day(38), kind: 'image' },
  { id: 'v4', station: 'premises', en: 'Shop lease (Sukhumvit 49)', th: 'สัญญาเช่าร้าน (สุขุมวิท 49)', issued: day(-640), expires: day(85), kind: 'pdf' },
  { id: 'v5', station: 'foreign-workforce', en: 'Work permit: Tom Becker', th: 'ใบอนุญาตทำงาน: Tom Becker', issued: day(-341), expires: day(24), kind: 'image' },
  { id: 'v6', station: 'tax-accounting', en: 'VAT certificate (P.P.20)', th: 'ภ.พ.20', issued: day(-700), expires: null, kind: 'pdf' },
  { id: 'v7', station: 'ip', en: 'Trademark certificate: Baan Som Tam', th: 'หนังสือสำคัญเครื่องหมายการค้า: บ้านส้มตำ', issued: day(-3500), expires: day(140), kind: 'pdf' },
]

export const CASES = [
  { id: 'c1', serviceId: 'wp-renewal', ref: 'SM-24117', lawyer: ['Khun Ploy S.', 'คุณพลอย ส.'], stage: 2, updated: day(-1),
    steps: [['Documents received', 'ได้รับเอกสาร'], ['Filed with Department of Employment', 'ยื่นต่อกรมการจัดหางาน'], ['Officer review', 'เจ้าหน้าที่พิจารณา'], ['Permit collected', 'รับใบอนุญาต']],
    todo: { en: 'Upload signed company tax form', th: 'อัปโหลดแบบภาษีบริษัทที่ลงนามแล้ว' } },
  { id: 'c2', serviceId: 'tm-filing', ref: 'SM-23980', lawyer: ['Khun Arthit K.', 'คุณอาทิตย์ ก.'], stage: 3, updated: day(-9),
    steps: [['Search and advice', 'สืบค้นและให้คำแนะนำ'], ['Application filed', 'ยื่นคำขอ'], ['Examination', 'ตรวจสอบคำขอ'], ['Publication', 'ประกาศโฆษณา'], ['Registered', 'รับจดทะเบียน']],
    todo: null },
]

// Conversations. The advisor team is always there; each case gets a thread with its lawyer.
const at = (days, h = 10, m = 0) => { const x = new Date(); x.setDate(x.getDate() + days); x.setHours(h, m, 0, 0); return x.toISOString() }
export const TEAM_CHAT = {
  id: 'team', name: ['SMEmate advisors', 'ทีมที่ปรึกษา SMEmate'], initials: 'SM',
  role: ['General questions · Dej-Udom & Associates', 'ถามเรื่องทั่วไป · Dej-Udom & Associates'],
}
export const TEAM_WELCOME = (when) => [{
  id: 'tw', from: 'them', at: when,
  text: ['Hi, welcome to SMEmate. This is your line to the D&A advisor team. Ask anything about your business here: we reply within 2 business hours, in Thai or English. For a quick answer any time, try Ask SMEmate.',
    'สวัสดีค่ะ ยินดีต้อนรับสู่ SMEmate ที่นี่คือช่องทางคุยกับทีมที่ปรึกษา D&A ถามเรื่องธุรกิจได้ทุกเรื่อง เราตอบภายใน 2 ชั่วโมงทำการ ทั้งภาษาไทยและอังกฤษ ถ้าอยากได้คำตอบเร็ว ลองถาม SMEmate ได้ตลอดเวลา'],
}]
export const CASE_RECEIVED = (when) => [{
  id: 'cr', from: 'them', at: when,
  text: ['Thanks, we’ve got your request. A lawyer will confirm your call time within 2 business hours. You can send questions or documents here any time.',
    'ได้รับคำขอของคุณแล้วค่ะ ทนายจะยืนยันเวลานัดภายใน 2 ชั่วโมงทำการ ส่งคำถามหรือเอกสารเพิ่มเติมได้ที่นี่ตลอดเวลา'],
}]
export const DEMO_CHATS = {
  team: [
    { id: 't1', from: 'them', at: at(-12, 9, 15), text: ['Hi Khun Nok, welcome to SMEmate. This is your line to the D&A advisor team. Ask us anything here.', 'สวัสดีค่ะคุณนก ยินดีต้อนรับสู่ SMEmate ที่นี่คือช่องทางคุยกับทีมที่ปรึกษา D&A ถามได้ทุกเรื่องค่ะ'] },
    { id: 't2', from: 'me', at: at(-12, 9, 40), text: ['Do I need a separate licence to sell alcohol in the restaurant?', 'ร้านต้องมีใบอนุญาตขายเหล้าแยกไหมคะ'] },
    { id: 't3', from: 'them', at: at(-12, 10, 5), text: ['Yes, generally you need a liquor sale licence from the Excise Department, renewed every year. We can check which type fits your shop on a free 15-minute call.', 'โดยทั่วไปต้องมีใบอนุญาตขายสุราจากกรมสรรพสามิต และต่ออายุทุกปีค่ะ นัดคุยฟรี 15 นาทีเพื่อเช็กว่าร้านคุณต้องใช้ใบประเภทไหนได้เลยค่ะ'] },
  ],
  c1: [
    { id: 'a1', from: 'them', at: at(-3, 14, 10), text: ['Hi Khun Nok, I’m Ploy and I’ll handle your work permit renewal. We filed with the Department of Employment this morning.', 'สวัสดีค่ะคุณนก พลอยจะดูแลการต่อใบอนุญาตทำงานให้นะคะ เช้านี้ยื่นต่อกรมการจัดหางานเรียบร้อยแล้วค่ะ'] },
    { id: 'a2', from: 'me', at: at(-3, 14, 32), text: ['Thank you! How long does it usually take?', 'ขอบคุณค่ะ ปกติใช้เวลานานไหมคะ'] },
    { id: 'a3', from: 'them', at: at(-3, 15, 0), text: ['Usually 5 to 7 working days. I’ll message you as soon as the officer replies.', 'ปกติ 5–7 วันทำการค่ะ เจ้าหน้าที่ตอบเมื่อไรจะแจ้งทันทีค่ะ'] },
    { id: 'a4', from: 'them', at: at(-1, 11, 20), text: ['The officer asked for the company’s signed tax form (ภ.ง.ด.50). Could you upload it here or in the case page? Then we can finish this week.', 'เจ้าหน้าที่ขอแบบ ภ.ง.ด.50 ที่ลงนามแล้วค่ะ อัปโหลดที่นี่หรือในหน้างานได้เลย แล้วเราจะปิดงานได้ภายในสัปดาห์นี้ค่ะ'] },
  ],
  c2: [
    { id: 'b1', from: 'them', at: at(-10, 10, 0), text: ['Good news: your trademark passed examination and will be published for opposition.', 'ข่าวดีค่ะ เครื่องหมายการค้าผ่านการตรวจสอบแล้ว และจะประกาศโฆษณาเพื่อให้คัดค้านค่ะ'] },
    { id: 'b2', from: 'them', at: at(-9, 16, 30), text: ['Here’s the publication notice for your records.', 'แนบประกาศโฆษณาไว้ให้เก็บเป็นหลักฐานค่ะ'], file: { name: 'TM-publication-notice.pdf', kind: 'pdf' } },
    { id: 'b3', from: 'me', at: at(-9, 17, 5), text: ['Great, thank you Khun Arthit!', 'เยี่ยมเลย ขอบคุณค่ะคุณอาทิตย์'] },
  ],
}
export const DEMO_READ = { team: at(-11), c2: at(-9, 18) }

export const NEWS = [
  { id: 'n1', station: 'data-pdpa', date: day(-2), en: 'New PDPA guidance on CCTV in shops', th: 'แนวปฏิบัติ PDPA ใหม่เรื่องกล้องวงจรปิดในร้านค้า',
    why: ['You run a shop with customers on camera.', 'ร้านของคุณมีกล้องที่บันทึกภาพลูกค้า'], whyAll: ['Applies if cameras record customers or staff.', 'เกี่ยวข้องหากกล้องบันทึกภาพลูกค้าหรือพนักงาน'] },
  { id: 'n2', station: 'foreign-workforce', date: day(-6), en: 'Work permit fees updated for 2027', th: 'ปรับค่าธรรมเนียมใบอนุญาตทำงานปี 2570',
    why: ['You employ one foreign staff member.', 'คุณมีพนักงานต่างชาติ 1 คน'], whyAll: ['You said you employ foreign staff.', 'คุณระบุว่ามีพนักงานต่างชาติ'], when: 'foreign' },
]

// Demo business so the prototype can be explored without doing the full check-up.
export const DEMO_PROFILE = {
  company: 'Baan Som Tam Co., Ltd.',
  company_th: 'บริษัท บ้านส้มตำ จำกัด',
  revenue: 'over',
  regNo: '0105565012345',
  owner: 'Nok',
  entity_type: 'ltd',
  industry: 'food_beverage',
  headcount: '10_49',
  foreign_owned: false,
  has_foreign_staff: true,
}

export const DEMO_ANSWERS = {
  'business-setup.q1': 'yes', 'business-setup.q3': 'yes', 'business-setup.q4': 'no',
  'licensing.q1': 'yes', 'licensing.q2': 'no',
  'premises.q1': 'yes', 'premises.q2': 'yes',
  'people.q1': 'no', 'people.q2': 'no', 'people.q3': 'yes',
  'foreign-workforce.q1': 'yes', 'foreign-workforce.q2': 'no',
  'tax-accounting.q1': 'yes', 'tax-accounting.q2': 'yes', 'tax-accounting.q3': 'no',
  'money-banking.q1': 'yes', 'money-banking.q2': 'yes',
  'contracts.q1': 'no', 'contracts.q2': 'yes',
  'data-pdpa.q1': 'no', 'data-pdpa.q2': 'no',
  'ip.q1': 'yes',
}

export const CHAT_SUGGESTIONS = [
  ['Do I need to register for VAT?', 'ต้องจด VAT หรือยัง?'],
  ['How do I hire a foreign chef?', 'จ้างเชฟต่างชาติต้องทำอย่างไร?'],
  ['A customer is refusing to pay', 'ลูกค้าไม่ยอมจ่ายเงิน'],
]

// ---------------------------------------------------------------------------
// Brand name for the 12-area health check. Change it here and it changes everywhere.
// ---------------------------------------------------------------------------
export const VITALS = {
  name: ['Business Vitals', 'สัญญาณชีพธุรกิจ'],
  short: ['Vitals', 'สัญญาณชีพ'],
  check: ['Vitals check', 'ตรวจสัญญาณชีพ'],
  score: ['Vitals score', 'คะแนนสัญญาณชีพ'],
  tagline: ['A 10-minute health check for your whole business: 12 vital signs, from set-up to growth.', 'ตรวจสุขภาพธุรกิจทั้งระบบใน 10 นาที: 12 สัญญาณชีพ ตั้งแต่เริ่มต้นจนเติบโต'],
}

// Photography: Unsplash (free to use under the Unsplash License). Swap for
// D&A's own client photography before launch.
const u = (id, w = 1200, h = 800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`
export const PHOTO = (id, w, h) => u(id, w, h)
export const PHOTOS = {
  welcome: '1733758036781-91f32a366982',
  today: '1695654686808-8e90bd2c6923',
  lawyer: '1758518730327-98070967caab',
  handshake: '1686771416282-3888ddaf249b',
  wok: '1552538962-40822613a09d',
  market: '1747396108528-682b02327818',
}
export const AREA_PHOTOS = {
  'business-setup': '1753711605769-a013e4561781',
  licensing: '1552912470-ee2e96439539',
  premises: '1740745137879-fd529d86f83c',
  people: '1763272594094-946e5be3ccbe',
  'foreign-workforce': '1556742393-d75f468bfcb0',
  'tax-accounting': '1775163024488-e88e4a71179f',
  'money-banking': '1695654686808-8e90bd2c6923',
  contracts: '1450101499163-c8848c66ca85',
  'sales-marketing': '1747396108528-682b02327818',
  'data-pdpa': '1507914372368-b2b085b925a1',
  ip: '1765341448670-aa02ecbddcc3',
  'governance-events': '1686771416282-3888ddaf249b',
}
export const AREA_PHOTO_BY_PRACTICE = {
  corporate: '1450101499163-c8848c66ca85',
  tax: '1775163024488-e88e4a71179f',
  labour: '1763272594094-946e5be3ccbe',
  immigration: '1556742393-d75f468bfcb0',
  ip: '1765341448670-aa02ecbddcc3',
  disputes: '1758518730327-98070967caab',
  general: '1686771416282-3888ddaf249b',
}
