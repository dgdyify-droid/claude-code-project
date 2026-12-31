import { can, referralRate, type Permission } from '../access/permissions'
import { DESK_LABEL, STAGE_LABEL, type Account, type Desk, type Stage } from '../access/types'
import { ACTIVATION_FEE, audienceSize, buildInstallments, PHOTO_FEE, TOTALS, type Release } from '../data/finance'
import { DESK_COPY, itemById, lineTotal, ORDER_STEPS, type Order, type OrderStatus } from '../data/catalog'
import { ALERT_KIND, alertReaches, CLEARANCE, type Alert, type ClearanceId } from '../data/academics'
import { SCHOOL_STEPS, type Sponsor } from '../data/growth'
import { TICKET_STEPS, type Ticket } from '../data/services'
import { count, iqd, num } from '../lib/format'
import { navigate } from '../lib/router'
import { getMe, useStore } from './index'
import { activationRef, chainAudit, newCode, seed, type AuditEntry, type State } from './state'
import { toast } from './toast'

const get = () => useStore.getState()
const set = (p: Partial<State> | ((s: State) => Partial<State>)) => useStore.setState(p)
const uid = () => Math.random().toString(36).slice(2, 10)

/* ---------- audit, notifications, authorisation ---------- */

function log(action: string, detail: string, channel: AuditEntry['channel'] = 'النظام', ok = true, actor?: Account) {
  const a = actor ?? getMe()
  set((s) => ({
    audit: [
      chainAudit(s.audit[0], { id: uid(), at: Date.now(), actorId: a?.id ?? 'system', actor: a?.name ?? 'النظام', role: a?.role ?? 'system', action, detail, channel, ok }),
      ...s.audit,
    ].slice(0, 160),
  }))
}
function notify(accountId: string | undefined, title: string, body: string, to: string) {
  const target = accountId && get().accounts[accountId]
  if (!target) return
  set((s) => ({ inbox: [{ id: uid(), accountId: target.id, title, body, to, at: Date.now(), read: false }, ...s.inbox].slice(0, 80) }))
  log('تسليم إشعار', `${title}، إلى ${target.name}`, 'إشعار')
}
/** Every write passes here. A refusal is logged and shown, never silent. */
function allow(p: Permission, what: string): Account | null {
  const me = getMe()
  if (me && can(me, p)) return me
  log('محاولة مرفوضة', what, 'النظام', false)
  toast('هذا الإجراء خارج صلاحيات حسابك', what, 'bad')
  return null
}
export const denyRoute = (path: string) => log('محاولة وصول مرفوضة', `المسار ${path}`, 'النظام', false)

/* ---------- session ---------- */

export function signIn(id: string) {
  const a = get().accounts[id]
  if (!a) return
  set({ sessionId: id })
  navigate('/')
  log('دخول إلى الحساب', a.title)
  toast(`أنت الآن في حساب: ${a.title}`, a.name, 'info')
}
export function signOut() {
  log('تسجيل خروج', getMe()?.title ?? '')
  set({ sessionId: null })
  navigate('/')
  toast('سُجّل خروجك', undefined, 'info')
}
export function setTheme(theme: 'light' | 'dark') {
  set({ theme })
  toast(theme === 'dark' ? 'الوضع الداكن مفعّل' : 'الوضع الفاتح مفعّل', undefined, 'info')
}
export function resetDemo() {
  const { theme } = get()
  set({ ...seed(), theme })
  navigate('/')
  toast('أُعيدت البيانات التجريبية إلى حالتها الأولى', undefined, 'info')
}

