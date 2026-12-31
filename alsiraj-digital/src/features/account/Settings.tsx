import { useState } from 'react'
import { Art, type ArtId } from '../../components/Art'
import { Icon } from '../../components/Icon'
import { Btn, Card, Empty, Facts, Link, Page, RoleBadge, Segs, Sheet } from '../../components/ui'
import { useTheme } from '../../components/Shell'
import { can } from '../../access/permissions'
import { isEnrolled } from '../../access/types'
import { count, dateTime } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { replayGuide, replayOnboarding, resetDemo, setTheme, signOut } from '../../store/actions'

export function SettingsPage() {
  const me = useMe()
  const theme = useTheme()
  const log = useStore((s) => s.audit).filter((e) => e.actorId === me.id).slice(0, 12)
  const open = useStore((s) => s.lost.filter((x) => x.status === 'open').length)
  const saved = useStore((s) => s.savedOffers.filter((x) => x.startsWith(`${me.id}:`)).length)
  const [sheet, setSheet] = useState<'log' | 'reset' | null>(null)
  const line = (art: ArtId, title: string, note: string) => <><Art id={art} size={44} /><span><b>{title}</b><small>{note}</small></span><Icon name="ChevronLeft" size={18} /></>
  return (
    <Page title="الإعدادات">
      <Card>
        <div className="who"><span className="avatar"><Icon name="UserRound" size={26} /></span><div><b>{me.name}</b><span>{me.title}</span><RoleBadge a={me} /></div></div>
        <Facts rows={[...(me.dept ? [['القسم', me.dept] as [string, string]] : []), ['الرقم', <bdi dir="ltr">{me.uid}</bdi>], ['الهاتف', <bdi dir="ltr">{me.phone}</bdi>]]} />
      </Card>
      <Card title="المظهر" icon="Sun"><Segs label="المظهر" value={theme} onChange={setTheme} options={[{ value: 'light', label: 'فاتح', icon: 'Sun' }, { value: 'dark', label: 'داكن', icon: 'MoonStar' }]} /></Card>
      <Card title="خدمات" icon="LayoutGrid">
        <div className="rows">
          {can(me, 'lost.use') && <Link to="/lost">{line('lost', 'المفقودات والموجودات', open ? `${count(open, 'بلاغ مفتوح', 'بلاغان مفتوحان', 'بلاغات مفتوحة', 'بلاغًا مفتوحًا')}` : 'لا بلاغات مفتوحة')}</Link>}
          {can(me, 'offer.view') && <Link to="/offers">{line('tag', 'العروض المحفوظة', saved ? count(saved, 'عرض واحد', 'عرضان', 'عروض', 'عرضًا') : 'لم تحفظ عرضًا بعد')}</Link>}
          <button type="button" onClick={replayGuide}>{line('siraj', 'تعليمات الاستخدام', 'أعد عرضها خطوة خطوة، وتقدر تتخطى الكل')}</button>
          {isEnrolled(me) && <button type="button" onClick={replayOnboarding}>{line('idcard', 'الجولة التعريفية', 'جرّب الهوية والتفعيل والطلبات من جديد')}</button>}
          <button type="button" onClick={() => setSheet('log')}>{line('clip', 'سجل نشاطك', 'كل ما سُجّل باسمك في المنظومة')}</button>
        </div>
      </Card>
      <div className="row"><Btn kind="soft" icon="LogOut" onClick={signOut}>تسجيل الخروج</Btn><Btn kind="bad" icon="RefreshCw" onClick={() => setSheet('reset')}>إعادة ضبط بيانات النموذج</Btn></div>
      {sheet === 'log' && <Sheet title="سجل نشاطك" onClose={() => setSheet(null)}>{log.length === 0 ? <Empty art="clip" title="لا نشاط مسجَّل بعد" /> : <ul className="list">{log.map((e) => <li key={e.id}><div className="grow"><b>{e.action}</b><span>{e.detail}</span></div><small className="muted">{dateTime(e.at)}</small></li>)}</ul>}</Sheet>}
      {sheet === 'reset' && <Sheet title="إعادة ضبط البيانات؟" onClose={() => setSheet(null)}><p>تُحذف كل التغييرات المحفوظة في متصفحك، وتعود الحسابات والطلبات والمنشورات التجريبية كما كانت.</p><div className="row"><Btn kind="bad" icon="RefreshCw" onClick={() => { setSheet(null); resetDemo() }}>نعم، أعد الضبط</Btn><Btn kind="line" onClick={() => setSheet(null)}>إلغاء</Btn></div></Sheet>}
    </Page>
  )
}
