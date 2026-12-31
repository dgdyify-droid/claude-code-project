import { DEPTS } from './accounts'
import { DAY } from '../lib/format'

export const ACTIVATION_FEE = 10_000
export const PHOTO_FEE = 30_000
export const TUITION = 3_000_000
export const ACADEMIC_YEAR = '2026 – 2027'
export const VAULT_PIN = '2024'

export interface Installment { no: number; label: string; amount: number; due: number; paidAt?: number; ackAt?: number; remindedAt?: number }
export interface Receipt { id: string; type: 'activation' | 'photo'; accountId?: string; name: string; dept: string; amount: number; receiptNo: string; at: number; status: 'review' | 'confirmed' | 'rejected' }
export interface Signature { by: string; at: number }
export interface Release { id: string; title: string; beneficiary: string; kind: 'تصوير' | 'طباعة'; amount: number; at: number; invoice: string; finance?: Signature; executive?: Signature; rejected?: Signature }

/** students = [stage 1..4]; billed = first two installments, now due. */
export const DEPT_STATS = [
  { dept: DEPTS[0], students: [142, 118, 96, 71], activated: 361, photoPaid: 54, collected: 571_500_000 },
  { dept: DEPTS[1], students: [168, 131, 104, 82], activated: 402, photoPaid: 61, collected: 604_500_000 },
  { dept: DEPTS[2], students: [96, 84, 61, 48], activated: 251, photoPaid: 37, collected: 398_250_000 },
  { dept: DEPTS[3], students: [88, 73, 59, 45], activated: 214, photoPaid: 30, collected: 321_000_000 },
  { dept: DEPTS[4], students: [54, 47, 38, 29], activated: 149, photoPaid: 22, collected: 229_500_000 },
].map((d) => {
  const total = d.students.reduce((a, b) => a + b, 0)
  return { ...d, total, billed: (total * TUITION) / 2 }
})
const sum = (k: 'total' | 'activated' | 'photoPaid' | 'collected' | 'billed') => DEPT_STATS.reduce((a, d) => a + d[k], 0)
export const TOTALS = {
  students: sum('total'),
  activated: sum('activated'),
  photoPaid: sum('photoPaid'),
  collected: sum('collected'),
  billed: sum('billed'),
  finals: DEPT_STATS.reduce((a, d) => a + d.students[3], 0),
}

/** Headcount an alert reaches. Empty dept or stage means everyone. */
export const audienceSize = (dept?: string, stage?: number) =>
  DEPT_STATS.filter((d) => !dept || d.dept === dept).reduce((a, d) => a + (stage ? d.students[stage - 1] : d.total), 0)

export function buildInstallments(now: number, paidCount: number, discount = 0): Installment[] {
  const each = Math.round((TUITION * (1 - discount / 100)) / 4)
  const labels = ['القسط الأول', 'القسط الثاني', 'القسط الثالث', 'القسط الرابع']
  return labels.map((label, i) => {
    const due = now + (i - paidCount) * 62 * DAY + 5 * DAY
    return { no: i + 1, label, amount: each, due, paidAt: i < paidCount ? due - 3 * DAY : undefined, remindedAt: i === paidCount ? now - 3 * 3_600_000 : undefined }
  })
}

export const seedReceipts = (now: number): Receipt[] => [
  { id: 'r1', type: 'activation', name: 'مريم سعدون حمد', dept: DEPTS[1], amount: ACTIVATION_FEE, receiptNo: '118204', at: now - 50 * 60_000, status: 'review' },
  { id: 'r2', type: 'photo', name: 'يوسف رعد جبار', dept: DEPTS[2], amount: PHOTO_FEE, receiptNo: '118197', at: now - 3 * 3_600_000, status: 'review' },
  { id: 'r3', type: 'activation', name: 'عبد الله فراس نوري', dept: DEPTS[4], amount: ACTIVATION_FEE, receiptNo: '118165', at: now - 20 * 3_600_000, status: 'review' },
]

export const seedReleases = (now: number): Release[] => [
  { id: 'v1', title: 'جلسة التصوير الخارجية', beneficiary: 'استوديو التصوير المتعاقد', kind: 'تصوير', amount: 1_800_000, invoice: 'INV-0311', at: now - 40 * DAY, finance: { by: 'رنا محمد علي', at: now - 39 * DAY }, executive: { by: 'د. سعد عبد الرحمن', at: now - 38 * DAY } },
  { id: 'v2', title: 'طباعة الدفعة الأولى من الصور', beneficiary: 'المطبعة المتعاقدة', kind: 'طباعة', amount: 1_150_000, invoice: 'INV-0342', at: now - 16 * DAY, finance: { by: 'رنا محمد علي', at: now - 16 * DAY }, executive: { by: 'د. سعد عبد الرحمن', at: now - 15 * DAY } },
  { id: 'v3', title: 'ألبومات وإطارات الخريجين', beneficiary: 'المطبعة المتعاقدة', kind: 'طباعة', amount: 1_350_000, invoice: 'INV-0358', at: now - 26 * 3_600_000, finance: { by: 'رنا محمد علي', at: now - 25 * 3_600_000 } },
]
