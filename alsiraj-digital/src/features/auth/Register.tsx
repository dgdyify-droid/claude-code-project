import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Btn, Callout, Chips, Facts, Field, Pill } from '../../components/ui'
import { DEPTS } from '../../data/accounts'
import { ACTIVATION_FEE, tuitionOf } from '../../data/finance'
import { STAGE_LABEL, type Stage } from '../../access/types'
import { iqd, latinDigits } from '../../lib/format'
import { findReferrer, register } from '../../store/actions'
import { toast } from '../../store/toast'

const STEPS = ['بياناتك', 'الدراسة', 'التحقق', 'المراجعة']
type Form = { name: string; phone: string; dept: string; stage: Stage; shift: string; code: string; otp: string; pass: string; agree: boolean }

/** Pure so the rules can be tested without rendering the form. */
export function validate(step: number, f: Form, sentOtp: string): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {}
  if (step === 0) {
    if (f.name.trim().split(/\s+/).length < 3) e.name = 'اكتب الاسم الثلاثي على الأقل كما في هوية الأحوال.'
    if (!/^07\d{9}$/.test(latinDigits(f.phone).replace(/\s/g, ''))) e.phone = 'رقم عراقي من 11 رقمًا يبدأ بـ 07.'
  }
  if (step === 1) {
    if (!f.dept) e.dept = 'اختر القسم.'
    if (f.stage === 1 && f.code.trim() && !findReferrer(f.code)) e.code = 'لم نجد هذا الرمز. راجعه أو اترك الحقل فارغًا.'
  }
  if (step === 2) {
    if (latinDigits(f.otp).trim() !== sentOtp) e.otp = 'الرمز غير مطابق للرمز التجريبي الظاهر أعلاه.'
    if (f.pass.length < 4) e.pass = 'اختر كلمة مرور من 4 أحرف على الأقل.'
  }
  if (step === 3 && !f.agree) e.agree = 'التأكيد مطلوب لإكمال التسجيل.'
  return e
}