export interface Registration { name: string; phone: string; dept: string; stage: Stage; shift: string; code: string }
export function findReferrer(code: string) {
  const c = code.trim().toUpperCase()
  if (!c) return null
  const s = get()
  const hit = Object.entries(s.referrals).find(([, r]) => r.code === c)
  return hit ? { owner: s.accounts[hit[0]], rate: referralRate(s.accounts[hit[0]]) } : null
}
export function register(r: Registration) {
  const id = `me-${uid()}`
  const ref = r.stage === 1 ? findReferrer(r.code) : null
  const uidNo = `SJ${String(new Date().getFullYear()).slice(2)}-${10000 + Math.floor(Math.random() * 89999)}`
  const account: Account = { id, role: r.stage === 4 ? 'senior' : 'student', stage: r.stage, name: r.name.trim(), title: r.stage === 4 ? 'المرحلة المنتهية' : `طالب، ${STAGE_LABEL[r.stage]}`, dept: r.dept, uid: uidNo, phone: r.phone, shift: r.shift }
  const now = Date.now()
  set((s) => ({
    accounts: { ...s.accounts, [id]: account },
    onboarded: { ...s.onboarded, [id]: false },
    activation: { ...s.activation, [id]: { status: 'pending', ref: activationRef(uidNo) } },
    installments: { ...s.installments, [id]: buildInstallments(now, 0, ref?.rate ?? 0) },
    ...(r.stage === 4 ? { photo: { ...s.photo, [id]: { status: 'unpaid' as const } }, clearance: { ...s.clearance, [id]: Object.fromEntries(CLEARANCE.map((c) => [c.id, 'open'])) as State['clearance'][string] } } : {}),
    ...(ref ? { referrals: { ...s.referrals, [ref.owner.id]: { ...s.referrals[ref.owner.id], uses: [{ name: `طالب جديد، ${r.dept}`, at: now, rate: ref.rate }, ...s.referrals[ref.owner.id].uses] } } } : {}),
    sessionId: id,
  }))
  navigate('/')
  log('إنشاء حساب', `${account.title}، ${r.dept}`)
  if (ref) notify(ref.owner.id, 'استُخدم رمز الإحالة الخاص بك', `سجّل طالب جديد برمزك وحصل على خصم ${ref.rate}%.`, '/referral')
  toast('أُنشئ حسابك', 'بقيت جولة تعريفية قصيرة قبل الدخول.')
}
export function finishOnboarding() {
  const me = getMe()
  if (!me) return
  set((s) => ({ onboarded: { ...s.onboarded, [me.id]: true } }))
  navigate('/')
  log('إكمال الجولة التعريفية', me.title)
  toast('أهلًا بك في منظومة السراج', 'أصبحت لوحتك جاهزة.')
}
export function replayOnboarding() {
  const me = getMe()
  if (me) set((s) => ({ onboarded: { ...s.onboarded, [me.id]: false } }))
}
export function readNote(id: string) {
  set((s) => ({ inbox: s.inbox.map((n) => (n.id === id ? { ...n, read: true } : n)) }))
}
export function readAllNotes() {
  const me = getMe()
  set((s) => ({ inbox: s.inbox.map((n) => (n.accountId === me?.id ? { ...n, read: true } : n)) }))
  toast('عُلّمت الإشعارات كمقروءة', undefined, 'info')
}

/* ---------- gate ---------- */

export function gateScan() {
  const me = allow('gate.use', 'دخول البوابة')
  if (!me) return
  set((s) => ({ gate: [{ id: uid(), accountId: me.id, at: Date.now() }, ...s.gate] }))
  log('مسح هوية الدخول', me.uid, 'البوابة')
  toast('سُمح بالدخول', 'سُجّل المرور من البوابة الرئيسية.')
}

/* ---------- fees and receipts ---------- */

const dupReceipt = (no: string) => get().receipts.some((r) => r.receiptNo === no && r.status !== 'rejected')
function submitReceipt(type: 'activation' | 'photo', receiptNo: string): boolean {
  const me = allow(type === 'activation' ? 'activation.submit' : 'photo.submit', 'إرسال وصل')
  if (!me) return false
  if (dupReceipt(receiptNo)) {
    toast('رقم الوصل مسجَّل مسبقًا', 'تأكد من الرقم المطبوع أعلى الوصل.', 'bad')
    return false
  }
  const amount = type === 'activation' ? ACTIVATION_FEE : PHOTO_FEE
  set((s) => ({
    receipts: [{ id: uid(), type, accountId: me.id, name: me.name, dept: me.dept ?? '', amount, receiptNo, at: Date.now(), status: 'review' }, ...s.receipts],
    ...(type === 'activation'
      ? { activation: { ...s.activation, [me.id]: { ...s.activation[me.id], status: 'review' as const, receiptNo, rejected: false } } }
      : { photo: { ...s.photo, [me.id]: { ...s.photo[me.id], status: 'review' as const, receiptNo, rejected: false } } }),
  }))
  log(type === 'activation' ? 'إرسال وصل التفعيل' : 'إرسال وصل صور التخرج', `وصل ${receiptNo}`)
  notify('fi', 'وصل جديد بانتظار المطابقة', `${me.name}، ${iqd(amount)}`, '/receipts')
  toast('وصل الرقم إلى الشؤون المالية', 'تتغير الحالة بعد مطابقة الوصل.')
  return true
}
export const submitActivation = (no: string) => submitReceipt('activation', no)
export const submitPhotoFee = (no: string) => submitReceipt('photo', no)

