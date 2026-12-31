import { useState } from 'react'
import { Badge, Btn, Card, Chips, Empty, Page, Stat } from '../../components/ui'
import { ROLE_LABEL } from '../../access/types'
import { dateTime } from '../../lib/format'
import { useStore } from '../../store'
import { auditIntact } from '../../store/state'
import { toast } from '../../store/toast'

export function AuditPage() {
  const log = useStore((s) => s.audit)
  const [f, setF] = useState<'all' | 'إشعار' | 'fail'>('all')
  const [shown, setShown] = useState(20)
  const list = log.filter((e) => (f === 'all' ? true : f === 'fail' ? !e.ok : e.channel === f))
  const check = () => (auditIntact(log) ? toast('السجل سليم', `طابقت بصمات ${log.length} قيدًا ما قبلها.`) : toast('السجل معدَّل', 'لا تطابق إحدى البصمات القيد السابق لها.', 'bad'))
  return (
    <Page title="سجل التدقيق والتسليم" sub="من فعل ماذا ومتى، وهل وصل الإشعار إلى صاحبه." action={<Btn kind="gold" icon="ShieldCheck" onClick={check}>التحقق من سلامة السجل</Btn>}>
      <Card><div className="stats"><Stat label="القيود المحفوظة" value={log.length} /><Stat label="إشعارات مسلّمة" value={log.filter((e) => e.channel === 'إشعار' && e.ok).length} /></div></Card>
      <Card title="القيود" icon="ScrollText" action={<Chips label="تصفية السجل" value={f} onChange={(v) => { setF(v); setShown(20) }} options={[{ value: 'all', label: 'الكل' }, { value: 'إشعار', label: 'التسليم' }, { value: 'fail', label: 'المرفوضة' }]} />}>
        {list.length === 0 ? <Empty icon="ShieldCheck" title="لا قيود في هذه التصفية" /> : (
          <div className="scroll"><table className="cards-sm">
            <thead><tr><th>الوقت</th><th>الحساب</th><th>الإجراء</th><th>التفاصيل</th><th>القناة</th><th>البصمة</th></tr></thead>
            <tbody>{list.slice(0, shown).map((e) => (
              <tr key={e.id}><td className="n" data-l="الوقت">{dateTime(e.at)}</td><td data-l="الحساب"><span>{e.actor}<br /><small className="muted">{e.role === 'system' ? 'النظام' : ROLE_LABEL[e.role]}</small></span></td><td data-l="الإجراء"><b>{e.action}</b></td><td data-l="التفاصيل">{e.detail}</td><td data-l="القناة"><Badge tone={e.ok ? (e.channel === 'إشعار' ? 'ok' : 'mute') : 'bad'} icon={e.ok && e.channel === 'إشعار' ? 'BellRing' : undefined}>{e.ok ? (e.channel === 'إشعار' ? 'سُلّم' : e.channel) : 'مرفوض'}</Badge></td><td data-l="البصمة"><code dir="ltr">{e.hash}</code></td></tr>
            ))}</tbody>
          </table></div>
        )}
        {list.length > shown && <Btn kind="soft" onClick={() => setShown(shown + 20)}>عرض المزيد</Btn>}
      </Card>
    </Page>
  )
}
