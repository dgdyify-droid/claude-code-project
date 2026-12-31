import { useState, type FormEvent } from 'react'
import { Badge, Btn, Callout, Card, Chips, Facts, Field, Meter, Page, Stat, Steps } from '../../components/ui'
import { ACADEMIC_YEAR, ACTIVATION_FEE, PHOTO_FEE } from '../../data/finance'
import { teachingDay } from '../../data/academics'
import { date, DAY, days, daysUntil, dateTime, iqd, latinDigits, pct, weekday } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { ackInstallment, bookSession, submitActivation, submitPhotoFee } from '../../store/actions'
import { toast } from '../../store/toast'
import { ACT, PHOTO } from '../home/StudentHome'

function ReceiptForm({ onSend, amount }: { onSend: (no: string) => boolean; amount: number }) {
  const [no, setNo] = useState('')
  const [err, setErr] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = latinDigits(no).trim()
    if (!/^\d{6}$/.test(v)) { setErr('رقم الوصل 6 أرقام، مطبوع أعلى الوصل.'); return toast('رقم الوصل غير مكتمل', undefined, 'warn') }
    if (onSend(v)) setNo('')
  }
  return (
    <form className="stack" onSubmit={submit} noValidate>
      <Field label="رقم وصل شباك المالية" hint={`6 أرقام. مبلغ الوصل ${iqd(amount)}. للتجربة: 118300`} error={err}>
        {(p) => <input {...p} inputMode="numeric" maxLength={6} dir="ltr" className="otp" value={no} onChange={(e) => { setNo(e.target.value); setErr('') }} />}
      </Field>
      <Btn type="submit" icon="Send">إرسال للمطابقة</Btn>
    </form>
  )
}
const ReviewHint = () => <Callout>لإكمال الدورة في النموذج: بدّل إلى حساب «المالية» وأكّد الوصل من صفحة مطابقة الوصولات.</Callout>

export function ActivationPage() {
  const me = useMe()
  const a = useStore((s) => s.activation[me.id])
  const [tone, label] = ACT[a.status]
  return (
    <Page title="التفعيل السنوي" sub="رسم واحد إلزامي لكل عام دراسي يُبقي حسابك وخدمات الحرم فعّالة.">
      <div className="grid g21">
        <Card>
          <div className="row spread"><h2>العام الدراسي {ACADEMIC_YEAR}</h2><Badge tone={tone}>{label}</Badge></div>
          <div className="fee"><strong>{iqd(ACTIVATION_FEE)}</strong><span>مرة واحدة في العام</span></div>
          <Steps steps={['ادفع الرسم عند شباك المالية', 'أدخل رقم الوصل هنا', 'تطابق المالية الوصل ويُفعَّل الحساب']} at={{ pending: 0, review: 2, active: 3 }[a.status]} />
          {a.rejected && a.status === 'pending' && <Callout tone="bad">لم يُطابق الوصل السابق سجل الشباك. راجع الرقم وأعد إرساله.</Callout>}
          {a.status === 'pending' && <ReceiptForm amount={ACTIVATION_FEE} onSend={submitActivation} />}
          {a.status === 'review' && <><Callout tone="warn">الوصل {a.receiptNo} قيد المطابقة لدى الشؤون المالية.</Callout><ReviewHint /></>}
          {a.status === 'active' && <Callout tone="ok">حسابك مفعّل{a.at ? ` منذ ${date(a.at)}` : ''}. لا يلزمك أي إجراء حتى العام القادم.</Callout>}
        </Card>
        <div className="stack grid">
          <Card title="ملخص التفعيل" icon="ReceiptText"><Facts rows={[['صاحب الحساب', me.name], ['الرقم الجامعي', <bdi dir="ltr">{me.uid}</bdi>], ['رمز التفعيل', <bdi dir="ltr">{a.ref}</bdi>], ['رقم الوصل', a.receiptNo ? <bdi dir="ltr">{a.receiptNo}</bdi> : 'لم يُدخل']]} /></Card>
          <Card title="التفعيل منفصل عن الدفع" icon="ShieldCheck"><p className="sub">تسجّل المنظومة حالة التفعيل فقط. لا توجد فيها بوابة دفع، ولا تطلب رقم بطاقة أو محفظة. إذا طلب منك أحد ذلك باسم التطبيق فأبلغ الشؤون المالية.</p></Card>
        </div>
      </div>
    </Page>
  )
}

