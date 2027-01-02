import type { Account, Role } from '../access/types'
import { referralRate } from '../access/permissions'
import { DEMO_ACCOUNTS } from '../data/accounts'
import { buildInstallments, seedReceipts, tuitionOf, seedReleases, type Installment, type Receipt, type Release } from '../data/finance'
import { seedOrders, type Order } from '../data/catalog'
import { CLEARANCE, seedAlerts, type Alert, type ClearanceId, type ClearanceState } from '../data/academics'
import { FACILITIES, seedTickets, type Ticket } from '../data/services'
import { seedOffers, seedSchools, seedSlots, seedSponsors, type Offer, type School, type Slot, type Sponsor } from '../data/growth'
import { seedLost, seedPosts, type Direct, type LostItem, type Post } from '../data/community'
import { fnv } from '../lib/hash'
import { DAY } from '../lib/format'

export interface Activation { status: 'pending' | 'review' | 'active'; ref: string; receiptNo?: string; at?: number; rejected?: boolean }
export interface PhotoFile { status: 'unpaid' | 'review' | 'paid'; receiptNo?: string; session?: string; rejected?: boolean }
export interface Referral { code: string; uses: { name: string; at: number; rate: number }[] }
export interface Note { id: string; accountId: string; title: string; body: string; to: string; at: number; read: boolean; directId?: string }
export interface GatePass { id: string; accountId: string; at: number }
export interface AuditEntry { id: string; at: number; actorId: string; actor: string; role: Role | 'system'; action: string; detail: string; channel: 'النظام' | 'إشعار' | 'شباك الخدمة' | 'البوابة'; ok: boolean; hash: string }

export interface State {
  version: number
  theme: 'light' | 'dark' | null
  sessionId: string | null
  accounts: Record<string, Account>
  onboarded: Record<string, boolean>
  activation: Record<string, Activation>
  photo: Record<string, PhotoFile>
  installments: Record<string, Installment[]>
  receipts: Receipt[]
  releases: Release[]
  carts: Record<string, Record<string, number>>
  orders: Order[]
  stockOut: string[]
  alerts: Alert[]
  inbox: Note[]
  clearance: Record<string, Record<ClearanceId, ClearanceState>>
  referrals: Record<string, Referral>
  tickets: Ticket[]
  ratings: Record<string, { sum: number; count: number }>
  rated: string[]
  applied: string[]
  expo: string[]
  sponsors: Sponsor[]
  schools: School[]
  slots: Slot[]
  offers: Offer[]
  /** `${accountId}:${offerId}` */
  savedOffers: string[]
  hiddenOffers: string[]
  posts: Post[]
  lost: LostItem[]
  direct: Direct[]
  /** Roles whose on-screen instructions were finished or skipped; '*' means the user skipped all of them. */
  guided: string[]
  gate: GatePass[]
  audit: AuditEntry[]
}
export const VERSION = 5

/** Each entry's fingerprint covers the one before it, so an edited row breaks the chain. */
export function chainAudit(prev: AuditEntry | undefined, e: Omit<AuditEntry, 'hash'>): AuditEntry {
  return { ...e, hash: fnv([prev?.hash ?? 'GENESIS', e.id, e.at, e.actorId, e.action, e.detail, e.ok].join('|')) }
}
export function auditIntact(log: AuditEntry[]) {
  // Newest first. The oldest kept row anchors the check after trimming.
  for (let i = log.length - 2; i >= 0; i--) {
    const { hash, ...rest } = log[i]
    if (chainAudit(log[i + 1], rest).hash !== hash) return false
  }
  return true
}

export const newCode = (a: Account) => `SJ${referralRate(a)}-${fnv(`ref:${a.id}:${a.uid}:${referralRate(a)}`).slice(0, 5)}`
export const activationRef = (uid: string) => `ACT-${fnv(`act:${uid}`).slice(0, 6)}`

