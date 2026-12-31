import { useState } from 'react'
import seal from '../../assets/seal.png'
import { Emblem } from '../../components/Emblem'
import { Icon } from '../../components/Icon'
import { Qr } from '../../components/Qr'
import { Badge, Btn, Callout, Card, Empty, Facts, Link, Page, RoleBadge, Steps, useNow } from '../../components/ui'
import { referralRate } from '../../access/permissions'
import { isStudentLike, STAGE_LABEL } from '../../access/types'
import { ACADEMIC_YEAR } from '../../data/finance'
import { CLEARANCE } from '../../data/academics'
import { ago, dateTime, time } from '../../lib/format'
import { ENTRY_WINDOW, entryPass } from '../../lib/hash'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { gateScan, generateCode, graduate, requestClearance, replayOnboarding, resetDemo, signOut } from '../../store/actions'
import { toast } from '../../store/toast'
import { ACT } from '../home/StudentHome'

const initials = (n: string) => n.replace(/^(أ\.م\.د\.|د\.)\s*/, '').split(' ').slice(0, 2).map((w) => w[0]).join(' ')

export function IdPage() {
  const me = useMe()
  const now = useNow(1000)
  const act = useStore((s) => s.activation[me.id])
  const passes = useStore((s) => s.gate).filter((g) => g.accountId === me.id)
  const { payload } = entryPass(me.uid, now)
  const left = Math.ceil((ENTRY_WINDOW - (now % ENTRY_WINDOW)) / 1000)
  const stu = isStudentLike(me)
  return (
    <Page title="الهوية الجامعية الرقمية" sub="رمز متغيّر للدخول من بوابة الحرم.">
      <div className="id-wrap">
        <article className="idc" aria-label="بطاقة الهوية">
          <Emblem stroke />
          <header><img src={seal} alt="" width="54" height="54" /><div><b>جامعة السراج الأهلية</b><span>هوية دخول {ACADEMIC_YEAR}</span></div></header>
          <div className="idc-who"><span className="face" aria-hidden="true">{initials(me.name)}</span><div><h2>{me.name}</h2><span>{stu ? `${me.dept}` : me.title}</span><span>{stu ? `${STAGE_LABEL[me.stage!]}، ${me.shift}` : ''}</span></div></div>
          <div className="idc-qr"><Qr value={payload} label="رمز الدخول المتغير" /></div>
          <div className="idc-time"><div className="tick"><i style={{ width: `${(left / 30) * 100}%` }} /></div><span>يتجدد خلال {left} ث</span></div>
          <footer><bdi dir="ltr">{me.uid}</bdi><b><Icon name="DoorOpen" size={17} />للدخول فقط</b></footer>
        </article>
        <div className="stack grid">
          <Card title="صلاحية الدخول" icon="ShieldCheck">
            {stu && act && <div className="row"><span>التفعيل السنوي</span><Badge tone={ACT[act.status][0]}>{ACT[act.status][1]}</Badge></div>}
            {stu && act?.status !== 'active' && <Callout tone="warn">الدخول مسموح مؤقتًا إلى حين اكتمال التفعيل. <Link to="/activation">أكمل التفعيل</Link></Callout>}
            <p className="sub">لا تحتوي البطاقة على محفظة أو رصيد أو وسيلة دفع. كل مشتريات الحرم تُدفع نقدًا عند الاستلام.</p>
            <Btn icon="QrCode" onClick={gateScan}>محاكاة المسح عند البوابة</Btn>
          </Card>
          <Card title="سجل دخولك" icon="Clock">
            {passes.length === 0 ? <Empty icon="DoorOpen" title="لم تدخل بعد">يظهر هنا كل مسح عند البوابة.</Empty> : <ul className="list">{passes.slice(0, 5).map((p) => <li key={p.id}><div className="grow"><b>البوابة الرئيسية</b><span>{ago(p.at)}</span></div><span className="sub">{time(p.at)}</span></li>)}</ul>}
          </Card>
        </div>
      </div>
    </Page>
  )
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast('نُسخ الرمز', text)
  } catch {
    toast('تعذر النسخ من المتصفح', `انسخ الرمز يدويًا: ${text}`, 'warn')
  }
}

