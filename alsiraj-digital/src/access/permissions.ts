import { isEnrolled, isFinal, isGuest, isStudentLike, type Account } from './types'

/**
 * Single permission matrix. Screens ask it what to show and the store asks it again
 * before every write, so hiding a button is never the only protection.
 */
const matrix = {
  'gate.use': (a: Account) => !a.alumni && !isGuest(a),
  /** The campus and the department guide are for students, plus visitors who are choosing a university. */
  'campus.view': (a: Account) => isEnrolled(a) || isGuest(a),
  'settings.view': (a: Account) => !isGuest(a),
  'activation.submit': isEnrolled,
  'photo.submit': isFinal,
  'receipt.view': (a: Account) => a.role === 'executive',
  'receipt.confirm': (a: Account) => a.unit === 'finance',
  'installment.own': isEnrolled,
  'installment.manage': (a: Account) => a.unit === 'finance',
  'vault.view': (a: Account) => a.role === 'executive',
  'vault.request': (a: Account) => a.unit === 'finance',
  'vault.sign.finance': (a: Account) => a.unit === 'finance',
  'vault.sign.executive': (a: Account) => a.unit === 'executive',
  'referral.use': (a: Account) => isStudentLike(a) && (a.alumni === true || (a.stage ?? 1) >= 2),
  'alumni.card': (a: Account) => a.role === 'senior',
  'clearance.use': isFinal,
  'market.order': isEnrolled,
  'campus.order': (a: Account) => isEnrolled(a) || a.role === 'faculty',
  'order.advance': (a: Account) => a.role === 'service',
  'stock.toggle': (a: Account) => a.role === 'service',
  'alert.receive': isEnrolled,
  'alert.send': (a: Account) => a.role === 'faculty',
  /** A notice from the administration to one named student. */
  'direct.send': (a: Account) => a.role === 'executive',
  'group.view': (a: Account) => (isEnrolled(a) || a.role === 'faculty') && !!a.dept,
  'group.post': (a: Account) => a.role === 'faculty' && !!a.dept,
  'group.react': isEnrolled,
  'lost.use': (a: Account) => !isGuest(a) && !a.alumni,
  'offer.view': isEnrolled,
  'exam.view': (a: Account) => isEnrolled(a) || a.role === 'faculty',
  'career.view': (a: Account) => isStudentLike(a) && (a.alumni === true || (a.stage ?? 1) >= 3),
  'rating.submit': isEnrolled,
  'ticket.create': (a: Account) => isEnrolled(a) || a.role === 'faculty',
  'ops.manage': (a: Account) => a.unit === 'executive',
  'partners.view': (a: Account) => isStudentLike(a) || a.role === 'faculty',
  'growth.manage': (a: Account) => a.unit === 'executive',
  'audit.all': (a: Account) => a.role === 'executive',
} satisfies Record<string, (a: Account) => boolean>

export type Permission = keyof typeof matrix
export const PERMISSIONS = Object.keys(matrix) as Permission[]
export const can = (a: Account | null | undefined, p: Permission) => !!a && matrix[p](a)

/** Referral discount carried by a code, from the owner's stage. 0 = no code yet. */
export function referralRate(a: Account): number {
  if (!isStudentLike(a)) return 0
  if (a.alumni) return 5
  // The brief sets 4% for stage 3 and 5% after graduation; final stage keeps 4% until then.
  return { 1: 0, 2: 2, 3: 4, 4: 4 }[a.stage ?? 1]
}
