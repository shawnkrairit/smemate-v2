/**
 * SMEmate DIY — canonical 12-station data
 *
 * Single source of truth for the DIY self-assessment app. All UI, scoring,
 * action plan, and AI prompts read from here. Non-devs can edit this file
 * without touching React.
 *
 * Framework version: v2 (council-revised 2026-04-29).
 * Replaces the original lawyer-shelf taxonomy. See memory/smemate_12_stations.md.
 *
 * Question authoring rules:
 *  - Every question must produce a clean Yes / No / N/A answer.
 *  - "Yes" = compliant on this point. "No" = gap. "N/A" = doesn't apply.
 *  - gap_consequence_* explains WHY the gap matters, in plain language.
 *  - recommended_action_* is the next concrete step the SME owner can take.
 *  - service_link is the SMEmate service slug to route a warm lead to (placeholder OK).
 *  - applicability gates which entity types see the question. Empty array = everyone.
 */

// ----------------------------------------------------------------------------
// Entity types — used to gate which questions and stations apply
// ----------------------------------------------------------------------------
export const ENTITY_TYPES = [
  { id: 'sole_prop',   label_en: 'Sole proprietor / freelancer', label_th: 'บุคคลธรรมดา / ฟรีแลนซ์' },
  { id: 'partnership', label_en: 'Registered partnership',        label_th: 'ห้างหุ้นส่วนจดทะเบียน' },
  { id: 'ltd',         label_en: 'Thai limited company',          label_th: 'บริษัทจำกัด' },
  { id: 'ltd_foreign', label_en: 'Foreign-owned Thai company',    label_th: 'บริษัทที่มีต่างชาติถือหุ้น' },
  { id: 'branch',      label_en: 'Branch / representative office',label_th: 'สาขา / สำนักงานผู้แทน' },
];

// ----------------------------------------------------------------------------
// Pain-first entry chips — "What's bothering you today?"
// Council Devil's Advocate + End-User: do not lead with the wheel; lead with pain.
// ----------------------------------------------------------------------------
export const PAIN_CHIPS = [
  { id: 'inspected',     label_en: 'I just got inspected',         label_th: 'ฉันโดนเจ้าหน้าที่ตรวจ',           routes_to: ['licensing', 'tax-accounting'] },
  { id: 'hire_foreigner',label_en: 'I am hiring a foreigner',      label_th: 'ฉันจะจ้างต่างชาติ',                routes_to: ['foreign-workforce'] },
  { id: 'signed_lease',  label_en: 'I just signed a lease',        label_th: 'ฉันเพิ่งเซ็นสัญญาเช่า',             routes_to: ['premises'] },
  { id: 'raising_money', label_en: 'I am raising money',           label_th: 'ฉันกำลังระดมทุน',                  routes_to: ['governance-events', 'contracts'] },
  { id: 'partner_fight', label_en: 'My partner and I are fighting',label_th: 'ฉันมีเรื่องกับหุ้นส่วน',              routes_to: ['governance-events', 'contracts'] },
  { id: 'trademark',     label_en: 'I want to file a trademark',   label_th: 'ฉันอยากจดเครื่องหมายการค้า',       routes_to: ['ip'] },
  { id: 'fire_someone',  label_en: 'I need to fire someone',       label_th: 'ฉันต้องเลิกจ้างพนักงาน',             routes_to: ['people'] },
  { id: 'tax_called',    label_en: 'A tax officer called me',      label_th: 'เจ้าหน้าที่สรรพากรโทรมา',           routes_to: ['tax-accounting'] },
  { id: 'customer_hurt', label_en: 'A customer got hurt / complained', label_th: 'ลูกค้าได้รับบาดเจ็บ / ร้องเรียน', routes_to: ['sales-marketing', 'governance-events'] },
  { id: 'data_breach',   label_en: 'I think we had a data leak',   label_th: 'ฉันคิดว่าข้อมูลรั่ว',                 routes_to: ['data-pdpa'] },
  { id: 'all',           label_en: "I don't know what I don't know — show me everything", label_th: 'ไม่รู้ว่าตัวเองพลาดอะไรบ้าง — แสดงทุกสถานี', routes_to: ['__all__'] },
];

// ----------------------------------------------------------------------------
// Onboarding questions — 6 questions before the diagnostic
// ----------------------------------------------------------------------------
export const ONBOARDING_QUESTIONS = [
  { id: 'entity_type',    type: 'single',   question_en: 'What kind of business do you run?',           question_th: 'ธุรกิจของคุณเป็นแบบใด?',                        options: 'ENTITY_TYPES' },
  { id: 'industry',       type: 'single',   question_en: 'Which industry best describes you?',          question_th: 'อุตสาหกรรมของคุณคือ?',                          options: ['food_beverage','retail_trading','manufacturing','services_professional','tech_software','hospitality','healthcare','construction_real_estate','other'] },
  { id: 'foreign_owned',  type: 'yes_no',   question_en: 'Is any part of your business foreign-owned?', question_th: 'มีต่างชาติถือหุ้นหรือเป็นเจ้าของบางส่วนหรือไม่?' },
  { id: 'headcount',      type: 'single',   question_en: 'How many people work in your business?',      question_th: 'มีพนักงานกี่คน?',                              options: ['just_me','2_5','6_20','21_50','51_plus'] },
  { id: 'has_foreign_staff', type: 'yes_no', question_en: 'Do you employ any foreign staff?',           question_th: 'มีพนักงานต่างชาติหรือไม่?' },
  { id: 'revenue_band',   type: 'single',   question_en: 'Roughly what was your last 12 months of revenue?', question_th: 'รายได้ 12 เดือนที่ผ่านมาประมาณเท่าใด?',     options: ['under_1_8m','1_8m_to_10m','10m_to_50m','50m_to_200m','over_200m'] },
];

