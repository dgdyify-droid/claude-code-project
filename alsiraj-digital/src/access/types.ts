export type Role = 'guest' | 'student' | 'senior' | 'faculty' | 'executive' | 'service'
export type Stage = 1 | 2 | 3 | 4
export type Desk = 'market' | 'library' | 'cafeteria'
export type Unit = 'executive' | 'finance'

export interface Account {
  id: string
  role: Role
  name: string
  title: string
  uid: string
  phone: string
  dept?: string
  stage?: Stage
  alumni?: boolean
  unit?: Unit
  desk?: Desk
  shift?: string
}

export const isStudentLike = (a: Account) => a.role === 'student' || a.role === 'senior'
export const isEnrolled = (a: Account) => isStudentLike(a) && !a.alumni
export const isGuest = (a: Account) => a.role === 'guest'
export const isFinal = (a: Account) => a.role === 'senior' && !a.alumni

export const ROLE_LABEL: Record<Role, string> = {
  guest: 'زائر',
  student: 'طالب',
  senior: 'طالب منتهٍ / خريج',
  faculty: 'عضو هيئة تدريسية',
  executive: 'الإدارة التنفيذية والمالية',
  service: 'مكتب الخدمات',
}
export const STAGE_LABEL: Record<Stage, string> = {
  1: 'المرحلة الأولى',
  2: 'المرحلة الثانية',
  3: 'المرحلة الثالثة',
  4: 'المرحلة المنتهية',
}
export const DESK_LABEL: Record<Desk, string> = {
  market: 'السوبرماركت',
  library: 'المكتبة',
  cafeteria: 'الكافتيريا',
}
