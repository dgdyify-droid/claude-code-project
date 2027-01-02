import type { IconName } from '../components/Icon'
import { can, type Permission } from './permissions'
import { isEnrolled, type Account } from './types'

export type Group = 'الرئيسية' | 'حسابي' | 'خدمات الحرم' | 'المالية والحوكمة' | 'وحدات مقترحة'
export interface RouteDef {
  path: string
  title: string
  icon: IconName
  group: Group
  allow: Permission | ((a: Account) => boolean)
  /** Priority 3 module: tagged as optional wherever it shows. */
  optional?: boolean
  /** Never acknowledged to accounts without access: it looks like an unknown address. */
  secret?: boolean
}
const everyone = () => true

export const ROUTES: RouteDef[] = [
  { path: '/', title: 'الرئيسية', icon: 'House', group: 'الرئيسية', allow: everyone },
  { path: '/id', title: 'هوية الدخول', icon: 'QrCode', group: 'الرئيسية', allow: 'gate.use' },
  { path: '/tour', title: 'الحرم الجامعي', icon: 'Building2', group: 'الرئيسية', allow: 'campus.view' },
  { path: '/departments', title: 'الأقسام والأقساط', icon: 'GraduationCap', group: 'الرئيسية', allow: 'campus.view' },
  { path: '/group', title: 'قروب القسم', icon: 'MessagesSquare', group: 'الرئيسية', allow: 'group.view', optional: true },
  { path: '/notify', title: 'تنبيه لطالب', icon: 'BellRing', group: 'الرئيسية', allow: 'direct.send' },

  { path: '/activation', title: 'التفعيل السنوي', icon: 'BadgeCheck', group: 'حسابي', allow: 'activation.submit' },
  { path: '/installments', title: 'الأقساط', icon: 'CalendarDays', group: 'حسابي', allow: 'installment.own' },
  { path: '/grad-photo', title: 'صور التخرج', icon: 'Camera', group: 'حسابي', allow: 'photo.submit' },
  { path: '/alumni-card', title: 'بطاقة الخريج الدائمة', icon: 'Award', group: 'حسابي', allow: 'alumni.card' },
  { path: '/referral', title: 'الإحالة والخصومات', icon: 'Gift', group: 'حسابي', allow: 'referral.use' },

  { path: '/market', title: 'شباك الطلبات السريعة', icon: 'ShoppingBasket', group: 'خدمات الحرم', allow: 'market.order' },
  { path: '/library', title: 'المكتبة', icon: 'LibraryBig', group: 'خدمات الحرم', allow: 'campus.order' },
  { path: '/cafeteria', title: 'الكافتيريا', icon: 'UtensilsCrossed', group: 'خدمات الحرم', allow: 'campus.order' },
  { path: '/orders', title: 'طلباتي', icon: 'Package', group: 'خدمات الحرم', allow: 'campus.order' },
  { path: '/stock', title: 'توفر الأصناف', icon: 'ClipboardList', group: 'خدمات الحرم', allow: 'stock.toggle' },

  { path: '/receipts', title: 'مطابقة الوصولات', icon: 'ReceiptText', group: 'المالية والحوكمة', allow: 'receipt.view' },
  { path: '/collections', title: 'الأقساط والتذكيرات', icon: 'Banknote', group: 'المالية والحوكمة', allow: 'receipt.view' },
  { path: '/vault', title: 'خزنة صور التخرج', icon: 'Vault', group: 'المالية والحوكمة', allow: 'vault.view', secret: true },
  { path: '/audit', title: 'سجل التدقيق والتسليم', icon: 'ScrollText', group: 'المالية والحوكمة', allow: 'audit.all', secret: true },

  { path: '/alerts', title: 'التنبيهات والإعلانات', icon: 'BellRing', group: 'وحدات مقترحة', allow: 'alert.receive', optional: true },
  { path: '/compose', title: 'إرسال تنبيه سريع', icon: 'Megaphone', group: 'وحدات مقترحة', allow: 'alert.send', optional: true },
  { path: '/schedule', title: 'محاضراتي', icon: 'Presentation', group: 'وحدات مقترحة', allow: 'alert.send', optional: true },
  { path: '/exams', title: 'جدول الامتحانات', icon: 'BookOpenCheck', group: 'وحدات مقترحة', allow: 'exam.view', optional: true },
  { path: '/clearance', title: 'إجراءات التخرج', icon: 'ClipboardCheck', group: 'وحدات مقترحة', allow: 'clearance.use', optional: true },
  { path: '/career', title: 'التدريب والتوظيف', icon: 'Briefcase', group: 'وحدات مقترحة', allow: 'career.view', optional: true },
  { path: '/ratings', title: 'تقييم المرافق', icon: 'Star', group: 'وحدات مقترحة', allow: 'rating.submit', optional: true },
  { path: '/tickets', title: 'بلاغات الصيانة', icon: 'Wrench', group: 'وحدات مقترحة', allow: 'ticket.create', optional: true },
  { path: '/partners', title: 'المعرض والرعاة', icon: 'Handshake', group: 'وحدات مقترحة', allow: 'partners.view', optional: true },
  { path: '/ops', title: 'المرافق والبلاغات', icon: 'Wrench', group: 'وحدات مقترحة', allow: 'ops.manage', optional: true },
  { path: '/growth', title: 'الإعلانات والشراكات', icon: 'Handshake', group: 'وحدات مقترحة', allow: 'growth.manage', optional: true },

  { path: '/offers', title: 'عروض المتاجر', icon: 'Tag', group: 'خدمات الحرم', allow: 'offer.view' },
  { path: '/lost', title: 'المفقودات والموجودات', icon: 'PackageSearch', group: 'حسابي', allow: 'lost.use' },
  { path: '/account', title: 'الإعدادات', icon: 'Settings', group: 'حسابي', allow: 'settings.view' },
]