export function resolveReceipt(id: string, ok: boolean) {
  if (!allow('receipt.confirm', 'مطابقة وصل')) return
  const r = get().receipts.find((x) => x.id === id)
  if (!r || r.status !== 'review') return
  const { accountId: aid, type } = r
  set((s) => ({
    receipts: s.receipts.map((x) => (x.id === id ? { ...x, status: ok ? 'confirmed' : 'rejected' } : x)),
    ...(aid && type === 'activation' ? { activation: { ...s.activation, [aid]: { ...s.activation[aid], status: ok ? 'active' : 'pending', at: Date.now(), rejected: !ok } } } : {}),
    ...(aid && type === 'photo' ? { photo: { ...s.photo, [aid]: { ...s.photo[aid], status: ok ? 'paid' : 'unpaid', rejected: !ok } } } : {}),
  }))
  const what = type === 'activation' ? 'التفعيل السنوي' : 'صور التخرج'
  log(ok ? 'تأكيد وصل' : 'رفض وصل', `${what}، وصل ${r.receiptNo}، ${r.name}`)
  notify(aid, ok ? `تأكد وصل ${what}` : `لم يُطابق وصل ${what}`, ok ? (type === 'activation' ? 'حسابك مفعّل لهذا العام الدراسي.' : 'يمكنك الآن حجز موعد جلسة التصوير.') : 'راجع الرقم المطبوع على الوصل وأعد إرساله.', type === 'activation' ? '/activation' : '/grad-photo')
  toast(ok ? 'تأكد الوصل' : 'رُفض الوصل', `${r.name}، ${what}`, ok ? 'ok' : 'warn')
}
export function bookSession(session: string) {
  const me = allow('photo.submit', 'حجز جلسة التصوير')
  if (!me) return
  set((s) => ({ photo: { ...s.photo, [me.id]: { ...s.photo[me.id], session } } }))
  log('حجز جلسة تصوير', session)
  toast('حُجز موعد التصوير', session)
}

export function ackInstallment(no: number) {
  const me = allow('installment.own', 'إقرار قسط')
  if (!me) return
  set((s) => ({ installments: { ...s.installments, [me.id]: s.installments[me.id].map((i) => (i.no === no ? { ...i, ackAt: Date.now() } : i)) } }))
  log('إقرار الاطلاع على تذكير', `القسط ${no}`)
  toast('سُجّل اطلاعك على التذكير', 'لا يعني الإقرار أن القسط مسدَّد.')
}
export function remindInstallment(accountId: string, no: number) {
  if (!allow('installment.manage', 'إرسال تذكير')) return
  set((s) => ({ installments: { ...s.installments, [accountId]: s.installments[accountId].map((i) => (i.no === no ? { ...i, remindedAt: Date.now(), ackAt: undefined } : i)) } }))
  const a = get().accounts[accountId]
  const i = get().installments[accountId].find((x) => x.no === no)!
  notify(accountId, `تذكير: ${i.label}`, `المبلغ ${iqd(i.amount)}. أكّد الاطلاع من صفحة الأقساط.`, '/installments')
  toast('أُرسل التذكير', a.name)
}
export function recordInstallment(accountId: string, no: number) {
  if (!allow('installment.manage', 'تسجيل تسديد')) return
  set((s) => ({ installments: { ...s.installments, [accountId]: s.installments[accountId].map((i) => (i.no === no ? { ...i, paidAt: Date.now() } : i)) } }))
  const a = get().accounts[accountId]
  log('تسجيل تسديد قسط', `${a.name}، القسط ${no}`)
  notify(accountId, 'سُجّل تسديد القسط', `القسط ${no} مسدَّد في سجل المالية.`, '/installments')
  toast('سُجّل التسديد', a.name)
}