export function Register({ onBack, onLogin }: { onBack: () => void; onLogin: () => void }) {
  const [step, setStep] = useState(0)
  const [f, setF] = useState<Form>({ name: '', phone: '', dept: '', stage: 1, shift: 'صباحي', code: '', otp: '', pass: '', agree: false })
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({})
  const [otp] = useState(() => String(1000 + Math.floor(Math.random() * 9000)))
  const put = <K extends keyof Form>(k: K, v: Form[K]) => { setF((x) => ({ ...x, [k]: v })); setErr((x) => ({ ...x, [k]: undefined })) }
  const ref = f.stage === 1 ? findReferrer(f.code) : null
  const tuition = tuitionOf(f.dept) * (1 - (ref?.rate ?? 0) / 100)

  const next = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate(step, f, otp)
    setErr(e)
    if (Object.keys(e).length) return toast('راجع الحقول المؤشرة', Object.values(e)[0], 'warn')
    if (step === 3) return register({ name: f.name, phone: latinDigits(f.phone), dept: f.dept, stage: f.stage, shift: f.shift, code: f.code })
    setStep(step + 1)
    if (step === 1) toast('أُنشئ رمز تحقق تجريبي', `الرمز: ${otp}`, 'info')
    else toast('حُفظت الخطوة', `التالي: ${STEPS[step + 1]}`, 'info')
  }

  return (
    <form className="welcome-panel" onSubmit={next} noValidate>
      <div className="row spread">
        <h2>طالب جديد</h2>
        <button type="button" className="text-btn" onClick={() => (step ? setStep(step - 1) : onBack())}><Icon name="ArrowRight" size={18} />{step ? 'الخطوة السابقة' : 'رجوع'}</button>
      </div>
      <ol className="reg-steps" aria-label="خطوات التسجيل">
        {STEPS.map((s, i) => <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}>{s}</li>)}
      </ol>

      {step === 0 && <>
        <Callout>نسخة عرض وليست التسجيل الرسمي. اكتب اسمًا ورقمًا وهميين، ويبقيان في متصفحك فقط.</Callout>
        <Field label="الاسم الكامل" hint="يُستخدم للمناداة عند شباك الاستلام." error={err.name}>{(p) => <input {...p} autoComplete="name" value={f.name} onChange={(e) => put('name', e.target.value)} />}</Field>
        <Field label="رقم الهاتف" hint="مثال: 07705550100" error={err.phone}>{(p) => <input {...p} inputMode="tel" autoComplete="tel" dir="ltr" style={{ textAlign: 'right' }} value={f.phone} onChange={(e) => put('phone', e.target.value)} />}</Field>
      </>}

      {step === 1 && <>
        <Field label="القسم" error={err.dept}>{(p) => (
          <select {...p} value={f.dept} onChange={(e) => put('dept', e.target.value)}><option value="">اختر القسم</option>{DEPTS.map((d) => <option key={d}>{d}</option>)}</select>
        )}</Field>
        <div className="field"><label>المرحلة</label><Chips label="المرحلة" value={f.stage} onChange={(v) => put('stage', v)} options={([1, 2, 3, 4] as Stage[]).map((s) => ({ value: s, label: ['الأولى', 'الثانية', 'الثالثة', 'المنتهية'][s - 1] }))} /></div>
        <div className="field"><label>نوع الدراسة</label><Chips label="نوع الدراسة" value={f.shift} onChange={(v) => put('shift', v)} options={['صباحي', 'مسائي'].map((s) => ({ value: s, label: s }))} /></div>
        {f.stage === 1 && (
          <Field label="رمز إحالة (اختياري)" hint={ref ? `الرمز صحيح: خصم ${ref.rate}% على القسط السنوي.` : 'للطلبة الجدد في المرحلة الأولى.'} error={err.code}>
            {(p) => <input {...p} dir="ltr" style={{ textAlign: 'right' }} autoCapitalize="characters" value={f.code} onChange={(e) => put('code', e.target.value)} />}
          </Field>
        )}
      </>}

      {step === 2 && <>
        <Callout>لا تُرسل رسائل حقيقية هنا. رمز التحقق التجريبي هو <b dir="ltr">{otp}</b></Callout>
        <Field label="رمز التحقق" error={err.otp}>{(p) => <input {...p} inputMode="numeric" maxLength={4} dir="ltr" className="otp" value={f.otp} onChange={(e) => put('otp', e.target.value)} />}</Field>
        <div className="field"><span className="label">كلمة المرور</span><Pill icon="LockKeyhole" label="اختر كلمة مرور" secret value={f.pass} error={err.pass} onChange={(e) => put('pass', e.target.value)} /><small>للعرض فقط ولا تُحفظ، فلا تكتب كلمة تستخدمها في مكان آخر.</small></div>
      </>}

      {step === 3 && <>
        <Facts rows={[['الاسم', f.name], ['الهاتف', <bdi dir="ltr">{latinDigits(f.phone)}</bdi>], ['القسم', f.dept], ['المرحلة', `${STAGE_LABEL[f.stage]}، ${f.shift}`], ['القسط السنوي', ref ? `${iqd(tuition)} بعد خصم ${ref.rate}%` : iqd(tuition)], ['التفعيل السنوي', iqd(ACTIVATION_FEE)]]} />
        <label className="check"><input type="checkbox" checked={f.agree} onChange={(e) => put('agree', e.target.checked)} /><span>أفهم أن رسم التفعيل السنوي {iqd(ACTIVATION_FEE)} يُدفع عند شباك المالية، وليس داخل التطبيق.</span></label>
        {err.agree && <small className="err" role="alert">{err.agree}</small>}
      </>}
      <Btn go type="submit" className="wide">{step === 3 ? 'إنشاء الحساب' : 'متابعة'}</Btn>
      {step === 0 && <p className="swap">لديك حساب؟ <button type="button" className="text-btn" onClick={onLogin}>تسجيل الدخول</button></p>}
    </form>
  )
}
