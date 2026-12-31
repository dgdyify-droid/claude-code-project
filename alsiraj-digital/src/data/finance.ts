import { DEPARTMENTS, deptOf } from './departments'
import { DEPTS } from './accounts'
import { DAY } from '../lib/format'

export const ACTIVATION_FEE = 10_000
export const PHOTO_FEE = 30_000
/** Placeholder yearly fee per department; see departments.ts. */
export const tuitionOf = (dept?: string) => deptOf(dept)?.fee ?? DEPARTMENTS[4].fee
export const ACADEMIC_YEAR = '2026 – 2027'
export const VAULT_PIN = '2024'

export interface Installment { no: number; label: string; amount: number; due: number; paidAt?: number; ackAt?: number; remindedAt?: number }
export interface Receipt { id: string; type: 'activation' | 'photo'; accountId?: string; name: string; dept: string; amount: number; receiptNo: string; at: number; status: 'review' | 'confirmed' | 'rejected' }
export interface Signature { by: string; at: number }
export interface Release { id: string; title: string; beneficiary: string; kind: 'تصوير' | 'طباعة'; amount: number; at: number; invoice: string; finance?: Signature; executive?: Signature; rejected?: Signature }

/** students = [stage 1, 2, 3, final]; billed = first two installments, now due. */
export const DEPT_STATS = ([
  [[120, 112, 90, 64], 312, 48, 0.74],
  [[140, 122, 98, 60], 338, 44, 0.71],
  [[96, 88, 70, 41], 236, 30, 0.66],
  [[84, 76, 58, 38], 198, 27, 0.69],
  [[62, 54, 45, 28], 141, 20, 0.62],
  [[48, 41, 33, 20], 104, 15, 0.58],
  [[72, 60, 47, 29], 159, 20, 0.64],
] as [number[], number, number, number][]).map(([students, activated, photoPaid, rate], i) => {
  const { name: dept, fee } = DEPARTMENTS[i]
  const total = students.reduce((a, b) => a + b, 0)
  const billed = (total * fee) / 2
  return { dept, students, activated, photoPaid, total, billed, collected: Math.round((billed * rate) / 250_000) * 250_000 }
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

export function buildInstallments(now: number, paidCount: number, tuition: number, discount = 0): Installment[] {
  const each = Math.round((tuition * (1 - discount / 100)) / 4)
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