/* ---------- graduation photo vault ---------- */

export function vaultTotals(s: State) {
  const payers = TOTALS.photoPaid + s.receipts.filter((r) => r.type === 'photo' && r.status === 'confirmed').length
  const collected = payers * PHOTO_FEE
  const live = s.releases.filter((r) => !r.rejected)
  const of = (f: (r: Release) => boolean) => live.filter(f).reduce((a, r) => a + r.amount, 0)
  const released = of((r) => !!r.finance && !!r.executive)
  const pending = of((r) => !r.finance || !r.executive)
  return { payers, finals: TOTALS.finals, collected, released, pending, balance: collected - released, free: collected - released - pending }
}
export function requestRelease(r: Pick<Release, 'title' | 'beneficiary' | 'kind' | 'amount' | 'invoice'>): boolean {
  if (!allow('vault.request', 'طلب صرف')) return false
  if (r.amount > vaultTotals(get()).free) {
    toast('المبلغ أكبر من المتاح في الخزنة', `المتاح ${iqd(vaultTotals(get()).free)}`, 'bad')
    return false
  }
  set((s) => ({ releases: [{ ...r, id: uid(), at: Date.now() }, ...s.releases] }))
  log('إنشاء طلب صرف', `${r.title}، ${iqd(r.amount)}`)
  toast('أُنشئ طلب الصرف', 'لا يُصرف قبل توقيعين من حسابين مختلفين.')
  return true
}
export function signRelease(id: string) {
  const me = getMe()
  const side = me?.unit === 'finance' ? 'finance' : 'executive'
  if (!allow(side === 'finance' ? 'vault.sign.finance' : 'vault.sign.executive', 'توقيع طلب صرف') || !me) return
  const before = get().releases.find((r) => r.id === id)
  if (!before || before[side] || before.rejected) return
  set((s) => ({ releases: s.releases.map((r) => (r.id === id ? { ...r, [side]: { by: me.name, at: Date.now() } } : r)) }))
  const r = get().releases.find((x) => x.id === id)!
  log(side === 'finance' ? 'توقيع مالي على طلب صرف' : 'توقيع تنفيذي على طلب صرف', `${r.title}، ${iqd(r.amount)}`)
  if (r.finance && r.executive) {
    log('صرف من خزنة صور التخرج', `${r.title}، ${iqd(r.amount)}`)
    toast('اكتمل التوقيعان وصُرف المبلغ', `${iqd(r.amount)} إلى ${r.beneficiary}`)
  } else {
    notify(side === 'finance' ? 'ex' : 'fi', 'طلب صرف بانتظار توقيعك', `${r.title}، ${iqd(r.amount)}`, '/vault')
    toast('سُجّل توقيعك', 'بقي توقيع الطرف الثاني.', 'info')
  }
}
export function rejectRelease(id: string) {
  const me = allow('vault.view', 'رفض طلب صرف')
  if (!me) return
  const r = get().releases.find((x) => x.id === id)
  if (!r || (r.finance && r.executive)) return
  set((s) => ({ releases: s.releases.map((x) => (x.id === id ? { ...x, rejected: { by: me.name, at: Date.now() } } : x)) }))
  log('رفض طلب صرف', `${r.title}، ${iqd(r.amount)}`)
  toast('رُفض طلب الصرف', 'عاد المبلغ إلى المتاح في الخزنة.', 'warn')
}
export const vaultOpened = (ok: boolean) => {
  log(ok ? 'فتح الخزنة' : 'رمز خزنة غير صحيح', 'خزنة صور التخرج', 'النظام', ok)
  toast(ok ? 'فُتحت الخزنة' : 'الرمز غير صحيح', ok ? 'تُقفل تلقائيًا عند مغادرة الصفحة.' : 'سُجّلت المحاولة.', ok ? 'ok' : 'bad')
}

/* ---------- orders ---------- */

