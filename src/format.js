// Formatting and date helpers shared across screens.

export function fmtTHB(n, lang) {
  if (lang === 'th') {
    // Thai owners think in แสน / ล้าน, not k / M.
    const num = (x) => (Number.isInteger(x) ? x : x.toFixed(1)).toString()
    if (n >= 1000000) return `${num(n / 1000000)} ล้านบาท`
    if (n >= 100000) return `${num(n / 100000)} แสนบาท`
    if (n >= 10000) return `${num(n / 10000)} หมื่นบาท`
    return `${n.toLocaleString('th-TH')} บาท`
  }
  if (n >= 1000000) return `฿${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}M`
  if (n >= 1000) return `฿${Math.round(n / 1000)}k`
  return `฿${n.toLocaleString(lang === 'th' ? 'th-TH' : 'en-GB')}`
}

// A range in one unit: "฿55k–210k" / "5.5 หมื่น – 2.1 แสนบาท".
export function fmtRange(a, b, lang) {
  if (lang === 'th') return `${fmtTHB(a, lang).replace(/บาท$/, '').trim()} – ${fmtTHB(b, lang)}`
  return `${fmtTHB(a, lang)}–${fmtTHB(b, lang).replace('฿', '')}`
}

export function fmtDate(iso, lang, opts = { day: 'numeric', month: 'short' }) {
  return new Date(iso).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', opts)
}

export function daysUntil(iso) {
  const a = new Date(); a.setHours(0, 0, 0, 0)
  const b = new Date(iso); b.setHours(0, 0, 0, 0)
  return Math.round((b - a) / 86400000)
}

export function urgency(days) {
  if (days <= 7) return 'risk'
  if (days <= 30) return 'gap'
  return 'idle'
}