export const routeAllowed = (r: RouteDef, a: Account) => (typeof r.allow === 'function' ? r.allow(a) : can(a, r.allow))
export const routesFor = (a: Account) => ROUTES.filter((r) => routeAllowed(r, a))

export type Resolution = { kind: 'guest' } | { kind: 'onboarding' } | { kind: 'page'; route: RouteDef } | { kind: 'denied'; route: RouteDef } | { kind: 'missing' }
export function resolveRoute(path: string, a: Account | null, onboarded: boolean): Resolution {
  if (!a) return { kind: 'guest' }
  if (!onboarded) return { kind: 'onboarding' }
  const route = ROUTES.find((r) => r.path === path)
  if (!route) return { kind: 'missing' }
  if (routeAllowed(route, a)) return { kind: 'page', route }
  return route.secret ? { kind: 'missing' } : { kind: 'denied', route }
}

/** Thumb-reach shortcuts per account. The one in the middle of the bar is the raised button; the rest is under «المزيد». */
export function tabsFor(a: Account): RouteDef[] {
  const paths = a.role === 'guest' ? ['/', '/tour', '/departments']
    : a.alumni ? ['/', '/referral', '/alumni-card', '/career']
    : isEnrolled(a) ? ['/', '/tour', '/id', '/market']
    : a.role === 'faculty' ? ['/', '/group', '/compose', '/id']
    : a.role === 'executive' ? ['/', '/receipts', '/notify', '/vault']
    : ['/', '/stock', '/id', '/lost']
  return paths.map((p) => ROUTES.find((r) => r.path === p)!)
}
/** Names short enough for a tab, a tile or a ring. */
export const SHORT: Record<string, string> = { '/market': 'السوق', '/id': 'الهوية', '/alumni-card': 'بطاقتي', '/referral': 'الإحالة', '/career': 'الفرص', '/compose': 'تنبيه', '/receipts': 'الوصولات', '/vault': 'الخزنة', '/audit': 'السجل', '/stock': 'الأصناف', '/tour': 'الحرم', '/departments': 'الأقسام', '/group': 'القروب', '/notify': 'تنبيه', '/lost': 'المفقودات', '/activation': 'التفعيل', '/collections': 'الأقساط', '/alerts': 'التنبيهات', '/exams': 'الامتحانات', '/clearance': 'التخرج', '/ratings': 'التقييم', '/tickets': 'الصيانة', '/partners': 'المعرض', '/ops': 'المرافق', '/growth': 'الإعلانات', '/offers': 'العروض', '/schedule': 'محاضراتي', '/orders': 'طلباتي' }