// ----------------------------------------------------------------------------
// The 12 stations
// ----------------------------------------------------------------------------
export const DIY_STATIONS = [
  // ==========================================================================
  // 1. Business Setup & Entity
  // ==========================================================================
  {
    id: 'business-setup',
    sort_order: 1,
    label_en: 'Business Setup & Entity',
    label_th: 'เริ่มต้นธุรกิจ & นิติบุคคล',
    subtitle_en: 'Are you legally set up to operate?',
    subtitle_th: 'จดทะเบียนถูกต้องและพร้อมดำเนินกิจการหรือยัง?',
    description_en: 'Sole proprietorship, partnership, limited company, branch, or representative office — and any foreign-business screening you need under the Foreign Business Act.',
    description_th: 'บุคคลธรรมดา ห้างหุ้นส่วน บริษัทจำกัด สาขา หรือสำนักงานผู้แทน และการตรวจสอบภายใต้พระราชบัญญัติการประกอบธุรกิจของคนต่างด้าว',
    icon: 'building',
    color: '#062644',
    legal_authorities: [
      'Civil and Commercial Code Books III–IV',
      'Foreign Business Act B.E. 2542 (1999)',
      'Investment Promotion Act B.E. 2520 (BOI)',
      'Commercial Registration Act B.E. 2499 (ทะเบียนพาณิชย์)',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Is your business legally registered (DBD limited company, registered partnership, or ทะเบียนพาณิชย์ for sole prop)?',
        question_th: 'ธุรกิจของคุณจดทะเบียนถูกต้องแล้วหรือไม่ (บริษัทจำกัด ห้างหุ้นส่วนจดทะเบียน หรือทะเบียนพาณิชย์)?',
        gap_consequence_en: 'Operating without registration exposes you to back-taxes, contracts that may not be enforceable, inability to open a corporate bank account, and personal liability.',
        gap_consequence_th: 'การดำเนินกิจการโดยไม่จดทะเบียนเสี่ยงต่อภาษีย้อนหลัง สัญญาบังคับใช้ไม่ได้ เปิดบัญชีบริษัทไม่ได้ และเจ้าของรับผิดเป็นการส่วนตัว',
        recommended_action_en: 'Register the right entity for your situation. Sole prop is fastest; Ltd is needed for funding and limited liability.',
        recommended_action_th: 'จดทะเบียนนิติบุคคลให้เหมาะกับสถานการณ์ บุคคลธรรมดาเร็วที่สุด แต่บริษัทจำกัดจำเป็นสำหรับการระดมทุนและจำกัดความรับผิด',
        service_link: 'business-setup-registration', priority: 'now' },
      { id: 'q2', applicability: ['ltd_foreign', 'branch'], question_en: "If foreign-owned, have you confirmed your activities don't fall under FBA List 1 / 2 / 3 restrictions?",
        question_th: 'ถ้ามีต่างชาติถือหุ้น คุณได้ตรวจแล้วว่ากิจกรรมไม่อยู่ในบัญชี 1/2/3 ของ พ.ร.บ. การประกอบธุรกิจของคนต่างด้าว?',
        gap_consequence_en: 'Operating restricted activities without a Foreign Business License is a criminal offence — fines up to THB 1M, imprisonment, and forced wind-up.',
        gap_consequence_th: 'การประกอบธุรกิจต้องห้ามโดยไม่มีใบอนุญาตเป็นความผิดอาญา ปรับสูงสุด 1 ล้านบาท จำคุก และต้องเลิกกิจการ',
        recommended_action_en: 'Get an FBA screening review. If restricted, apply for a Foreign Business License or restructure (BOI promotion can override List 2/3).',
        recommended_action_th: 'ขอรับการตรวจสอบ FBA หากเข้าข่ายต้องห้าม ต้องขอใบอนุญาตประกอบธุรกิจของคนต่างด้าว หรือปรับโครงสร้าง (BOI ยกเว้นบัญชี 2/3 ได้)',
        service_link: 'fba-screening', priority: 'now' },
      { id: 'q3', applicability: ['ltd', 'ltd_foreign', 'partnership'], question_en: 'Are your registered objects (วัตถุประสงค์) accurate for what you actually do today?',
        question_th: 'วัตถุประสงค์ที่จดทะเบียนตรงกับธุรกิจที่ทำจริงในปัจจุบันหรือไม่?',
        gap_consequence_en: 'Acting outside registered objects can void contracts, trigger DBD penalties, and is a red flag for tax audits and due diligence.',
        gap_consequence_th: 'ทำธุรกิจนอกวัตถุประสงค์ทำให้สัญญาเป็นโมฆะ ถูก DBD ลงโทษ และเป็นจุดเสี่ยงตรวจสอบภาษีและตรวจสอบกิจการ',
        recommended_action_en: 'File an amendment of objects with DBD and update the company affidavit (หนังสือรับรอง).',
        recommended_action_th: 'จดทะเบียนแก้ไขวัตถุประสงค์ที่ DBD และปรับปรุงหนังสือรับรอง',
        service_link: 'objects-amendment', priority: 'quarter' },
      { id: 'q4', applicability: ['ltd', 'ltd_foreign'], question_en: 'When you change directors, capital, or address — are filings made within 14 days?',
        question_th: 'เมื่อเปลี่ยนกรรมการ ทุนจดทะเบียน หรือที่อยู่ ได้ยื่นเปลี่ยนแปลงภายใน 14 วันหรือไม่?',
        gap_consequence_en: 'Late filings carry per-day fines and create gaps between your real situation and the company affidavit — counterparties stop trusting your documents.',
        gap_consequence_th: 'ยื่นล่าช้าถูกปรับรายวัน และทำให้ข้อมูลจริงไม่ตรงกับหนังสือรับรอง คู่สัญญาไม่ไว้วางใจเอกสาร',
        recommended_action_en: 'Set a 14-day filing reminder for every change. Outsource to a corporate secretarial provider if you do this often.',
        recommended_action_th: 'ตั้งการแจ้งเตือน 14 วันสำหรับทุกการเปลี่ยนแปลง หรือใช้บริการเลขานุการบริษัท',
        service_link: 'corporate-secretarial', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 2. Licensing & Permits
  // ==========================================================================
  {
    id: 'licensing',
    sort_order: 2,
    label_en: 'Licensing & Permits',
    label_th: 'ใบอนุญาตประกอบกิจการ',
    subtitle_en: 'Do you have every sector license you need?',
    subtitle_th: 'มีใบอนุญาตเฉพาะกิจครบถ้วนหรือไม่?',
    description_en: 'Industry-specific licenses — FDA for food/drug/cosmetics, factory licenses, hotel, tourism, fuel, telecom, excise, TISI standards, and local shop licenses.',
    description_th: 'ใบอนุญาตเฉพาะอุตสาหกรรม เช่น อย. โรงงาน โรงแรม นำเที่ยว เชื้อเพลิง โทรคมนาคม สรรพสามิต มอก. และใบอนุญาตท้องถิ่น',
    icon: 'shield',
    color: '#3b82f6',
    legal_authorities: [
      'Food Act B.E. 2522 / Drug Act B.E. 2510 / Cosmetics Act B.E. 2558',
      'Factory Act B.E. 2535 (Type 1/2/3)',
      'Hotel Act B.E. 2547',
      'Tourism Business and Guide Act B.E. 2551',
      'Excise Tax Act B.E. 2560',
      'Public Health Act B.E. 2535 (food shops)',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Do you hold every sector license your business actually requires (FDA, Factory, Hotel, Tourism, DOEB, NBTC, Excise, TISI as relevant)?',
        question_th: 'คุณมีใบอนุญาตเฉพาะกิจครบทุกใบที่ธุรกิจต้องใช้หรือไม่ (อย. โรงงาน โรงแรม นำเที่ยว เชื้อเพลิง กสทช. สรรพสามิต มอก. ตามที่เกี่ยวข้อง)?',
        gap_consequence_en: 'Operating without a required license is a criminal offence in most regimes — fines, business closure orders, and the principal can be jailed in serious cases.',
        gap_consequence_th: 'การประกอบกิจการโดยไม่มีใบอนุญาตเป็นความผิดอาญา มีโทษปรับ ปิดกิจการ และเจ้าของอาจถูกจำคุก',
        recommended_action_en: 'Run a sector license audit for your specific business. Many licenses have a 30–90 day processing time, so start early.',
        recommended_action_th: 'ตรวจสอบใบอนุญาตที่จำเป็นสำหรับธุรกิจของคุณ ใบอนุญาตหลายฉบับใช้เวลา 30–90 วัน ควรเริ่มล่วงหน้า',
        service_link: 'licensing-audit', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'Are all your licenses current — none expired, and none expiring in the next 90 days?',
        question_th: 'ใบอนุญาตทั้งหมดยังไม่หมดอายุ และไม่มีใบใดหมดอายุใน 90 วันข้างหน้าใช่หรือไม่?',
        gap_consequence_en: 'An expired license is treated the same as no license — same penalties. License renewals are slow; missing one means a hard stop on operations.',
        gap_consequence_th: 'ใบอนุญาตหมดอายุถือเสมือนไม่มีใบอนุญาต โทษเท่ากัน และการต่อใช้เวลานาน ทำให้ธุรกิจต้องหยุดดำเนินการ',
        recommended_action_en: 'Build a license renewal calendar with 90/60/30-day reminders for each license.',
        recommended_action_th: 'จัดทำปฏิทินต่ออายุใบอนุญาต พร้อมแจ้งเตือน 90/60/30 วันก่อนหมดอายุ',
        service_link: 'license-renewal', priority: 'now' },
      { id: 'q3', applicability: [], question_en: 'For brick-and-mortar businesses: do you have a local shop license (ทะเบียนพาณิชย์ at the District Office or BMA)?',
        question_th: 'สำหรับร้านมีหน้าร้าน คุณได้จดทะเบียนพาณิชย์ที่เขตหรือ กทม. แล้วหรือไม่?',
        gap_consequence_en: 'Without local commercial registration the District inspector can fine and shut you down. Most landlords also require this for the lease.',
        gap_consequence_th: 'หากไม่จดทะเบียนพาณิชย์ระดับท้องที่ เจ้าหน้าที่เขตปรับและสั่งปิดได้ และเจ้าของอาคารส่วนใหญ่กำหนดให้มีก่อนเช่า',
        recommended_action_en: 'File ทะเบียนพาณิชย์ at the District Office (เขต) where the shop is located.',
        recommended_action_th: 'ยื่นจดทะเบียนพาณิชย์ที่สำนักงานเขตที่ร้านตั้งอยู่',
        service_link: 'commercial-registration', priority: 'quarter' },
      { id: 'q4', applicability: [], question_en: 'If you serve food: do you have a food shop license under the Public Health Act?',
        question_th: 'ถ้าเป็นกิจการอาหาร คุณมีใบอนุญาตจำหน่ายอาหารตาม พ.ร.บ. การสาธารณสุขหรือไม่?',
        gap_consequence_en: 'Health inspectors can shut down food operations on the spot. License is also required for delivery platforms and event catering.',
        gap_consequence_th: 'เจ้าหน้าที่อนามัยสั่งปิดได้ทันที และแพลตฟอร์มเดลิเวอรี่/รับจัดเลี้ยงต้องการใบอนุญาตนี้',
        recommended_action_en: 'Apply at the local Health Office (Sanitation Section) of your District / municipality.',
        recommended_action_th: 'ยื่นขอที่ฝ่ายอนามัยของสำนักงานเขต / เทศบาล',
        service_link: 'food-shop-license', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 3. Premises & Lease
  // ==========================================================================
  {
    id: 'premises',
    sort_order: 3,
    label_en: 'Premises & Lease',
    label_th: 'สถานประกอบการ & สัญญาเช่า',
    subtitle_en: 'Is your physical space legally secured?',
    subtitle_th: 'สถานที่ทำธุรกิจปลอดภัยทางกฎหมายหรือไม่?',
    description_en: 'Lease, building permits, change-of-use, signage tax, foreign land restrictions, and zoning — the legal layer under your shop, office, factory, or warehouse.',
    description_th: 'สัญญาเช่า ใบอนุญาตก่อสร้าง การเปลี่ยนการใช้อาคาร ภาษีป้าย ข้อจำกัดที่ดินสำหรับชาวต่างชาติ และผังเมือง',
    icon: 'home',
    color: '#f08b39',
    legal_authorities: [
      'Civil and Commercial Code §537–§571 (lease)',
      'Land Code B.E. 2497',
      'Building Control Act B.E. 2522',
      'Town Planning Act B.E. 2562',
      'Signboard Tax Act B.E. 2510',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Do you have a written lease (not a verbal arrangement) for your premises?',
        question_th: 'คุณมีสัญญาเช่าเป็นลายลักษณ์อักษร (ไม่ใช่ปากเปล่า) สำหรับสถานที่ใช่หรือไม่?',
        gap_consequence_en: 'Verbal leases over 3 years are unenforceable under §538 CCC. Without a written lease, the landlord can evict you with little notice and you have no defence.',
        gap_consequence_th: 'สัญญาเช่าด้วยวาจาเกิน 3 ปีไม่มีผลตาม ป.พ.พ. มาตรา 538 หากไม่มีลายลักษณ์อักษร เจ้าของอาคารบอกเลิกได้ง่าย ผู้เช่าไม่มีหลักฐานต่อสู้',
        recommended_action_en: 'Get a written lease signed by both parties before paying any deposit or moving in.',
        recommended_action_th: 'ทำสัญญาเช่าลายลักษณ์อักษรลงนามทั้งสองฝ่ายก่อนวางมัดจำหรือเข้าใช้พื้นที่',
        service_link: 'lease-review', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'If your lease term is 3+ years, is it registered at the Land Office?',
        question_th: 'ถ้าสัญญาเช่ามีระยะเวลา 3 ปีขึ้นไป ได้จดทะเบียนการเช่าที่กรมที่ดินหรือไม่?',
        gap_consequence_en: 'Unregistered leases over 3 years are enforceable for only 3 years (§538 CCC). If the property is sold, the new owner can ignore your remaining term.',
        gap_consequence_th: 'สัญญาเช่าเกิน 3 ปีที่ไม่จดทะเบียน บังคับได้เพียง 3 ปี (ม. 538) หากทรัพย์ถูกขาย เจ้าของใหม่ไม่ผูกพันส่วนที่เหลือ',
        recommended_action_en: 'Register the lease at the Land Office (cost ~1% of total rent over the term) for full enforceability.',
        recommended_action_th: 'จดทะเบียนการเช่าที่กรมที่ดิน (ค่าธรรมเนียมประมาณ 1% ของค่าเช่ารวม) เพื่อให้บังคับได้เต็มระยะ',
        service_link: 'lease-registration', priority: 'quarter' },
      { id: 'q3', applicability: ['ltd_foreign', 'branch'], question_en: 'If foreign-owned: do you understand the foreign-ownership restrictions on Thai land under the Land Code?',
        question_th: 'ถ้ามีต่างชาติถือหุ้น คุณเข้าใจข้อจำกัดการถือครองที่ดินของชาวต่างชาติตามประมวลกฎหมายที่ดินหรือไม่?',
        gap_consequence_en: 'Foreigners and majority-foreign companies generally cannot own land in Thailand. Holding land via a Thai nominee is a criminal offence under §96 bis of the Land Code.',
        gap_consequence_th: 'ชาวต่างชาติและบริษัทที่มีต่างชาติถือหุ้นข้างมากโดยทั่วไปถือครองที่ดินไม่ได้ การใช้คนไทยเป็นนอมินีถือครองที่ดินเป็นความผิดอาญาตามมาตรา 96 ทวิ',
        recommended_action_en: 'Use long lease (up to 30 years) instead of buying. Or set up an eligible structure (BOI promotion or 50%+ Thai-owned with verified Thai shareholders).',
        recommended_action_th: 'ใช้สัญญาเช่าระยะยาว (สูงสุด 30 ปี) แทนการซื้อ หรือตั้งโครงสร้างที่มีคนไทยถือเกิน 50% ที่ตรวจสอบได้ หรือใช้สิทธิ BOI',
        service_link: 'land-structure-advice', priority: 'now' },
      { id: 'q4', applicability: [], question_en: 'If you modified the space (added a kitchen, changed it from residential to commercial), do you have a building / change-of-use permit?',
        question_th: 'ถ้าคุณดัดแปลงสถานที่ (เพิ่มครัว เปลี่ยนจากที่อยู่อาศัยเป็นพาณิชย์) มีใบอนุญาตก่อสร้าง / เปลี่ยนการใช้อาคารหรือไม่?',
        gap_consequence_en: 'Unpermitted modifications can be ordered torn down at your expense, and your business license / fire insurance can be voided.',
        gap_consequence_th: 'การดัดแปลงโดยไม่ได้รับอนุญาตอาจถูกสั่งให้รื้อถอนโดยผู้ประกอบการรับผิดชอบ และใบอนุญาตธุรกิจ/ประกันอัคคีภัยอาจเป็นโมฆะ',
        recommended_action_en: 'File for retroactive permits at the local Building Control Office, or budget to reverse the modification.',
        recommended_action_th: 'ยื่นขออนุญาตย้อนหลังที่ฝ่ายควบคุมอาคารท้องถิ่น หรือรื้อถอนกลับสภาพเดิม',
        service_link: 'building-permit', priority: 'quarter' },
      { id: 'q5', applicability: [], question_en: 'Have you paid signage tax (ภาษีป้าย) for any signs over 1 sq.m?',
        question_th: 'คุณได้ชำระภาษีป้ายสำหรับป้ายขนาดเกิน 1 ตร.ม. แล้วหรือไม่?',
        gap_consequence_en: 'Signage tax is annual. Unpaid tax accrues 2% monthly surcharge and the local authority can remove the sign.',
        gap_consequence_th: 'ภาษีป้ายเสียเป็นรายปี หากค้างชำระคิดเพิ่ม 2% ต่อเดือน และท้องถิ่นสามารถถอดป้ายได้',
        recommended_action_en: 'Register and pay annual signage tax at the local District / municipality office.',
        recommended_action_th: 'ยื่นและชำระภาษีป้ายประจำปีที่สำนักงานเขต / เทศบาล',
        service_link: 'signage-tax', priority: 'year' },
    ],
  },

  // ==========================================================================
  // 4. People & Employment
  // ==========================================================================
  {
    id: 'people',
    sort_order: 4,
    label_en: 'People & Employment',
    label_th: 'พนักงาน & แรงงานไทย',
    subtitle_en: 'Are you compliant from employee #1?',
    subtitle_th: 'คุณปฏิบัติถูกต้องตั้งแต่พนักงานคนแรกหรือไม่?',
    description_en: 'Labour Protection Act, Social Security, Provident Fund, Workmen\'s Compensation, work rules, termination, and severance.',
    description_th: 'พ.ร.บ. คุ้มครองแรงงาน ประกันสังคม กองทุนสำรองเลี้ยงชีพ เงินทดแทน ข้อบังคับการทำงาน การเลิกจ้างและค่าชดเชย',
    icon: 'users',
    color: '#7c3aed',
    legal_authorities: [
      'Labour Protection Act B.E. 2541 (and 2562 / 2566 amendments)',
      'Social Security Act B.E. 2533',
      'Workmen\'s Compensation Act B.E. 2537',
      'Provident Fund Act B.E. 2530',
      'Skill Development Promotion Act B.E. 2545',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Are all employees registered with Social Security (SSO) within 30 days of hire?',
        question_th: 'พนักงานทุกคนได้ขึ้นทะเบียนประกันสังคมภายใน 30 วันนับแต่วันเริ่มงานหรือไม่?',
        gap_consequence_en: 'SSO non-registration triggers fines, retroactive contributions, and personal liability for the employer if the employee is injured.',
        gap_consequence_th: 'ไม่ขึ้นทะเบียน สปส. ต้องเสียค่าปรับ จ่ายเงินสมทบย้อนหลัง และนายจ้างรับผิดเป็นการส่วนตัวหากพนักงานบาดเจ็บ',
        recommended_action_en: 'Register at the SSO office within 30 days of the first employee. Use the e-SSO system for ongoing payroll filings.',
        recommended_action_th: 'ขึ้นทะเบียนที่สำนักงานประกันสังคมภายใน 30 วันนับแต่จ้างพนักงานคนแรก ใช้ระบบ e-SSO สำหรับยื่นรายเดือน',
        service_link: 'sso-registration', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'Do you have written employment contracts that comply with the Labour Protection Act?',
        question_th: 'คุณมีสัญญาจ้างเป็นลายลักษณ์อักษรที่สอดคล้องกับ พ.ร.บ. คุ้มครองแรงงานหรือไม่?',
        gap_consequence_en: 'Without a written contract, default LPA terms apply — usually more generous to the employee than the employer wanted. Probation periods, non-competes, and confidentiality also fail without writing.',
        gap_consequence_th: 'หากไม่มีสัญญาเป็นลายลักษณ์อักษร จะใช้เงื่อนไขมาตรฐานของ พ.ร.บ. คุ้มครองแรงงาน ซึ่งมักเอื้อพนักงานมากกว่า การคุ้มครองช่วงทดลองงาน ห้ามแข่งขัน และเก็บความลับก็จะไม่มีผล',
        recommended_action_en: 'Issue written contracts to every employee — and use a template that explicitly addresses probation, IP assignment, and confidentiality.',
        recommended_action_th: 'จัดทำสัญญาจ้างเป็นลายลักษณ์อักษรกับพนักงานทุกคน ใช้เทมเพลตที่ครอบคลุมช่วงทดลองงาน การโอน IP และการรักษาความลับ',
        service_link: 'employment-contracts', priority: 'now' },
      { id: 'q3', applicability: [], question_en: 'If you have 10+ employees: do you have written work rules (ข้อบังคับเกี่ยวกับการทำงาน) submitted to DLPW?',
        question_th: 'ถ้ามีพนักงานตั้งแต่ 10 คนขึ้นไป คุณมีข้อบังคับเกี่ยวกับการทำงานที่ส่งกรมสวัสดิการและคุ้มครองแรงงานแล้วหรือไม่?',
        gap_consequence_en: 'Mandatory under LPA §108. Without work rules, you cannot lawfully discipline, demote, or terminate for cause.',
        gap_consequence_th: 'บังคับตาม พ.ร.บ. คุ้มครองแรงงาน มาตรา 108 หากไม่มีข้อบังคับ จะลงโทษ ลดตำแหน่ง หรือเลิกจ้างเพราะกระทำผิดไม่ได้โดยชอบด้วยกฎหมาย',
        recommended_action_en: 'Draft work rules covering working hours, leave, discipline, and termination. File with DLPW within 15 days of reaching 10 employees.',
        recommended_action_th: 'จัดทำข้อบังคับครอบคลุมเวลาทำงาน วันลา การลงโทษ และการเลิกจ้าง ส่ง สก.พ. ภายใน 15 วันหลังครบ 10 คน',
        service_link: 'work-rules-drafting', priority: 'quarter' },
      { id: 'q4', applicability: [], question_en: 'Is your termination process compliant — proper notice, severance per LPA §118, no discrimination?',
        question_th: 'กระบวนการเลิกจ้างของคุณเป็นไปตามกฎหมาย — บอกกล่าวล่วงหน้า ค่าชดเชยตามมาตรา 118 และไม่เลือกปฏิบัติ?',
        gap_consequence_en: 'Wrongful dismissal claims are the #1 source of SME labour court losses. Severance can run 30 days–400 days of pay depending on tenure, plus damages.',
        gap_consequence_th: 'การเลิกจ้างไม่เป็นธรรมเป็นเหตุแพ้คดีแรงงานมากที่สุดของ SME ค่าชดเชย 30–400 วันตามอายุงาน บวกค่าเสียหาย',
        recommended_action_en: 'Before any termination: document performance, follow disciplinary steps in the work rules, calculate severance per §118, and pay on the last working day.',
        recommended_action_th: 'ก่อนเลิกจ้างทุกครั้ง บันทึกผลงาน ดำเนินตามขั้นตอนวินัยในข้อบังคับ คำนวณค่าชดเชยตาม ม. 118 และจ่ายในวันสุดท้ายของการทำงาน',
        service_link: 'termination-advice', priority: 'now' },
      { id: 'q5', applicability: [], question_en: 'If you have 100+ employees: do you contribute to the Skill Development Fund (1% of payroll) or run training that qualifies?',
        question_th: 'ถ้ามีพนักงาน 100 คนขึ้นไป คุณนำส่งกองทุนพัฒนาฝีมือแรงงาน 1% หรือจัดอบรมที่นับได้หรือไม่?',
        gap_consequence_en: 'Mandatory under the Skill Development Promotion Act. The Department of Skill Development audits and assesses retroactive contributions.',
        gap_consequence_th: 'บังคับตาม พ.ร.บ. ส่งเสริมการพัฒนาฝีมือแรงงาน กรมพัฒนาฝีมือแรงงานตรวจสอบและประเมินย้อนหลังได้',
        recommended_action_en: 'Either run training that meets the certification standard or contribute 1% of payroll to the Fund annually.',
        recommended_action_th: 'จัดอบรมตามมาตรฐานที่กำหนด หรือนำส่งเงิน 1% ของเงินเดือนเข้ากองทุนทุกปี',
        service_link: 'skill-development-compliance', priority: 'year' },
    ],
  },

  // ==========================================================================
  // 5. Foreign Workforce & Visas
  // ==========================================================================
  {
    id: 'foreign-workforce',
    sort_order: 5,
    label_en: 'Foreign Workforce & Visas',
    label_th: 'แรงงานต่างด้าว & วีซ่า',
    subtitle_en: 'Are your foreign staff legally working?',
    subtitle_th: 'พนักงานต่างชาติของคุณทำงานถูกกฎหมายหรือไม่?',
    description_en: 'Work permits (TT.1 / TT.3 / TT.5), non-immigrant visas (Non-B / SMART / LTR / DTV), the 4-Thai-to-1-foreigner ratio, registered capital requirements, and 90-day reporting.',
    description_th: 'ใบอนุญาตทำงาน (ตท.1/3/5) วีซ่าทำงาน (Non-B / SMART / LTR / DTV) อัตราส่วน 4 คนไทยต่อ 1 คนต่างด้าว ทุนจดทะเบียน และรายงาน 90 วัน',
    icon: 'plane',
    color: '#10b981',
    legal_authorities: [
      'Working of Aliens Emergency Decree B.E. 2561 (2018)',
      'Royal Decree on Foreigner Working Management',
      'Immigration Act B.E. 2522',
      'BOI Investment Promotion Act (visa / WP relief)',
    ],
    questions: [
      { id: 'q1', applicability: ['ltd', 'ltd_foreign', 'branch'], question_en: 'Does every foreign employee have BOTH a valid work permit AND a non-immigrant visa?',
        question_th: 'พนักงานต่างชาติทุกคนมีทั้งใบอนุญาตทำงานและวีซ่า Non-Immigrant ที่ถูกต้องหรือไม่?',
        gap_consequence_en: 'Working without a permit: fine THB 5K–50K and deportation for the worker; THB 10K–100K per worker for the employer; criminal record for repeat employers.',
        gap_consequence_th: 'ทำงานโดยไม่มีใบอนุญาต ผู้ทำงานปรับ 5,000–50,000 บาท และเนรเทศ นายจ้างปรับ 10,000–100,000 บาทต่อคน หากเป็นเจ้าของกิจการที่กระทำผิดซ้ำมีประวัติอาชญากรรม',
        recommended_action_en: 'Audit every foreign worker today. Apply for work permits and visa amendments before the next pay cycle if any are missing.',
        recommended_action_th: 'ตรวจสอบพนักงานต่างชาติทุกคนทันที หากขาดใบอนุญาต/วีซ่า ดำเนินการขอภายในก่อนรอบเงินเดือนถัดไป',
        service_link: 'work-permit-audit', priority: 'now' },
      { id: 'q2', applicability: ['ltd', 'ltd_foreign', 'branch'], question_en: 'Do you meet the 4-Thai-to-1-foreigner ratio AND have THB 2M registered capital per work permit (or BOI / SMART / LTR exemption)?',
        question_th: 'คุณมีพนักงานไทย 4 คนต่อต่างชาติ 1 คน และทุนจดทะเบียน 2 ล้านบาทต่อใบอนุญาตทำงาน (หรือได้รับยกเว้นจาก BOI / SMART / LTR)?',
        gap_consequence_en: 'Failing the ratio or capital test means MOL will reject work permit renewals. Existing permits may not be renewed, forcing departures.',
        gap_consequence_th: 'หากไม่เข้าเงื่อนไข อัตราส่วน หรือทุนจดทะเบียน กระทรวงแรงงานปฏิเสธการต่ออายุ ใบอนุญาตปัจจุบันต่อไม่ได้ พนักงานต้องเดินทางออก',
        recommended_action_en: 'Either hire more Thais, increase registered capital, or move the employee onto a BOI / SMART / LTR / DTV scheme that doesn\'t use the ratio.',
        recommended_action_th: 'จ้างคนไทยเพิ่ม เพิ่มทุนจดทะเบียน หรือย้ายพนักงานไปใช้สิทธิ BOI / SMART / LTR / DTV ที่ไม่ใช้อัตราส่วน',
        service_link: 'visa-restructuring', priority: 'now' },
      { id: 'q3', applicability: ['ltd', 'ltd_foreign', 'branch'], question_en: 'Are 90-day reports (TM.47) filed on time for every foreign staff member?',
        question_th: 'รายงาน 90 วัน (ตม.47) ของพนักงานต่างชาติทุกคนยื่นตรงเวลาหรือไม่?',
        gap_consequence_en: 'Late 90-day reports cost THB 2K per offence. Repeated misses can flag the worker for visa cancellation on next renewal.',
        gap_consequence_th: 'รายงาน 90 วันล่าช้าโทษปรับครั้งละ 2,000 บาท หากผิดซ้ำเป็นเหตุให้ยกเลิกวีซ่าในการต่ออายุครั้งต่อไป',
        recommended_action_en: 'Use the Immigration online 90-day report system. Set 7-day-before reminders for every foreign staff member.',
        recommended_action_th: 'ใช้ระบบรายงาน 90 วันออนไลน์ของ ตม. ตั้งการแจ้งเตือน 7 วันก่อนสำหรับพนักงานต่างชาติทุกคน',
        service_link: '90-day-reporting', priority: 'now' },
      { id: 'q4', applicability: ['ltd', 'ltd_foreign', 'branch'], question_en: 'For BOI / SMART / LTR / DTV visa holders: are the underlying conditions (minimum salary, role, employer status) being maintained?',
        question_th: 'สำหรับผู้ถือวีซ่า BOI / SMART / LTR / DTV เงื่อนไข (เงินเดือนขั้นต่ำ ตำแหน่ง สถานะของนายจ้าง) ยังคงครบถ้วนหรือไม่?',
        gap_consequence_en: 'Privilege visas are conditional. Drop below minimum salary or change employer outside the scheme and the visa is automatically void.',
        gap_consequence_th: 'วีซ่าสิทธิพิเศษมีเงื่อนไข หากเงินเดือนต่ำกว่าขั้นต่ำหรือเปลี่ยนนายจ้างนอกเงื่อนไข วีซ่าเป็นโมฆะอัตโนมัติ',
        recommended_action_en: 'Audit each privilege visa holder annually against the latest scheme requirements (BOI minimums and LTR rules update).',
        recommended_action_th: 'ตรวจสอบผู้ถือวีซ่าสิทธิพิเศษทุกคนปีละครั้ง เทียบกับเงื่อนไขล่าสุด (BOI ขั้นต่ำและ LTR มีการปรับ)',
        service_link: 'privilege-visa-compliance', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 6. Tax & Accounting
  // ==========================================================================
  {
    id: 'tax-accounting',
    sort_order: 6,
    label_en: 'Tax & Accounting',
    label_th: 'ภาษี & บัญชี',
    subtitle_en: 'Are your tax filings and books in order?',
    subtitle_th: 'การยื่นภาษีและบัญชีของคุณเรียบร้อยหรือไม่?',
    description_en: 'VAT, withholding tax, corporate income tax, transfer pricing, e-Tax Invoice, the Accounting Act registered bookkeeper requirement, and BOI tax incentives.',
    description_th: 'ภาษีมูลค่าเพิ่ม ภาษีหัก ณ ที่จ่าย ภาษีเงินได้นิติบุคคล ราคาโอน ใบกำกับภาษีอิเล็กทรอนิกส์ ผู้ทำบัญชีตาม พ.ร.บ. การบัญชี และสิทธิประโยชน์ภาษีจาก BOI',
    icon: 'dollarSign',
    color: '#ec4899',
    legal_authorities: [
      'Revenue Code',
      'Transfer Pricing Act B.E. 2562',
      'Accounting Act B.E. 2543',
      'Accounting Profession Act B.E. 2547',
      'BOI Investment Promotion Act (tax holidays)',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Are you VAT-registered if your revenue exceeded THB 1.8M in any 12-month period?',
        question_th: 'ถ้ารายได้เกิน 1.8 ล้านบาทในช่วง 12 เดือนใด คุณได้จดทะเบียน VAT แล้วหรือไม่?',
        gap_consequence_en: 'Failing to register triggers retroactive VAT (7%) on past sales, plus 1.5% per month surcharge and a fine up to 200% of unpaid tax.',
        gap_consequence_th: 'ไม่จด VAT เมื่อต้องจด ต้องเสีย VAT ย้อนหลัง 7% ของยอดขาย พร้อมเงินเพิ่ม 1.5% ต่อเดือน และเบี้ยปรับสูงสุด 200% ของภาษีที่ค้าง',
        recommended_action_en: 'File ภ.พ.01 within 30 days of crossing the threshold. Register e-Tax Invoice at the same time.',
        recommended_action_th: 'ยื่น ภ.พ.01 ภายใน 30 วันหลังเกินเกณฑ์ และลงทะเบียนใบกำกับภาษีอิเล็กทรอนิกส์พร้อมกัน',
        service_link: 'vat-registration', priority: 'now' },
      { id: 'q2', applicability: ['ltd', 'ltd_foreign', 'partnership', 'branch'], question_en: 'Are you filing PND.1 (WHT on salary), PND.3/53/54 (WHT on payments), and PP.30 (VAT) every month on time?',
        question_th: 'คุณยื่น ภ.ง.ด.1 (หัก ณ ที่จ่ายเงินเดือน) ภ.ง.ด.3/53/54 (หัก ณ ที่จ่ายอื่น) และ ภ.พ.30 (VAT) รายเดือนตรงเวลาหรือไม่?',
        gap_consequence_en: 'Late filings: 1.5% per month surcharge plus penalties. Persistent missed filings flag the company for full Revenue Department audit.',
        gap_consequence_th: 'ยื่นล่าช้าเสียเงินเพิ่ม 1.5% ต่อเดือน พร้อมเบี้ยปรับ หากยื่นช้าซ้ำ ๆ จะเป็นเหตุให้สรรพากรตรวจสอบเต็มรูปแบบ',
        recommended_action_en: 'Move to e-Filing with reminders 7 days before each due date. Most monthly filings are due by the 7th or 15th of the following month.',
        recommended_action_th: 'ใช้ e-Filing พร้อมแจ้งเตือนล่วงหน้า 7 วัน การยื่นรายเดือนส่วนใหญ่ครบกำหนดวันที่ 7 หรือ 15 ของเดือนถัดไป',
        service_link: 'monthly-tax-filing', priority: 'now' },
      { id: 'q3', applicability: ['ltd', 'ltd_foreign', 'partnership', 'branch'], question_en: 'Are PND.51 (mid-year) and PND.50 (annual CIT with audited financials) filed on time?',
        question_th: 'คุณยื่น ภ.ง.ด.51 (กลางปี) และ ภ.ง.ด.50 (สิ้นปีพร้อมงบการเงินตรวจสอบ) ตรงเวลาหรือไม่?',
        gap_consequence_en: 'PND.50 requires an auditor\'s sign-off (auditor licensed under TFAC). Late or missing audit is the #1 reason DBD freezes a company\'s status.',
        gap_consequence_th: 'ภ.ง.ด.50 ต้องมีผู้สอบบัญชีรับอนุญาต (สภาวิชาชีพบัญชี) ลงนาม การไม่มีงบหรือยื่นช้าเป็นเหตุที่ DBD ระงับสถานะนิติบุคคลมากที่สุด',
        recommended_action_en: 'Engage an external auditor at the start of each fiscal year, not the end. Build a 60-day buffer between FY-end and PND.50 due date.',
        recommended_action_th: 'จ้างผู้สอบบัญชีตั้งแต่ต้นรอบบัญชี ไม่ใช่ปลายรอบ และเผื่อเวลา 60 วันก่อนกำหนดยื่น ภ.ง.ด.50',
        service_link: 'annual-audit', priority: 'now' },
      { id: 'q4', applicability: ['ltd', 'ltd_foreign', 'partnership', 'branch'], question_en: 'Is your bookkeeping done by a registered ผู้ทำบัญชี under the Accounting Act B.E. 2543?',
        question_th: 'การทำบัญชีของคุณดำเนินการโดยผู้ทำบัญชีที่ขึ้นทะเบียนตาม พ.ร.บ. การบัญชี พ.ศ. 2543 หรือไม่?',
        gap_consequence_en: 'Bookkeeping by an unregistered person is invalid. Resulting financials cannot be audited cleanly, blocking PND.50 and bank loans.',
        gap_consequence_th: 'การทำบัญชีโดยบุคคลที่ไม่ได้ขึ้นทะเบียนไม่มีผล งบการเงินตรวจสอบไม่ผ่าน ส่งผลให้ยื่น ภ.ง.ด.50 และขอสินเชื่อไม่ได้',
        recommended_action_en: 'Hire or contract a registered bookkeeper. Confirm DBD registration number on every monthly report.',
        recommended_action_th: 'จ้างผู้ทำบัญชีที่ขึ้นทะเบียนแล้ว และตรวจสอบเลขทะเบียน DBD ในรายงานทุกเดือน',
        service_link: 'bookkeeping-service', priority: 'now' },
      { id: 'q5', applicability: ['ltd_foreign', 'branch'], question_en: 'If you transact with related parties (incl. parent abroad): do you have transfer pricing documentation per the 2019 Act?',
        question_th: 'ถ้าทำธุรกรรมกับบริษัทในเครือ (รวมถึงบริษัทแม่ในต่างประเทศ) มีเอกสารราคาโอนตาม พ.ร.บ. แก้ไขประมวลรัษฎากร พ.ศ. 2562 หรือไม่?',
        gap_consequence_en: 'Companies with revenue over THB 200M must file the Disclosure Form. Inadequate documentation lets Revenue assess based on its own valuations — typically much higher.',
        gap_consequence_th: 'นิติบุคคลที่มีรายได้เกิน 200 ล้านบาทต้องยื่น Disclosure Form หากเอกสารไม่ครบ สรรพากรประเมินภาษีจากราคาที่กำหนดเอง ซึ่งสูงกว่ามาก',
        recommended_action_en: 'Prepare a Local File and Master File before each fiscal year-end. Get a benchmarking study refreshed every 3 years.',
        recommended_action_th: 'จัดทำ Local File และ Master File ก่อนสิ้นรอบบัญชีทุกปี และปรับปรุง benchmarking study ทุก 3 ปี',
        service_link: 'transfer-pricing', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 7. Money & Banking
  // ==========================================================================
  {
    id: 'money-banking',
    sort_order: 7,
    label_en: 'Money & Banking',
    label_th: 'การเงิน & ธนาคาร',
    subtitle_en: 'Is your money flow legally clean?',
    subtitle_th: 'กระแสเงินสดของคุณสะอาดทางกฎหมายหรือไม่?',
    description_en: 'Corporate bank accounts, foreign-inward remittance, BOT foreign exchange rules, AMLO / e-KYC obligations, and payment processor compliance.',
    description_th: 'บัญชีธนาคารบริษัท การโอนเงินจากต่างประเทศ ระเบียบควบคุมการแลกเปลี่ยนเงิน หน้าที่ตาม ปปง. / e-KYC และการปฏิบัติตามกฎผู้ให้บริการชำระเงิน',
    icon: 'landmark',
    color: '#6366f1',
    legal_authorities: [
      'Anti-Money Laundering Act B.E. 2542',
      'Foreign Exchange Control Act B.E. 2485 + BOT notifications',
      'Payment Systems Act B.E. 2560',
      'Bank of Thailand notifications on AML / KYC',
    ],
    questions: [
      { id: 'q1', applicability: ['ltd', 'ltd_foreign', 'partnership', 'branch'], question_en: 'Do you have a corporate bank account in the company name (not flowing through the founder\'s personal account)?',
        question_th: 'คุณมีบัญชีธนาคารในชื่อบริษัท (ไม่ใช้บัญชีส่วนตัวของผู้ก่อตั้ง) หรือไม่?',
        gap_consequence_en: 'Mixing company and personal funds is a tax red flag, breaks limited liability protection, and is grounds for tax authorities to disregard the corporate veil.',
        gap_consequence_th: 'การปนเงินบริษัทกับเงินส่วนตัวเป็นจุดเสี่ยงตรวจสอบภาษี ทำลายการคุ้มครองความรับผิดจำกัด และเป็นเหตุให้สรรพากรเพิกถอนสถานะนิติบุคคล',
        recommended_action_en: 'Open a corporate account at any Thai bank. Bring company affidavit, AOA, board resolution, and director ID.',
        recommended_action_th: 'เปิดบัญชีบริษัทที่ธนาคารใดก็ได้ ใช้หนังสือรับรอง ข้อบังคับ มติบอร์ด และบัตรประชาชนกรรมการ',
        service_link: 'bank-account-opening', priority: 'now' },
      { id: 'q2', applicability: ['ltd_foreign', 'branch'], question_en: 'For foreign-owned companies: did you receive Foreign Inward Remittance (FT3) documents for capital injections?',
        question_th: 'สำหรับบริษัทที่มีต่างชาติถือหุ้น คุณมีเอกสารการโอนเงินจากต่างประเทศ (FT3) สำหรับเงินทุนหรือไม่?',
        gap_consequence_en: 'Without FT3 docs, foreign capital cannot later be repatriated (dividends or share sale proceeds back home). BOT will block the outbound transfer.',
        gap_consequence_th: 'หากไม่มี FT3 จะไม่สามารถโอนเงินกลับต่างประเทศ (เงินปันผลหรือเงินจากการขายหุ้น) ธปท. ระงับการโอนออก',
        recommended_action_en: 'Always remit foreign capital through a Thai bank with FT3 issued. Keep originals — they are required for every future outbound transfer.',
        recommended_action_th: 'โอนเงินทุนจากต่างประเทศผ่านธนาคารไทยให้ออก FT3 ทุกครั้ง เก็บต้นฉบับเพราะใช้ทุกครั้งที่โอนออก',
        service_link: 'fx-compliance', priority: 'now' },
      { id: 'q3', applicability: [], question_en: 'For cash-heavy or cross-border businesses: do you understand AMLO reporting duties (transactions over THB 2M and suspicious transactions)?',
        question_th: 'สำหรับธุรกิจที่ใช้เงินสดมากหรือทำธุรกรรมข้ามประเทศ คุณเข้าใจหน้าที่รายงาน ปปง. (ธุรกรรมเกิน 2 ล้านบาทและธุรกรรมที่น่าสงสัย) หรือไม่?',
        gap_consequence_en: 'Failure to report is a criminal offence with personal liability for directors. Specific industries (real estate, jewellery, gold, accountants) are designated reporting persons.',
        gap_consequence_th: 'ไม่รายงานเป็นความผิดอาญา กรรมการรับผิดเป็นการส่วนตัว อุตสาหกรรมเฉพาะ (อสังหาฯ อัญมณี ทองคำ บัญชี) ถูกกำหนดเป็นผู้มีหน้าที่รายงาน',
        recommended_action_en: 'Confirm whether your industry is a "designated reporting person" under AMLO. If yes, register and implement KYC + STR procedures.',
        recommended_action_th: 'ตรวจสอบว่าอุตสาหกรรมของคุณเป็นผู้มีหน้าที่รายงานตาม ปปง. หรือไม่ หากใช่ ขึ้นทะเบียนและจัดทำขั้นตอน KYC และรายงานธุรกรรมน่าสงสัย',
        service_link: 'amlo-compliance', priority: 'quarter' },
      { id: 'q4', applicability: [], question_en: 'If you accept online payments: are your payment gateway and merchant terms compliant with the Payment Systems Act?',
        question_th: 'ถ้ารับชำระเงินออนไลน์ ผู้ให้บริการเกตเวย์และข้อตกลงการเป็นผู้ค้าของคุณเป็นไปตาม พ.ร.บ. ระบบการชำระเงินหรือไม่?',
        gap_consequence_en: 'Operating an unlicensed payment service triggers BOT enforcement. Even merchants can be liable if the gateway lacks BOT licensing.',
        gap_consequence_th: 'การประกอบกิจการระบบชำระเงินโดยไม่ได้รับอนุญาตถูก ธปท. ดำเนินการ ผู้ค้าก็รับผิดได้หากเกตเวย์ไม่มีใบอนุญาต ธปท.',
        recommended_action_en: 'Use only BOT-licensed payment service providers. Verify the licensee list on the BOT website.',
        recommended_action_th: 'ใช้เฉพาะผู้ให้บริการที่ได้รับใบอนุญาตจาก ธปท. ตรวจสอบรายชื่อจากเว็บไซต์ ธปท.',
        service_link: 'payment-compliance', priority: 'year' },
    ],
  },

  // ==========================================================================
  // 8. Contracts
  // ==========================================================================
  {
    id: 'contracts',
    sort_order: 8,
    label_en: 'Contracts',
    label_th: 'สัญญา',
    subtitle_en: 'Are your written agreements doing their job?',
    subtitle_th: 'สัญญาเป็นลายลักษณ์อักษรของคุณทำงานหรือยัง?',
    description_en: 'Customer, supplier, distributor, shareholders agreements, NDAs, MOUs, employment confidentiality, IP assignment, and the boilerplate that decides who wins when something goes wrong.',
    description_th: 'สัญญากับลูกค้า ผู้จัดหา ผู้จัดจำหน่าย สัญญาผู้ถือหุ้น สัญญารักษาความลับ MOU การโอนสิทธิ IP และข้อสัญญามาตรฐานที่ตัดสินผู้ชนะเมื่อเกิดข้อพิพาท',
    icon: 'document',
    color: '#14b8a6',
    legal_authorities: [
      'Civil and Commercial Code Book III (Specific Contracts)',
      'Unfair Contract Terms Act B.E. 2540',
      'Trade Secret Act B.E. 2545',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Do you have written contracts with your major customers, suppliers, and distributors (not just verbal or PO-only)?',
        question_th: 'คุณมีสัญญาเป็นลายลักษณ์อักษรกับลูกค้า ผู้จัดหา และผู้จัดจำหน่ายรายสำคัญ (ไม่ใช่แค่ปากเปล่าหรือใบสั่งซื้อ) หรือไม่?',
        gap_consequence_en: 'Without written contracts, every dispute is a credibility contest in court. Pricing, delivery, IP, and dispute resolution all default to less favourable CCC defaults.',
        gap_consequence_th: 'หากไม่มีสัญญาลายลักษณ์อักษร ข้อพิพาททุกครั้งกลายเป็นการแข่งขันความน่าเชื่อถือในชั้นศาล ราคา การส่งมอบ IP และการระงับข้อพิพาทถูกบังคับด้วยข้อกำหนดมาตรฐาน ป.พ.พ. ที่เสียเปรียบ',
        recommended_action_en: 'Build a 5-template contract library (master service, supplier, distributor, NDA, employment) and use them every time.',
        recommended_action_th: 'จัดทำชุดเทมเพลตสัญญาหลัก 5 แบบ (Master Service, ผู้จัดหา, ผู้จัดจำหน่าย, NDA, สัญญาจ้าง) และใช้ทุกครั้ง',
        service_link: 'contract-templates', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'Do your contracts include clear governing law, dispute resolution, termination, and force majeure clauses?',
        question_th: 'สัญญาของคุณมีข้อกฎหมายที่ใช้บังคับ การระงับข้อพิพาท การบอกเลิก และเหตุสุดวิสัยที่ชัดเจนหรือไม่?',
        gap_consequence_en: 'Without these clauses you may end up in foreign courts, with longer / more expensive disputes, and no clean exit when things go wrong.',
        gap_consequence_th: 'หากไม่มีข้อสัญญาเหล่านี้ คุณอาจต้องสู้คดีในศาลต่างประเทศ ข้อพิพาทยืดเยื้อและแพง และไม่มีทางออกเมื่อเกิดปัญหา',
        recommended_action_en: 'Standardise: Thai law, Bangkok courts (or TAI arbitration), 30-day cure period, and a force majeure list.',
        recommended_action_th: 'กำหนดมาตรฐาน: กฎหมายไทย ศาลกรุงเทพ (หรืออนุญาโตตุลาการ TAI) ระยะเวลาแก้ไข 30 วัน และรายการเหตุสุดวิสัย',
        service_link: 'contract-review', priority: 'quarter' },
      { id: 'q3', applicability: [], question_en: 'Do you use written NDAs before sharing trade secrets with employees, contractors, or partners?',
        question_th: 'คุณใช้สัญญารักษาความลับเป็นลายลักษณ์อักษรก่อนแบ่งปันความลับทางการค้ากับพนักงาน ผู้รับจ้าง หรือพันธมิตรหรือไม่?',
        gap_consequence_en: 'Trade Secret Act protection requires you took "reasonable measures" — written NDAs are the cheapest evidence. No NDA, no protection.',
        gap_consequence_th: 'การคุ้มครองตาม พ.ร.บ. ความลับทางการค้าต้องพิสูจน์ว่ามีมาตรการสมควร NDA ลายลักษณ์อักษรคือหลักฐานที่ถูกที่สุด ไม่มี NDA ไม่มีการคุ้มครอง',
        recommended_action_en: 'Adopt one mutual NDA template. Sign it before every commercial conversation that could touch your secret sauce.',
        recommended_action_th: 'ใช้เทมเพลต NDA แบบสองทางเดียวกัน ลงนามก่อนทุกการสนทนาเชิงพาณิชย์ที่อาจเปิดเผยความลับ',
        service_link: 'nda-template', priority: 'now' },
      { id: 'q4', applicability: ['ltd', 'ltd_foreign'], question_en: 'For multi-shareholder companies: do you have a Shareholders Agreement (SHA) separate from the Articles of Association?',
        question_th: 'สำหรับบริษัทที่มีผู้ถือหุ้นหลายคน คุณมีสัญญาผู้ถือหุ้น (SHA) แยกจากข้อบังคับของบริษัทหรือไม่?',
        gap_consequence_en: 'Without an SHA, deadlocks between shareholders go straight to court — slow, public, expensive, and often the company can\'t operate while it runs.',
        gap_consequence_th: 'หากไม่มี SHA ข้อพิพาทระหว่างผู้ถือหุ้นต้องขึ้นศาล ช้า เปิดเผย แพง และบริษัทมักดำเนินกิจการไม่ได้ระหว่างสู้คดี',
        recommended_action_en: 'Draft an SHA covering: deadlock breakers, drag/tag-along, anti-dilution, ROFR, vesting, dispute resolution.',
        recommended_action_th: 'ทำ SHA ครอบคลุม: กลไกแก้ไขเดดล็อก สิทธิร่วมขาย ป้องกันลดสัดส่วน สิทธิซื้อก่อน เงื่อนไขการตกได้ และการระงับข้อพิพาท',
        service_link: 'sha-drafting', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 9. Sales, Customers & Marketing
  // ==========================================================================
  {
    id: 'sales-marketing',
    sort_order: 9,
    label_en: 'Sales, Customers & Marketing',
    label_th: 'การขาย & ผู้บริโภค',
    subtitle_en: 'Are your sales and ads compliant?',
    subtitle_th: 'การขายและโฆษณาของคุณถูกต้องตามกฎหมายหรือไม่?',
    description_en: 'Consumer Protection Act, advertising rules, e-commerce / ETDA digital platform notification, direct sales licensing, refund policies, and trade competition.',
    description_th: 'พ.ร.บ. คุ้มครองผู้บริโภค กฎโฆษณา การแจ้งของผู้ให้บริการแพลตฟอร์มดิจิทัล (สพธอ.) ใบอนุญาตขายตรง นโยบายคืนเงิน และการแข่งขันทางการค้า',
    icon: 'package',
    color: '#f59e0b',
    legal_authorities: [
      'Consumer Protection Act B.E. 2522',
      'Direct Sales and Direct Marketing Act B.E. 2545',
      'Royal Decree on Digital Platform Service (DPS) B.E. 2565',
      'Trade Competition Act B.E. 2560',
      'Electronic Transactions Act B.E. 2544',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Do your advertisements comply with the Consumer Protection Act (no false or exaggerated claims)?',
        question_th: 'โฆษณาของคุณเป็นไปตาม พ.ร.บ. คุ้มครองผู้บริโภค (ไม่เกินจริง ไม่หลอกลวง) หรือไม่?',
        gap_consequence_en: 'CPB orders ad takedowns and fines. Influencer / before-and-after / health claims are watched closely. Repeat offenders face criminal proceedings.',
        gap_consequence_th: 'สคบ. สั่งระงับโฆษณาและปรับ การใช้อินฟลูเอนเซอร์ ภาพก่อน-หลัง และโฆษณาสุขภาพถูกตรวจอย่างเข้มงวด ผู้กระทำผิดซ้ำมีโทษอาญา',
        recommended_action_en: 'Audit current ads against CPB guidelines. For health, finance, beauty: get specific regulatory pre-clearance.',
        recommended_action_th: 'ตรวจสอบโฆษณาปัจจุบันเทียบกับแนวปฏิบัติ สคบ. สำหรับสุขภาพ การเงิน ความงาม ขอ pre-clearance จากหน่วยงานกำกับ',
        service_link: 'ad-compliance', priority: 'quarter' },
      { id: 'q2', applicability: [], question_en: 'If you sell online: have you notified ETDA as a Digital Platform Service if you exceed the threshold (revenue THB 1.8M and platform usage thresholds)?',
        question_th: 'ถ้าขายออนไลน์ คุณได้แจ้ง สพธอ. ในฐานะผู้ให้บริการแพลตฟอร์มดิจิทัลหรือไม่ (รายได้เกิน 1.8 ล้าน และเกณฑ์การใช้งาน)?',
        gap_consequence_en: 'DPS notification is mandatory above the threshold. Non-notification carries fines up to THB 1M and platform takedown by competent authority.',
        gap_consequence_th: 'การแจ้งตาม DPS เป็นข้อบังคับเมื่อเกินเกณฑ์ ฝ่าฝืนปรับสูงสุด 1 ล้านบาท และหน่วยงานสามารถสั่งระงับการให้บริการ',
        recommended_action_en: 'File the DPS notification at ETDA. The form requires details on data handling, complaints process, and risk assessment.',
        recommended_action_th: 'ยื่นแบบแจ้ง DPS ที่ สพธอ. แบบฟอร์มต้องให้รายละเอียดการจัดการข้อมูล กระบวนการรับเรื่องร้องเรียน และประเมินความเสี่ยง',
        service_link: 'dps-notification', priority: 'quarter' },
      { id: 'q3', applicability: [], question_en: 'If you do direct sales / network marketing: are you licensed under the Direct Sales and Direct Marketing Act?',
        question_th: 'ถ้าคุณทำขายตรงหรือตลาดแบบตรง คุณมีใบอนุญาตตาม พ.ร.บ. ขายตรงและตลาดแบบตรงหรือไม่?',
        gap_consequence_en: 'Direct sales without OCPB licensing is a criminal offence. Network marketing structures attract heightened scrutiny under the same Act.',
        gap_consequence_th: 'ขายตรงโดยไม่ได้รับอนุญาตจาก สคบ. เป็นความผิดอาญา โครงสร้างเครือข่ายถูกตรวจสอบเข้มงวดตามกฎหมายเดียวกัน',
        recommended_action_en: 'Apply for OCPB license. The application reviews your compensation plan, returns policy, and member contracts.',
        recommended_action_th: 'ยื่นขอใบอนุญาต สคบ. กระบวนการตรวจแผนค่าตอบแทน นโยบายคืนสินค้า และสัญญาสมาชิก',
        service_link: 'direct-sales-license', priority: 'now' },
      { id: 'q4', applicability: [], question_en: 'Do your terms of service and refund policy comply with the Unfair Contract Terms Act and Consumer Protection rules?',
        question_th: 'ข้อตกลงและนโยบายคืนเงินของคุณเป็นไปตาม พ.ร.บ. ข้อสัญญาที่ไม่เป็นธรรม และกฎคุ้มครองผู้บริโภคหรือไม่?',
        gap_consequence_en: 'Unfair clauses (e.g., "no refunds under any circumstances") are simply unenforceable. Worse, they can trigger CPB action and class actions.',
        gap_consequence_th: 'ข้อสัญญาไม่เป็นธรรม (เช่น "ไม่คืนเงินทุกกรณี") ถือว่าใช้บังคับไม่ได้ และอาจนำไปสู่การดำเนินการของ สคบ. และคดีกลุ่ม',
        recommended_action_en: 'Get standard ToS and refund policy reviewed by counsel. Display them prominently before purchase.',
        recommended_action_th: 'ให้ทนายตรวจสอบข้อตกลงและนโยบายคืนเงินมาตรฐาน และแสดงให้ลูกค้าเห็นชัดก่อนการซื้อ',
        service_link: 'tos-review', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 10. Data, PDPA & Cybersecurity
  // ==========================================================================
  {
    id: 'data-pdpa',
    sort_order: 10,
    label_en: 'Data, PDPA & Cybersecurity',
    label_th: 'ข้อมูลส่วนบุคคล & ไซเบอร์',
    subtitle_en: 'Are you handling customer data legally?',
    subtitle_th: 'คุณจัดการข้อมูลลูกค้าถูกกฎหมายหรือไม่?',
    description_en: 'PDPA notices, lawful basis, data subject rights, RoPA, DPO appointment, breach notification within 72 hours, plus Cybersecurity Act and Computer Crime Act obligations.',
    description_th: 'การแจ้ง PDPA ฐานทางกฎหมาย สิทธิเจ้าของข้อมูล RoPA การแต่งตั้ง DPO การแจ้งเหตุละเมิดภายใน 72 ชั่วโมง รวมถึง พ.ร.บ. ไซเบอร์ และ พ.ร.บ. คอมพิวเตอร์',
    icon: 'lock',
    color: '#ef4444',
    legal_authorities: [
      'Personal Data Protection Act B.E. 2562 + PDPC sub-decrees',
      'Cybersecurity Act B.E. 2562',
      'Computer Crime Act B.E. 2550 (and 2560 amendment)',
      'Electronic Transactions Act B.E. 2544',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Do you have a Privacy Policy / PDPA notice published on your website, app, and at point-of-sale?',
        question_th: 'คุณมีนโยบายความเป็นส่วนตัว / คำประกาศ PDPA เผยแพร่บนเว็บไซต์ แอป และจุดขายหรือไม่?',
        gap_consequence_en: 'No notice = no lawful basis for processing. PDPC fines up to THB 5M per violation, plus civil claims and reputation damage from a public investigation.',
        gap_consequence_th: 'ไม่แจ้ง = ไม่มีฐานทางกฎหมายในการประมวลผล PDPC ปรับสูงสุด 5 ล้านบาทต่อข้อ พร้อมคดีแพ่งและเสียชื่อเสียงจากการสอบสวนเผยแพร่',
        recommended_action_en: 'Publish a PDPA notice in Thai and English. Cover purposes, lawful basis, retention, third-party sharing, and data subject rights.',
        recommended_action_th: 'เผยแพร่คำประกาศ PDPA สองภาษา ครอบคลุมวัตถุประสงค์ ฐานทางกฎหมาย ระยะเวลาเก็บ การส่งให้บุคคลภายนอก และสิทธิเจ้าของข้อมูล',
        service_link: 'pdpa-notice', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'If you process sensitive data or do large-scale processing: have you appointed a Data Protection Officer (DPO)?',
        question_th: 'ถ้าคุณประมวลผลข้อมูลอ่อนไหวหรือประมวลผลในวงกว้าง คุณได้แต่งตั้ง DPO แล้วหรือไม่?',
        gap_consequence_en: 'Mandatory DPO categories include large data sets, sensitive data (health, biometric, religion), and core business activities involving systematic monitoring.',
        gap_consequence_th: 'ต้องมี DPO เมื่อประมวลผลข้อมูลจำนวนมาก ข้อมูลอ่อนไหว (สุขภาพ ไบโอเมตริก ศาสนา) หรือมีการเฝ้าระวังเป็นกิจกรรมหลัก',
        recommended_action_en: 'Appoint internal or outsourced DPO. Notify PDPC and publish DPO contact alongside the Privacy Policy.',
        recommended_action_th: 'แต่งตั้ง DPO ภายในหรือจ้างภายนอก แจ้ง PDPC และเผยแพร่ช่องทางติดต่อ DPO ในนโยบายความเป็นส่วนตัว',
        service_link: 'dpo-service', priority: 'quarter' },
      { id: 'q3', applicability: [], question_en: 'Do you maintain Records of Processing Activities (RoPA) under PDPA Section 39?',
        question_th: 'คุณจัดทำบันทึกรายการกิจกรรมการประมวลผลข้อมูล (RoPA) ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล มาตรา 39 หรือไม่?',
        gap_consequence_en: 'RoPA is the first thing PDPC asks for in any audit. No RoPA = automatic finding of non-compliance, which compounds every other PDPA fine.',
        gap_consequence_th: 'RoPA เป็นเอกสารแรกที่ PDPC ขอตรวจ หากไม่มีถือว่าไม่ปฏิบัติตามทันที ซึ่งเป็นเหตุเพิ่มโทษทุกข้อหา PDPA อื่น',
        recommended_action_en: 'Build a RoPA spreadsheet or use a PDPA tool. Update at least every 6 months and on any new processing activity.',
        recommended_action_th: 'จัดทำ RoPA เป็นสเปรดชีตหรือใช้เครื่องมือ PDPA ปรับปรุงอย่างน้อยทุก 6 เดือน และเมื่อมีกิจกรรมประมวลผลใหม่',
        service_link: 'pdpa-ropa', priority: 'quarter' },
      { id: 'q4', applicability: [], question_en: 'Do you have a documented breach notification procedure (notify PDPC within 72 hours)?',
        question_th: 'คุณมีขั้นตอนเอกสารสำหรับแจ้งเหตุละเมิดข้อมูล (แจ้ง PDPC ภายใน 72 ชั่วโมง) หรือไม่?',
        gap_consequence_en: 'Late or missed breach notifications carry standalone fines and aggravate damages in any consumer claim arising from the breach.',
        gap_consequence_th: 'แจ้งเหตุล่าช้าหรือไม่แจ้งมีโทษปรับเฉพาะ และเป็นเหตุเพิ่มค่าเสียหายในคดีของผู้บริโภคที่เกิดจากเหตุละเมิด',
        recommended_action_en: 'Write a 1-page breach playbook: who decides, what counts as high-risk, the PDPC notification template, and the customer comms template.',
        recommended_action_th: 'จัดทำคู่มือ 1 หน้า: ใครตัดสินใจ ระดับความเสี่ยงสูงคืออะไร เทมเพลตแจ้ง PDPC และเทมเพลตสื่อสารลูกค้า',
        service_link: 'breach-playbook', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 11. Intellectual Property
  // ==========================================================================
  {
    id: 'ip',
    sort_order: 11,
    label_en: 'Intellectual Property',
    label_th: 'ทรัพย์สินทางปัญญา',
    subtitle_en: 'Do you actually own what you think you own?',
    subtitle_th: 'คุณเป็นเจ้าของสิ่งที่คุณคิดว่าเป็นของคุณจริงหรือเปล่า?',
    description_en: 'Trademarks, patents, copyrights, trade secrets, design patents, geographical indications — registration, ownership chain, renewals, and licensing.',
    description_th: 'เครื่องหมายการค้า สิทธิบัตร ลิขสิทธิ์ ความลับทางการค้า สิทธิบัตรการออกแบบ สิ่งบ่งชี้ทางภูมิศาสตร์ — การจดทะเบียน สายกรรมสิทธิ์ การต่ออายุ และการอนุญาตใช้สิทธิ',
    icon: 'lightbulb',
    color: '#8b5cf6',
    legal_authorities: [
      'Trademark Act B.E. 2534 (and amendments)',
      'Patent Act B.E. 2522',
      'Copyright Act B.E. 2537',
      'Trade Secret Act B.E. 2545',
      'Geographical Indications Act B.E. 2546',
    ],
    questions: [
      { id: 'q1', applicability: [], question_en: 'Have you registered your trademark(s) with DIP for your core products and services?',
        question_th: 'คุณได้ยื่นจดทะเบียนเครื่องหมายการค้ากับกรมทรัพย์สินทางปัญญาสำหรับสินค้าและบริการหลักหรือไม่?',
        gap_consequence_en: 'Without registration anyone can register your name first and shut you down. Recovery via opposition or cancellation is slow and expensive.',
        gap_consequence_th: 'หากไม่จด ใคร ๆ สามารถจดชื่อของคุณก่อนได้และสั่งห้ามคุณใช้ การคัดค้านหรือเพิกถอนใช้เวลานานและมีค่าใช้จ่ายสูง',
        recommended_action_en: 'Run a clearance search. File for the brand name, logo, and key product names in relevant classes. Madrid Protocol for international.',
        recommended_action_th: 'ตรวจสอบความซ้ำก่อน ยื่นจดชื่อแบรนด์ โลโก้ และชื่อสินค้าหลักในหมวดที่เกี่ยวข้อง ใช้ Madrid Protocol สำหรับต่างประเทศ',
        service_link: 'trademark-registration', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'Are your registered trademarks renewed every 10 years (none missed)?',
        question_th: 'เครื่องหมายการค้าที่จดทะเบียนของคุณต่ออายุทุก 10 ปี (ไม่มีใบใดขาดต่อ) ใช่หรือไม่?',
        gap_consequence_en: 'A missed renewal cancels the mark. Re-registering puts you behind anyone who filed in the gap — sometimes irrecoverably.',
        gap_consequence_th: 'หากขาดการต่ออายุ เครื่องหมายถูกเพิกถอน การจดใหม่ต้องอยู่หลังผู้ที่ยื่นในช่วงว่าง บางครั้งกลับคืนไม่ได้',
        recommended_action_en: 'Build a 10-year renewal calendar with 12 / 6 / 3-month reminders. DIP allows renewal up to 3 months after expiry with penalty.',
        recommended_action_th: 'จัดทำปฏิทินต่ออายุ 10 ปี พร้อมแจ้งเตือน 12/6/3 เดือน DIP ให้ต่อภายใน 3 เดือนหลังหมดอายุพร้อมค่าปรับ',
        service_link: 'trademark-renewal', priority: 'now' },
      { id: 'q3', applicability: [], question_en: 'Do your employment and contractor contracts have IP assignment clauses (so the company owns what they create)?',
        question_th: 'สัญญาจ้างและสัญญาผู้รับจ้างของคุณมีข้อกำหนดโอนสิทธิ IP (ให้บริษัทเป็นเจ้าของสิ่งที่พวกเขาสร้าง) หรือไม่?',
        gap_consequence_en: 'Default Copyright Act position: the creator owns the work, not the employer (with narrow exceptions). Without assignment, your code, designs, and content may belong to ex-employees and freelancers.',
        gap_consequence_th: 'ตามกฎหมายลิขสิทธิ์โดยปริยาย ผู้สร้างเป็นเจ้าของ ไม่ใช่นายจ้าง (มีข้อยกเว้นแคบ ๆ) หากไม่มีการโอนสิทธิ โค้ด ดีไซน์ และคอนเทนต์อาจเป็นของพนักงานเก่าและฟรีแลนซ์',
        recommended_action_en: 'Add explicit IP assignment + waiver of moral rights to every employment, contractor, and freelance agreement. Apply retroactively where possible.',
        recommended_action_th: 'เพิ่มข้อโอนสิทธิ IP และสละสิทธิทางศีลธรรมในสัญญาจ้าง สัญญาผู้รับจ้าง และฟรีแลนซ์ทุกฉบับ และทำย้อนหลังเท่าที่ทำได้',
        service_link: 'ip-assignment-templates', priority: 'now' },
      { id: 'q4', applicability: [], question_en: 'For software / inventions / unique designs: have you filed patents or copyright registrations for your key innovations?',
        question_th: 'สำหรับซอฟต์แวร์ / สิ่งประดิษฐ์ / การออกแบบเฉพาะ คุณได้ยื่นสิทธิบัตรหรือจดลิขสิทธิ์สำหรับนวัตกรรมหลักหรือไม่?',
        gap_consequence_en: 'Copyright is automatic but registration creates evidentiary advantage. Patents must be filed before public disclosure or you lose rights forever.',
        gap_consequence_th: 'ลิขสิทธิ์เกิดขึ้นอัตโนมัติ แต่การจดทะเบียนสร้างพยานหลักฐานที่ดีกว่า สิทธิบัตรต้องยื่นก่อนเปิดเผยต่อสาธารณะ มิฉะนั้นเสียสิทธิตลอดไป',
        recommended_action_en: 'Inventory your IP. File copyright registration for software and content; file design or invention patents BEFORE any launch or pitch.',
        recommended_action_th: 'จัดทำทะเบียน IP จดลิขสิทธิ์ซอฟต์แวร์และคอนเทนต์ และยื่นสิทธิบัตรการออกแบบ/ประดิษฐ์ก่อนการเปิดตัวหรือ pitch',
        service_link: 'ip-strategy', priority: 'quarter' },
    ],
  },

  // ==========================================================================
  // 12. Governance, Disputes & Growth
  // ==========================================================================
  {
    id: 'governance-events',
    sort_order: 12,
    label_en: 'Governance, Disputes & Growth',
    label_th: 'กำกับดูแล / ข้อพิพาท / การเติบโต',
    subtitle_en: 'When the rare-but-big things happen — are you ready?',
    subtitle_th: 'เมื่อเหตุการณ์สำคัญที่เกิดไม่บ่อยมาถึง คุณพร้อมหรือยัง?',
    description_en: 'Annual general meetings, board / shareholder resolutions, anti-corruption policies, debt recovery, litigation, arbitration, bankruptcy, M&A, fundraising, restructuring, winding up, and cross-border expansion.',
    description_th: 'ประชุมสามัญ มติบอร์ด / ผู้ถือหุ้น นโยบายต่อต้านคอร์รัปชัน การเรียกหนี้ คดีความ อนุญาโตตุลาการ ล้มละลาย ควบรวมกิจการ ระดมทุน ปรับโครงสร้าง เลิกกิจการ และขยายข้ามประเทศ',
    icon: 'compass',
    color: '#0ea5e9',
    legal_authorities: [
      'Civil and Commercial Code (Companies)',
      'Public Limited Companies Act B.E. 2535',
      'Civil Procedure Code',
      'Arbitration Act B.E. 2545',
      'Bankruptcy Act B.E. 2483 + Business Reorganisation Chapter',
      'Anti-Corruption Act B.E. 2542',
    ],
    questions: [
      { id: 'q1', applicability: ['ltd', 'ltd_foreign'], question_en: 'For limited companies: have you held an Annual General Meeting (AGM) in the past 12 months and filed minutes with DBD?',
        question_th: 'สำหรับบริษัทจำกัด คุณจัดประชุมสามัญผู้ถือหุ้น (AGM) ใน 12 เดือนที่ผ่านมาและส่งรายงานการประชุมให้ DBD แล้วหรือไม่?',
        gap_consequence_en: 'AGMs are mandatory under CCC §1171 within 4 months of fiscal year-end. No AGM = no approved financials, no PND.50 filing, escalating DBD penalties.',
        gap_consequence_th: 'AGM เป็นข้อบังคับตาม ป.พ.พ. มาตรา 1171 ภายใน 4 เดือนหลังสิ้นรอบบัญชี ไม่จัด = งบไม่ผ่าน ยื่น ภ.ง.ด.50 ไม่ได้ DBD ปรับเพิ่มขึ้นเรื่อย ๆ',
        recommended_action_en: 'Schedule the AGM in the first 3 months after fiscal year-end. Use a corporate secretarial provider to manage minutes and DBD filings.',
        recommended_action_th: 'นัด AGM ใน 3 เดือนแรกหลังสิ้นรอบบัญชี ใช้บริการเลขานุการบริษัทดูแลรายงานการประชุมและการยื่นต่อ DBD',
        service_link: 'agm-management', priority: 'now' },
      { id: 'q2', applicability: [], question_en: 'Do you have an anti-corruption / gift-and-hospitality policy (especially if you deal with government or are over a size threshold)?',
        question_th: 'คุณมีนโยบายต่อต้านคอร์รัปชัน / ของขวัญและการรับรอง (โดยเฉพาะหากเกี่ยวข้องกับราชการหรือมีขนาดใหญ่) หรือไม่?',
        gap_consequence_en: 'Section 123/5 of the Anti-Corruption Act creates corporate liability for bribes by employees / agents — even without management knowledge — if the company has no adequate procedures.',
        gap_consequence_th: 'มาตรา 123/5 พ.ร.บ. ต่อต้านคอร์รัปชันกำหนดให้บริษัทรับผิดในการให้สินบนของพนักงาน/ตัวแทน แม้ผู้บริหารไม่รู้ หากไม่มีมาตรการเพียงพอ',
        recommended_action_en: 'Adopt a 1–2 page anti-bribery policy with clear gift thresholds, government-interaction approvals, and a reporting channel.',
        recommended_action_th: 'จัดทำนโยบาย 1–2 หน้า กำหนดเกณฑ์ของขวัญ ขั้นตอนอนุมัติเมื่อติดต่อราชการ และช่องทางรับเรื่องร้องเรียน',
        service_link: 'anti-corruption-policy', priority: 'quarter' },
      { id: 'q3', applicability: [], question_en: 'Are there any unresolved disputes (debt collection, employment, supplier, customer) older than 90 days?',
        question_th: 'มีข้อพิพาทที่ยังค้างคา (เรียกหนี้ พนักงาน ผู้จัดหา ลูกค้า) นานเกิน 90 วันหรือไม่?',
        gap_consequence_en: 'Unresolved disputes age into bigger problems: debts hit prescription periods, witnesses leave, evidence disappears, and the cost of resolution multiplies.',
        gap_consequence_th: 'ข้อพิพาทที่ค้างนานกลายเป็นปัญหาใหญ่ขึ้น: หนี้อาจขาดอายุความ พยานลาออก หลักฐานหาย และค่าใช้จ่ายในการแก้ไขเพิ่มเป็นทวีคูณ',
        recommended_action_en: 'For each old dispute: decide settle, escalate, or write off — within 30 days. Don\'t let things drift.',
        recommended_action_th: 'สำหรับข้อพิพาทเก่า ๆ ตัดสินใจภายใน 30 วัน: เจรจาประนีประนอม ฟ้อง หรือตัดเป็นหนี้สูญ อย่าปล่อยให้ค้าง',
        service_link: 'dispute-triage', priority: 'now' },
      { id: 'q4', applicability: ['ltd', 'ltd_foreign'], question_en: 'If you are raising money / planning an exit / contemplating M&A: do you have an updated cap table, vesting schedules, and clean corporate records?',
        question_th: 'ถ้าคุณกำลังระดมทุน / วางแผน exit / พิจารณาควบรวม คุณมี cap table ปัจจุบัน ตารางการตกได้ของหุ้น และเอกสารบริษัทที่สะอาดหรือไม่?',
        gap_consequence_en: 'Due diligence kills more SME deals than valuation. Missing minutes, untracked share issues, unsigned IP assignments — every gap re-prices or kills the deal.',
        gap_consequence_th: 'การตรวจสอบกิจการ (DD) ทำให้ดีล SME ล่มมากกว่ามูลค่า รายงานการประชุมหาย หุ้นที่ออกโดยไม่บันทึก สัญญาโอน IP ไม่ลงนาม ทุกช่องว่างทำให้ราคาลดหรือดีลพัง',
        recommended_action_en: 'Run a "DD readiness" review 6 months before any expected raise / exit. Fix corporate records, IP chain, and material contracts in advance.',
        recommended_action_th: 'ทำ "DD Readiness Review" 6 เดือนก่อนระดมทุน / exit ที่คาดไว้ จัดเอกสารบริษัท สาย IP และสัญญาสำคัญให้เรียบร้อยล่วงหน้า',
        service_link: 'dd-readiness', priority: 'quarter' },
    ],
  },
];

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
export function getStation(id) {
  return DIY_STATIONS.find(s => s.id === id);
}

export function getApplicableQuestions(stationId, entityType) {
  const station = getStation(stationId);
  if (!station) return [];
  return station.questions.filter(q =>
    !q.applicability || q.applicability.length === 0 || q.applicability.includes(entityType)
  );
}

export function getStationByPainChip(chipId) {
  const chip = PAIN_CHIPS.find(c => c.id === chipId);
  if (!chip) return null;
  if (chip.routes_to[0] === '__all__') return '__all__';
  return chip.routes_to;
}

// Status of a station given a set of answers: 'compliant' | 'at_risk' | 'gap' | 'not_applicable' | 'unanswered'
export function computeStationStatus(stationId, answers, entityType) {
  const questions = getApplicableQuestions(stationId, entityType);
  if (questions.length === 0) return 'not_applicable';
  const answered = questions.map(q => answers[`${stationId}.${q.id}`]).filter(a => a !== undefined);
  if (answered.length === 0) return 'unanswered';
  const yes = answered.filter(a => a === 'yes').length;
  const no = answered.filter(a => a === 'no').length;
  const na = answered.filter(a => a === 'na').length;
  if (no === 0 && yes > 0) return 'compliant';
  if (no >= 2) return 'gap';
  if (no === 1) return 'at_risk';
  if (na > 0 && yes === 0) return 'not_applicable';
  return 'unanswered';
}

export function computeStationScore(stationId, answers, entityType) {
  const questions = getApplicableQuestions(stationId, entityType);
  const total = questions.length;
  if (total === 0) return null;
  const yes = questions.filter(q => answers[`${stationId}.${q.id}`] === 'yes').length;
  const na = questions.filter(q => answers[`${stationId}.${q.id}`] === 'na').length;
  const denom = total - na;
  if (denom <= 0) return null;
  return Math.round((yes / denom) * 100);
}

// Action plan: collect all 'no' answers across all stations, sorted by priority
export function buildActionPlan(answers, entityType) {
  const items = [];
  for (const station of DIY_STATIONS) {
    const questions = getApplicableQuestions(station.id, entityType);
    for (const q of questions) {
      if (answers[`${station.id}.${q.id}`] === 'no') {
        items.push({
          station_id: station.id,
          station_label_en: station.label_en,
          station_label_th: station.label_th,
          question_id: q.id,
          question_en: q.question_en,
          question_th: q.question_th,
          gap_consequence_en: q.gap_consequence_en,
          gap_consequence_th: q.gap_consequence_th,
          recommended_action_en: q.recommended_action_en,
          recommended_action_th: q.recommended_action_th,
          service_link: q.service_link,
          priority: q.priority,
        });
      }
    }
  }
  const order = { now: 0, quarter: 1, year: 2 };
  return items.sort((a, b) => order[a.priority] - order[b.priority]);
}

// Branding: tagline + framework descriptor (per Council Strategist + Shawn approval 2026-04-29)
export const DIY_BRANDING = {
  tagline_en: 'Find the gaps in your business — in 10 minutes.',
  tagline_th: 'ค้นหาช่องโหว่ในธุรกิจของคุณ — ภายใน 10 นาที',
  framework_descriptor_en: 'Built on 50 years of Thai SME work at Dej-Udom & Associates.',
  framework_descriptor_th: 'สรุปจากประสบการณ์ 50 ปีของ Dej-Udom & Associates กับ SME ไทย',
};
