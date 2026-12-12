// Non-component helpers for the UI kit.
import {
  BuildingsIcon, SealCheckIcon, StorefrontIcon, UsersThreeIcon, AirplaneTiltIcon, ReceiptIcon,
  BankIcon, FileTextIcon, ShoppingBagIcon, LockKeyIcon, LightbulbIcon, TrendUpIcon,
} from '@phosphor-icons/react'
import { daysUntil, fmtDate } from '../format'

export const STATION_ICONS = {
  'business-setup': BuildingsIcon, licensing: SealCheckIcon, premises: StorefrontIcon, people: UsersThreeIcon,
  'foreign-workforce': AirplaneTiltIcon, 'tax-accounting': ReceiptIcon, 'money-banking': BankIcon,
  contracts: FileTextIcon, 'sales-marketing': ShoppingBagIcon, 'data-pdpa': LockKeyIcon, ip: LightbulbIcon,
  'governance-events': TrendUpIcon,
}

export function statusLabel(status, t) {
  return {
    ok: t('On track', 'เรียบร้อย'),
    gap: t('Needs work', 'ต้องแก้ไข'),
    risk: t('At risk', 'มีความเสี่ยง'),
    idle: t('Not checked', 'ยังไม่ตรวจ'),
    na: t('Doesn’t apply', 'ไม่เกี่ยวข้อง'),
  }[status]
}

export function dueText(iso, t, lang) {
  const n = daysUntil(iso)
  if (n < 0) return t(`${-n} days overdue`, `เลยกำหนด ${-n} วัน`)
  if (n === 0) return t('Due today', 'ครบกำหนดวันนี้')
  if (n === 1) return t('Due tomorrow', 'ครบกำหนดพรุ่งนี้')
  if (n <= 45) return t(`In ${n} days`, `อีก ${n} วัน`)
  return fmtDate(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' })
}