export function seed(now = Date.now()): State {
  const accounts = Object.fromEntries(DEMO_ACCOUNTS.map((a) => [a.id, a]))
  const ref = (id: string): Activation => ({ status: 'active', ref: activationRef(accounts[id].uid), receiptNo: '1174' + id.charCodeAt(1), at: now - 70 * DAY })
  const clear = (done: ClearanceId[], waiting: ClearanceId[] = []) =>
    Object.fromEntries(CLEARANCE.map((c) => [c.id, done.includes(c.id) ? 'done' : waiting.includes(c.id) ? 'waiting' : 'open'])) as Record<ClearanceId, ClearanceState>

  const rows: [string, string, string, AuditEntry['channel'], boolean, number][] = [
    ['fi', 'إنشاء طلب صرف', 'ألبومات وإطارات الخريجين، INV-0358', 'النظام', true, 26 * 60],
    ['fi', 'توقيع مالي على طلب صرف', 'ألبومات وإطارات الخريجين', 'النظام', true, 25 * 60],
    ['fc', 'إرسال تنبيه', 'تسليم نموذج الخزف السني، 38 مستلمًا', 'إشعار', true, 21 * 60],
    ['s2', 'إرسال طلب', 'السوبرماركت، طلب 214', 'النظام', true, 22],
    ['mk', 'تحديث حالة طلب', 'طلب 214: جاهز في كيس عند شباك الطلبات السريعة', 'شباك الخدمة', true, 14],
    ['s2', 'تسليم إشعار جاهزية', 'طلب 214 إلى زينب عمر فاضل', 'إشعار', true, 14],
  ]
  let audit: AuditEntry[] = []
  rows.forEach(([id, action, detail, channel, ok, min], i) => {
    const a = accounts[id]
    audit = [chainAudit(audit[0], { id: `seed${i}`, at: now - min * 60_000, actorId: id, actor: a.name, role: a.role, action, detail, channel, ok }), ...audit]
  })

  const note = (id: string, accountId: string, title: string, body: string, to: string, min: number): Note => ({ id, accountId, title, body, to, at: now - min * 60_000, read: false })
  return {
    version: VERSION,
    theme: null,
    sessionId: null,
    accounts,
    onboarded: Object.fromEntries(DEMO_ACCOUNTS.map((a) => [a.id, true])),
    activation: { s1: { status: 'pending', ref: activationRef(accounts.s1.uid) }, s2: ref('s2'), s3: ref('s3'), g4: ref('g4') },
    photo: { g4: { status: 'unpaid' } },
    installments: Object.fromEntries((Object.entries({ s1: 1, s2: 2, s3: 2, g4: 3 })).map(([id, paid]) => [id, buildInstallments(now, paid, tuitionOf(accounts[id].dept))])),
    receipts: seedReceipts(now),
    releases: seedReleases(now),
    carts: {},
    orders: seedOrders(now),
    stockOut: ['m-calc'],
    alerts: seedAlerts(now),
    inbox: [
      note('n1', 's2', 'طلبك 214 جاهز', 'جاهز في كيس عند شباك الطلبات السريعة. اذكر اسمك واستلم.', '/orders', 14),
      note('n2', 'g4', 'طلبك 88 جاهز', 'ملزمة الخزف السني جاهزة للاستلام من المكتبة.', '/orders', 60),
      note('n3', 's1', 'تذكير بالقسط الثاني', 'يستحق القسط الثاني خلال 5 أيام.', '/installments', 180),
      note('n4', 'g4', 'رسم صور التخرج', 'لم يُسجَّل وصل رسم صور التخرج بعد.', '/grad-photo', 300),
      note('n5', 'ex', 'طلب صرف بانتظار توقيعك', 'وقّعت المالية طلبًا بمبلغ 1,350,000 د.ع.', '/vault', 25 * 60),
      note('n6', 'fi', '3 وصولات بانتظار المطابقة', 'راجع أرقام الوصولات مع سجل الشباك.', '/receipts', 50),
    ],
    clearance: { g4: clear(['library', 'labs', 'project'], []) },
    referrals: {
      s3: { code: newCode(accounts.s3), uses: [{ name: 'طالب جديد، المحاسبة', at: now - 33 * DAY, rate: 4 }] },
      al: { code: newCode(accounts.al), uses: [{ name: 'طالبة جديدة، التخدير', at: now - 80 * DAY, rate: 5 }, { name: 'طالب جديد، الأشعة', at: now - 61 * DAY, rate: 5 }] },
    },
    tickets: seedTickets(now),
    ratings: Object.fromEntries(FACILITIES.map((f) => [f.id, { sum: f.sum, count: f.count }])),
    rated: [],
    applied: [],
    expo: [],
    sponsors: seedSponsors(),
    schools: seedSchools(),
    slots: seedSlots(),
    offers: seedOffers(now),
    savedOffers: [],
    hiddenOffers: [],
    posts: seedPosts(now),
    lost: seedLost(now),
    direct: [],
    guided: [],
    gate: [
      { id: 'p1', accountId: 's2', at: now - 5 * 3_600_000 },
      { id: 'p2', accountId: 'g4', at: now - 4 * 3_600_000 },
      { id: 'p3', accountId: 's1', at: now - 3 * 3_600_000 },
      { id: 'p4', accountId: 's3', at: now - 6 * 3_600_000 },
      { id: 'p5', accountId: 'fc', at: now - 5.5 * 3_600_000 },
    ],
    audit,
  }
}