const TIERS = [[2, 'المرحلة الثانية'], [4, 'المرحلة الثالثة وحتى التخرج'], [5, 'بعد التخرج']] as const
export function ReferralPage() {
  const me = useMe()
  const r = useStore((s) => s.referrals[me.id])
  const rate = referralRate(me)
  return (
    <Page title="الإحالة والخصومات" sub="ادعُ طالبًا جديدًا برمزك، ويحصل على خصم من قسطه السنوي بحسب مرحلتك.">
      <div className="grid g21">
        <Card tone="navy">
          <div className="hero-num"><span>خصم رمزك الحالي</span><strong>{rate}%</strong></div>
          {r ? <><code className="code big" dir="ltr">{r.code}</code><div className="row"><Btn kind="gold" icon="FileText" onClick={() => copy(r.code)}>نسخ الرمز</Btn></div></> : <Btn kind="gold" icon="Gift" onClick={generateCode}>توليد رمز الإحالة</Btn>}
          <p className="sub">يُدخل الطالب الجديد الرمز في صفحة التسجيل ضمن المرحلة الأولى.</p>
        </Card>
        <Card title="درجات الخصم" icon="Award">
          <ol className="tiers">{TIERS.map(([p, l]) => <li key={p} className={p === rate ? 'on' : ''} aria-current={p === rate ? 'true' : undefined}><strong>{p}%</strong><span>{l}</span>{p === rate && <Badge tone="info" icon="Check">درجتك</Badge>}</li>)}</ol>
        </Card>
      </div>
      <Card title="من استخدم رمزك" icon="UsersRound">
        {!r?.uses.length ? <Empty icon="UsersRound" title="لم يُستخدم رمزك بعد">شاركه مع من ينوي التسجيل هذا العام.</Empty> : <ul className="list">{r.uses.map((u, i) => <li key={i}><div className="grow"><b>{u.name}</b><span>{ago(u.at)}</span></div><Badge tone="ok">خصم {u.rate}%</Badge></li>)}</ul>}
      </Card>
    </Page>
  )
}

export function AlumniCardPage() {
  const me = useMe()
  const r = useStore((s) => s.referrals[me.id])
  const clear = useStore((s) => s.clearance[me.id])
  const [preview, setPreview] = useState(false)
  const done = clear ? Object.values(clear).filter((x) => x === 'done').length : 0
  const issued = !!me.alumni
  const gold = issued || preview
  return (
    <Page title="بطاقة الخريج الدائمة" sub={issued ? 'بطاقة مدى الحياة تحمل رمز الخصم 5%.' : 'تصدر عند اكتمال إجراءات التخرج، ومعها رمز الخصم 5%.'}>
      <div className="id-wrap wide">
        <article className={`alum ${gold ? 'gold' : ''}`} aria-label="بطاقة الخريج" key={String(gold)}>
          <Emblem />
          <header><img src={seal} alt="" width="56" height="56" /><div><b>جامعة السراج الأهلية</b><span>بطاقة الخريج الدائمة</span></div></header>
          <div><h2>{me.name}</h2><span>{me.dept}</span></div>
          <footer>
            <div><small>الرقم الجامعي</small><bdi dir="ltr">{me.uid}</bdi></div>
            <div><small>رمز خصم 5%</small><bdi dir="ltr">{issued && r ? r.code : 'SJ5-•••••'}</bdi></div>
          </footer>
          {!issued && <em>{preview ? 'معاينة قبل الإصدار' : 'قيد الإصدار'}</em>}
        </article>
        <Card title={issued ? 'مزايا البطاقة' : 'ما بقي قبل الإصدار'} icon={issued ? 'Award' : 'ClipboardCheck'}>
          {issued ? <>
            <ul className="ticks"><li><Icon name="Check" size={18} />رمز خصم 5% لكل طالب جديد</li><li><Icon name="Check" size={18} />فرص التوظيف المخصصة للخريجين</li><li><Icon name="Check" size={18} />دعوات المعرض السنوي</li></ul>
            {r && <Btn icon="Gift" onClick={() => copy(r.code)}>نسخ رمز الخصم</Btn>}
          </> : <>
            <Steps steps={[`إكمال الإجراءات (${done} من ${CLEARANCE.length})`, 'إصدار البطاقة', 'تفعيل رمز 5%']} at={done === CLEARANCE.length ? 1 : 0} />
            <div className="row">
              {done === CLEARANCE.length ? <Btn kind="gold" icon="Award" onClick={graduate}>إصدار البطاقة الآن</Btn> : <Btn icon="ClipboardCheck" onClick={() => navigate('/clearance')}>متابعة الإجراءات</Btn>}
              <Btn kind="soft" icon={preview ? 'EyeOff' : 'Eye'} onClick={() => { setPreview(!preview); toast(preview ? 'عدت إلى الحالة الحالية' : 'هذه بطاقتك بعد التخرج', undefined, 'info') }}>{preview ? 'إخفاء المعاينة' : 'معاينة بعد التخرج'}</Btn>
            </div>
          </>}
        </Card>
      </div>
    </Page>
  )
}