export const cartKey = (accountId: string, desk: Desk) => `${accountId}:${desk}`
export function setQty(itemId: string, qty: number) {
  const it = itemById(itemId)!
  const me = allow(it.desk === 'market' ? 'market.order' : 'campus.order', 'تعديل السلة')
  if (!me) return
  const k = cartKey(me.id, it.desk)
  const prev = get().carts[k]?.[itemId] ?? 0
  set((s) => {
    const cart = { ...s.carts[k] }
    if (qty <= 0) delete cart[itemId]
    else cart[itemId] = Math.min(qty, 20)
    return { carts: { ...s.carts, [k]: cart } }
  })
  if (qty > prev) toast('أُضيف إلى السلة', it.name)
  else if (qty <= 0) toast('أُزيل من السلة', it.name, 'info')
  else toast('عُدّلت الكمية', it.name, 'info')
}
export function placeOrder(desk: Desk, name: string, slot: string, note: string): Order | null {
  const me = allow(desk === 'market' ? 'market.order' : 'campus.order', 'إرسال طلب')
  if (!me) return null
  const s = get()
  const k = cartKey(me.id, desk)
  const lines = Object.entries(s.carts[k] ?? {}).filter(([id]) => !s.stockOut.includes(id)).map(([id, qty]) => ({ id, qty }))
  if (!lines.length) {
    toast('السلة فارغة', 'أضف منتجًا متوفرًا أولًا.', 'warn')
    return null
  }
  const now = Date.now()
  const order: Order = { id: uid(), no: Math.max(...s.orders.filter((o) => o.desk === desk).map((o) => o.no), 0) + 1, desk, accountId: me.id, name: name.trim(), lines, total: lineTotal(lines), slot, note: note.trim(), status: 0, at: now, times: [now] }
  set({ orders: [order, ...s.orders], carts: { ...s.carts, [k]: {} } })
  log('إرسال طلب', `${DESK_LABEL[desk]}، طلب ${order.no}`)
  notify({ market: 'mk', library: 'lb', cafeteria: 'cf' }[desk], `طلب جديد رقم ${order.no}`, `${order.name}، ${iqd(order.total)}`, '/')
  toast(`أُرسل الطلب رقم ${order.no}`, 'يصلك إشعار عند الجاهزية، والدفع نقدًا عند الاستلام.')
  return order
}
export function advanceOrder(id: string) {
  const me = allow('order.advance', 'تحديث حالة طلب')
  if (!me) return
  const o = get().orders.find((x) => x.id === id)
  if (!o || o.status === 3) return
  if (o.desk !== me.desk) return void toast('الطلب يخص مكتبًا آخر', undefined, 'bad')
  const status = (o.status + 1) as OrderStatus
  set((s) => ({ orders: s.orders.map((x) => (x.id === id ? { ...x, status, times: Object.assign([...x.times], { [status]: Date.now() }) } : x)) }))
  const step = ORDER_STEPS[o.desk][status]
  log('تحديث حالة طلب', `طلب ${o.no}: ${step}`, 'شباك الخدمة')
  if (status === 2) notify(o.accountId, `طلبك ${o.no} جاهز`, `${step}. ${DESK_COPY[o.desk].tell}`, '/orders')
  toast(`طلب ${o.no}: ${step}`, status === 3 ? `استُلم نقدًا ${iqd(o.total)}` : o.name)
}
export function toggleStock(itemId: string) {
  if (!allow('stock.toggle', 'تعديل التوفر')) return
  const out = get().stockOut.includes(itemId)
  set((s) => ({ stockOut: out ? s.stockOut.filter((x) => x !== itemId) : [...s.stockOut, itemId] }))
  const name = itemById(itemId)!.name
  log('تعديل توفر منتج', `${name}: ${out ? 'متوفر' : 'نفد'}`)
  toast(out ? 'أصبح المنتج متوفرًا' : 'أُخفي المنتج من الطلب', name, out ? 'ok' : 'warn')
}

/* ---------- referral, clearance, graduation ---------- */

