import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Page, Steps } from '../../components/ui'
import { BOOTHS, SCHOOL_STEPS } from '../../data/growth'
import { count } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { advanceSchool, joinExpo, toggleSlot, toggleSponsor } from '../../store/actions'
import { SponsorBanner } from './SponsorBanner'

const EXAMPLE = 'الأسماء هنا أمثلة وردت في وصف المشروع، ولا تمثل اتفاقيات رعاية قائمة.'

export function PartnersPage() {
  const me = useMe()
  const expo = useStore((s) => s.expo)
  const sponsors = useStore((s) => s.sponsors).filter((s) => s.active)
  const mine = BOOTHS.filter((b) => expo.includes(`${me.id}:${b.id}`))
  return (
    <Page title="المعرض والرعاة" sub="معرض السراج للشركات والفرص داخل الحرم، وعروض الشركاء للطلبة." optional>
      <SponsorBanner place="الصفحة الرئيسية" />
      <div className="grid g21">
        <Card title="مخطط أجنحة المعرض" icon="Building2" action={<Badge tone="info" icon="Ticket">{mine.length ? count(mine.length, 'جناح واحد', 'جناحان', 'أجنحة', 'جناحًا') : 'اختر أجنحتك'}</Badge>}>
          <div className="booths">{BOOTHS.map((b) => { const on = expo.includes(`${me.id}:${b.id}`); return <button key={b.id} type="button" aria-pressed={on} onClick={() => joinExpo(b.id, b.label)}><strong dir="ltr">{b.label}</strong><span>{b.field}</span><small>{on ? 'في جولتك' : 'أضف إلى جولتك'}</small></button> })}<div className="aisle">ممر الزوار</div></div>
        </Card>
        <Card title="عروض الشركاء" icon="Handshake">
          <ul className="list">{sponsors.map((s) => <li key={s.id}><div className="grow"><b>{s.name}</b><span>{s.line}</span></div></li>)}</ul>
          <Callout>{EXAMPLE}</Callout>
        </Card>
      </div>
    </Page>
  )
}

export function GrowthPage() {
  const { sponsors, schools, slots } = useStore()
  return (
    <Page title="الرعاة والشراكات" sub="مساحات الإعلان داخل التطبيق، والمدارس الثانوية الشريكة، وخانات حملات المؤثرين." optional>
      <Card title="مساحات الرعاة" icon="Handshake">
        <ul className="list">
          {sponsors.map((s) => (
            <li key={s.id}><span className={`swatch sp-${s.tone}`} /><div className="grow"><b>{s.name}</b><span>{s.kind}، {s.place}</span></div><Badge tone={s.active ? 'ok' : 'mute'}>{s.active ? 'ظاهرة للطلبة' : 'موقوفة'}</Badge><Btn size="sm" kind="soft" onClick={() => toggleSponsor(s)}>{s.active ? 'إيقاف' : 'إظهار'}</Btn></li>
          ))}
        </ul>
        <Callout>{EXAMPLE}</Callout>
      </Card>
      <Card title="المدارس الثانوية الشريكة" icon="School">
        <div className="grid g2">
          {schools.map((s) => (
            <div key={s.id} className="school">
              <div className="row spread"><div className="stack-s"><b>{s.name}</b><small className="muted">{s.area}</small></div><Badge tone="info" icon="UsersRound">{s.leads ? `${s.leads} مهتمًا` : 'لا مهتمين بعد'}</Badge></div>
              <Steps steps={SCHOOL_STEPS} at={s.step} />
              {s.step < 3 && <Btn size="sm" kind="soft" onClick={() => advanceSchool(s.id)}>نقل إلى: {SCHOOL_STEPS[s.step + 1]}</Btn>}
            </div>
          ))}
        </div>
      </Card>
      <Card title="خانات حملات المؤثرين المحليين" icon="Megaphone">
        <p className="sub">تُدار الخانات بحسب المجال والموسم، دون أسماء أشخاص.</p>
        <ul className="list">
          {slots.map((s) => <li key={s.id}><span className="ico"><Icon name="Megaphone" /></span><div className="grow"><b>{s.field}</b><span>{s.output}، {s.period}</span></div><Badge tone={s.booked ? 'gold' : 'ok'} icon={s.booked ? 'LockKeyhole' : 'Check'}>{s.booked ? 'محجوزة' : 'شاغرة'}</Badge><Btn size="sm" kind="soft" onClick={() => toggleSlot(s.id)}>{s.booked ? 'إخلاء' : 'حجز'}</Btn></li>)}
        </ul>
      </Card>
    </Page>
  )
}