export function ClearancePage() {
  const me = useMe()
  const c = useStore((s) => s.clearance[me.id])
  const paid = useStore((s) => s.installments[me.id]).every((i) => i.paidAt)
  const done = CLEARANCE.filter((x) => c[x.id] === 'done').length
  return (
    <Page title="إجراءات التخرج" sub="براءات الذمة والوثائق والموافقات المطلوبة قبل إصدار بطاقة الخريج." optional>
      <div className="grid g21">
        <Card>
          <ul className="list">
            {CLEARANCE.map((x) => {
              const st = c[x.id]
              const blocked = x.id === 'finance' && !paid && st === 'open'
              return (
                <li key={x.id}>
                  <span className="ico"><Icon name={x.type === 'وثائق' ? 'FileText' : x.type === 'موافقة' ? 'PenLine' : 'FileCheck2'} /></span>
                  <div className="grow"><b>{x.label}</b><span>{blocked ? 'تتاح بعد تسجيل تسديد القسط الأخير' : `${x.type}، ${x.by}`}</span></div>
                  {st === 'done' ? <Badge tone="ok">مكتمل</Badge> : st === 'waiting' ? <Badge tone="warn">بانتظار الموافقة</Badge> : <Btn size="sm" kind="soft" disabled={blocked} onClick={() => requestClearance(x.id)}>{x.type === 'وثائق' ? 'إرسال الوثائق' : 'طلب'}</Btn>}
                </li>
              )
            })}
          </ul>
        </Card>
        <Card tone="navy">
          <div className="hero-num"><span>المكتمل</span><strong>{done} من {CLEARANCE.length}</strong></div>
          <Btn kind="gold" icon="Award" disabled={done < CLEARANCE.length} onClick={graduate}>إصدار بطاقة الخريج</Btn>
          {!paid && <p className="sub">للتجربة: سجّل تسديد القسط الأخير من حساب «المالية»، صفحة الأقساط والتذكيرات.</p>}
        </Card>
      </div>
    </Page>
  )
}

export function AccountPage() {
  const me = useMe()
  const log = useStore((s) => s.audit).filter((e) => e.actorId === me.id).slice(0, 8)
  return (
    <Page title="الحساب والأمان" sub="حسابك معزول، وهذا كل ما سُجّل باسمك.">
      <div className="grid g2">
        <Card title="بيانات الحساب" icon="UserRound">
          <RoleBadge a={me} />
          <Facts rows={[['الاسم', me.name], ['الصفة', me.title], ...(me.dept ? [['القسم', me.dept] as [string, string]] : []), ['الرقم', <bdi dir="ltr">{me.uid}</bdi>], ['الهاتف', <bdi dir="ltr">{me.phone}</bdi>]]} />
          <div className="row">{isStudentLike(me) && !me.alumni && <Btn kind="soft" icon="RotateCcw" onClick={replayOnboarding}>إعادة الجولة التعريفية</Btn>}<Btn kind="line" icon="LogOut" onClick={signOut}>تسجيل الخروج</Btn></div>
        </Card>
        <Card title="سجل نشاطك" icon="ScrollText">
          {log.length === 0 ? <Empty icon="ScrollText" title="لا نشاط مسجَّل بعد" /> : <ul className="list">{log.map((e) => <li key={e.id}><div className="grow"><b>{e.action}</b><span>{e.detail}</span></div><small className="muted">{dateTime(e.at)}</small></li>)}</ul>}
        </Card>
      </div>
      <Card>
        <div className="row spread"><div className="stack-s"><h2>بيانات النموذج</h2><p className="sub">يحفظ متصفحك تغييراتك. يمكنك إعادة كل شيء إلى البداية.</p></div><Btn kind="bad" icon="RefreshCw" onClick={resetDemo}>إعادة ضبط البيانات التجريبية</Btn></div>
      </Card>
    </Page>
  )
}