export function generateCode() {
  const me = allow('referral.use', 'توليد رمز إحالة')
  if (!me) return
  set((s) => ({ referrals: { ...s.referrals, [me.id]: { code: newCode(me), uses: s.referrals[me.id]?.uses ?? [] } } }))
  log('توليد رمز إحالة', `خصم ${referralRate(me)}%`)
  toast('أُنشئ رمز الإحالة', `يمنح الطالب الجديد خصم ${referralRate(me)}%.`)
}
export function requestClearance(id: ClearanceId) {
  const me = allow('clearance.use', 'طلب براءة ذمة')
  if (!me) return
  if (get().clearance[me.id]?.[id] !== 'open') return
  if (id === 'finance' && get().installments[me.id].some((i) => !i.paidAt)) return void toast('بقي قسط غير مسدَّد', 'تتاح براءة الذمة المالية بعد تسجيل تسديده.', 'warn')
  const step = CLEARANCE.find((c) => c.id === id)!
  const put = (state: 'waiting' | 'done') => set((s) => ({ clearance: { ...s.clearance, [me.id]: { ...s.clearance[me.id], [id]: state } } }))
  put('waiting')
  log('طلب إجراء تخرج', step.label)
  toast('أُرسل الطلب', `بانتظار رد ${step.by}. يحاكي النموذج الموافقة بعد ثوانٍ.`, 'info')
  setTimeout(() => {
    put('done')
    notify(me.id, `اكتمل: ${step.label}`, `وافقت ${step.by} على الطلب.`, '/clearance')
    toast(`اكتمل: ${step.label}`, step.by)
  }, 2600)
}
export function graduate() {
  const me = allow('clearance.use', 'إصدار بطاقة الخريج')
  if (!me) return
  const c = get().clearance[me.id]
  if (!c || Object.values(c).some((x) => x !== 'done')) return void toast('لم تكتمل إجراءات التخرج', undefined, 'warn')
  const alumni: Account = { ...me, alumni: true, title: 'خريج' }
  set((s) => ({ accounts: { ...s.accounts, [me.id]: alumni }, referrals: { ...s.referrals, [me.id]: { code: newCode(alumni), uses: s.referrals[me.id]?.uses ?? [] } } }))
  navigate('/alumni-card')
  log('إصدار بطاقة الخريج الدائمة', me.uid)
  toast('مبارك التخرج', 'صدرت بطاقة الخريج الدائمة ورمز الخصم 5%.')
}

/* ---------- academics ---------- */

export function sendAlert(a: Pick<Alert, 'kind' | 'body' | 'dept' | 'stage' | 'course' | 'room' | 'day'>): boolean {
  const me = allow('alert.send', 'إرسال تنبيه')
  if (!me) return false
  const alert: Alert = { ...a, id: uid(), title: `${ALERT_KIND[a.kind]}: ${a.course}`, from: me.name, fromId: me.id, at: Date.now(), readBase: 0, readBy: [] }
  set((s) => ({ alerts: [alert, ...s.alerts] }))
  const size = audienceSize(a.dept, a.stage)
  log('إرسال تنبيه', `${alert.title}، ${num(size)} مستلمًا`, 'إشعار')
  Object.values(get().accounts).filter((x) => can(x, 'alert.receive') && alertReaches(alert, x)).forEach((x) =>
    set((s) => ({ inbox: [{ id: uid(), accountId: x.id, title: alert.title, body: alert.body, to: '/alerts', at: Date.now(), read: false }, ...s.inbox] })),
  )
  toast('أُرسل التنبيه', `وصل إلى ${count(size, 'طالب واحد', 'طالبين', 'طلاب', 'طالبًا')}`)
  return true
}
export function readAlert(id: string) {
  const me = allow('alert.receive', 'تأكيد قراءة')
  if (!me) return
  set((s) => ({ alerts: s.alerts.map((a) => (a.id === id && !a.readBy.includes(me.id) ? { ...a, readBy: [...a.readBy, me.id] } : a)) }))
  log('تأكيد قراءة تنبيه', get().alerts.find((a) => a.id === id)?.title ?? '')
  toast('سُجّلت قراءتك للتنبيه')
}

/* ---------- optional modules ---------- */