export function InstallmentsPage() {
  const me = useMe()
  const list = useStore((s) => s.installments[me.id])
  const total = list.reduce((a, i) => a + i.amount, 0)
  const paid = list.filter((i) => i.paidAt).reduce((a, i) => a + i.amount, 0)
  const next = list.find((i) => !i.paidAt)
  return (
    <Page title="الأقساط والتذكيرات" sub="تذكير تلقائي قبل كل استحقاق، مع المبلغ المتبقي وحالة اطلاعك.">
      <Card>
        <div className="stats four"><Stat label="القسط السنوي" value={iqd(total)} /><Stat label="المسدَّد" value={iqd(paid)} /><Stat label="المتبقي" value={iqd(total - paid)} /><Stat label="الاستحقاق القادم" value={next ? date(next.due) : 'لا يوجد'} note={next && daysUntil(next.due) > 0 ? `بعد ${days(daysUntil(next.due))}` : undefined} /></div>
        <Meter value={pct(paid, total)} label="المسدَّد" />
      </Card>
      {next?.remindedAt && (
        <Card tone={next.ackAt ? undefined : 'navy'}>
          <div className="row spread">
            <div className="stack-s"><h2>تذكير: {next.label}</h2><p className="sub">المبلغ {iqd(next.amount)}، يستحق {weekday(next.due)} {date(next.due)}. الدفع عند شباك المالية.</p></div>
            {next.ackAt ? <Badge tone="ok">اطلعت عليه {dateTime(next.ackAt)}</Badge> : <Btn kind="gold" icon="Check" onClick={() => ackInstallment(next.no)}>اطلعت على التذكير</Btn>}
          </div>
        </Card>
      )}
      <Card title="جدول الأقساط" icon="CalendarDays">
        <ul className="list">
          {list.map((i) => (
            <li key={i.no}>
              <span className="ico"><b>{i.no}</b></span>
              <div className="grow"><b>{i.label}</b><span>{i.paidAt ? `سُدد في ${date(i.paidAt)}` : `يستحق في ${date(i.due)}`}</span></div>
              <b>{iqd(i.amount)}</b>
              <Badge tone={i.paidAt ? 'ok' : i === next ? 'warn' : 'mute'}>{i.paidAt ? 'مسدَّد' : i === next ? 'قريب' : 'لاحق'}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  )
}

export function GradPhotoPage() {
  const me = useMe()
  const p = useStore((s) => s.photo[me.id])
  const [tone, label] = PHOTO[p.status]
  const d1 = teachingDay(Date.now() + 9 * DAY)
  const d2 = teachingDay(d1 + 2 * DAY)
  const options = [`${weekday(d1)} ${date(d1)}، 9:00`, `${weekday(d1)} ${date(d1)}، 11:00`, `${weekday(d2)} ${date(d2)}، 9:00`]
  const [pick, setPick] = useState(options[0])
  const at = p.status === 'unpaid' ? 0 : p.status === 'review' ? 1 : p.session ? 3 : 2
  return (
    <Page title="صور التخرج" sub="رسم ثابت للمرحلة المنتهية يغطي جلسة التصوير وطباعة الصور.">
      <div className="grid g21">
        <Card>
          <div className="row spread"><h2>ملف التصوير</h2><Badge tone={tone}>{label}</Badge></div>
          <div className="fee"><strong>{iqd(PHOTO_FEE)}</strong><span>للطالب، مرة واحدة</span></div>
          {p.rejected && p.status === 'unpaid' && <Callout tone="bad">لم يُطابق الوصل السابق سجل الشباك. راجع الرقم وأعد إرساله.</Callout>}
          {p.status === 'unpaid' && <ReceiptForm amount={PHOTO_FEE} onSend={submitPhotoFee} />}
          {p.status === 'review' && <><Callout tone="warn">الوصل {p.receiptNo} قيد المطابقة لدى الشؤون المالية.</Callout><ReviewHint /></>}
          {p.status === 'paid' && !p.session && <div className="stack"><h3>اختر موعد جلستك</h3><Chips label="موعد الجلسة" value={pick} onChange={setPick} options={options.map((o) => ({ value: o, label: o }))} /><Btn icon="Camera" onClick={() => bookSession(pick)}>تأكيد الموعد</Btn></div>}
          {p.session && <Callout tone="ok">موعدك: {p.session}. احضر قبل الموعد بربع ساعة بالزي الموحد.</Callout>}
        </Card>
        <Card title="مراحل الملف" icon="Camera"><Steps steps={['دفع الرسم وإدخال الوصل', 'مطابقة الوصل', 'حجز موعد الجلسة', 'التصوير', 'الطباعة والاستلام']} at={at} /></Card>
      </div>
    </Page>
  )
}