export function submitRating(facility: string, stars: number) {
  const me = allow('rating.submit', 'إرسال تقييم')
  if (!me) return
  const k = `${me.id}:${facility}`
  if (get().rated.includes(k)) return
  set((s) => ({ ratings: { ...s.ratings, [facility]: { sum: s.ratings[facility].sum + stars, count: s.ratings[facility].count + 1 } }, rated: [...s.rated, k] }))
  toast('أُرسل تقييمك دون اسمك', 'يُحفظ المجموع فقط، ولا يُسجَّل في سجل التدقيق.')
}
export function createTicket(t: Pick<Ticket, 'building' | 'floor' | 'issue' | 'urgent' | 'text'>): number | null {
  const me = allow('ticket.create', 'إرسال بلاغ')
  if (!me) return null
  const no = Math.max(...get().tickets.map((x) => x.no)) + 1
  set((s) => ({ tickets: [{ ...t, id: uid(), no, accountId: me.id, at: Date.now(), step: 0 }, ...s.tickets] }))
  log('إرسال بلاغ صيانة', `بلاغ ${no}، ${t.building}`)
  notify('ex', t.urgent ? 'بلاغ طارئ جديد' : 'بلاغ صيانة جديد', `${t.issue}، ${t.building}، الطابق ${t.floor}`, '/ops')
  toast(`سُجّل البلاغ رقم ${no}`, 'تتابع حالته من الصفحة نفسها.')
  return no
}
export function advanceTicket(id: string) {
  if (!allow('ops.manage', 'تحديث بلاغ')) return
  const t = get().tickets.find((x) => x.id === id)
  if (!t || t.step === 3) return
  const step = (t.step + 1) as Ticket['step']
  set((s) => ({ tickets: s.tickets.map((x) => (x.id === id ? { ...x, step } : x)) }))
  log('تحديث بلاغ صيانة', `بلاغ ${t.no}: ${TICKET_STEPS[step]}`)
  notify(t.accountId, `بلاغك ${t.no}: ${TICKET_STEPS[step]}`, `${t.issue}، ${t.building}`, '/tickets')
  toast(`بلاغ ${t.no}: ${TICKET_STEPS[step]}`)
}
export function applyJob(id: string, title: string) {
  const me = allow('career.view', 'تقديم على فرصة')
  if (!me) return
  set((s) => ({ applied: [...s.applied, `${me.id}:${id}`] }))
  log('تقديم على فرصة', title)
  toast('أُرسل طلبك', title)
}
export function joinExpo(boothId: string, label: string) {
  const me = allow('partners.view', 'حجز زيارة جناح')
  if (!me) return
  const k = `${me.id}:${boothId}`
  const on = get().expo.includes(k)
  set((s) => ({ expo: on ? s.expo.filter((x) => x !== k) : [...s.expo, k] }))
  toast(on ? `أُلغيت زيارة الجناح ${label}` : `أُضيف الجناح ${label} إلى جولتك`, undefined, on ? 'info' : 'ok')
}
export function toggleSponsor(sp: Sponsor) {
  if (!allow('growth.manage', 'إدارة مساحة راعٍ')) return
  set((s) => ({ sponsors: s.sponsors.map((x) => (x.id === sp.id ? { ...x, active: !x.active } : x)) }))
  log('تعديل مساحة راعٍ', `${sp.name}: ${sp.active ? 'موقوفة' : 'ظاهرة'}`)
  toast(sp.active ? 'أُوقفت المساحة' : 'ظهرت المساحة للطلبة', sp.name, sp.active ? 'warn' : 'ok')
}
export function advanceSchool(id: string) {
  if (!allow('growth.manage', 'تحديث شراكة مدرسية')) return
  const sc = get().schools.find((x) => x.id === id)!
  if (sc.step >= SCHOOL_STEPS.length - 1) return
  set((s) => ({ schools: s.schools.map((x) => (x.id === id ? { ...x, step: x.step + 1 } : x)) }))
  log('تحديث شراكة مدرسية', `${sc.name}: ${SCHOOL_STEPS[sc.step + 1]}`)
  toast(SCHOOL_STEPS[sc.step + 1], sc.name)
}
export function toggleSlot(id: string) {
  if (!allow('growth.manage', 'حجز خانة حملة')) return
  const sl = get().slots.find((x) => x.id === id)!
  set((s) => ({ slots: s.slots.map((x) => (x.id === id ? { ...x, booked: !x.booked } : x)) }))
  log('تعديل خانة حملة', `${sl.field}: ${sl.booked ? 'شاغرة' : 'محجوزة'}`)
  toast(sl.booked ? 'أصبحت الخانة شاغرة' : 'حُجزت الخانة', `${sl.field}، ${sl.period}`)
}
