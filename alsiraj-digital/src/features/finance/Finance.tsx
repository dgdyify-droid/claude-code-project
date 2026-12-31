import { useState } from 'react'
import { Badge, Btn, Callout, Card, Chips, Empty, Page, Stat } from '../../components/ui'
import { Icon } from '../../components/Icon'
import { STAGE_LABEL } from '../../access/types'
import { TOTALS } from '../../data/finance'
import { ago, date, days, daysUntil, iqd, iqdShort } from '../../lib/format'
import { useCan, useStore } from '../../store'
import { recordInstallment, remindInstallment, resolveReceipt } from '../../store/actions'
import { DeptChart } from '../home/StaffHome'

export function ReceiptsPage() {
  const receipts = useStore((s) => s.receipts)
  const confirm = useCan('receipt.confirm')
  const [f, setF] = useState<'review' | 'done'>('review')
  const list = receipts.filter((r) => (f === 'review' ? r.status === 'review' : r.status !== 'review'))
  return (
    <Page title="مطابقة الوصولات" sub="يُدخل الطالب رقم الوصل، وتقارنه المالية بسجل الشباك قبل تغيير حالته.">
      {!confirm && <Callout>عرض للاطلاع فقط. تأكيد الوصولات من صلاحية إدارة الشؤون المالية.</Callout>}
      <Card title="الوصولات" icon="ReceiptText" action={<Chips label="تصفية" value={f} onChange={setF} options={[{ value: 'review', label: `بانتظار المطابقة (${receipts.filter((r) => r.status === 'review').length})` }, { value: 'done', label: 'المنتهية' }]} />}>
        {list.length === 0 && <Empty icon="FileCheck2" title={f === 'review' ? 'لا وصولات بانتظار المطابقة' : 'لم تُطابق وصولات بعد'} />}
        <ul className="list">
          {list.map((r) => (
            <li key={r.id}>
              <span className="ico"><Icon name={r.type === 'photo' ? 'Camera' : 'BadgeCheck'} /></span>
              <div className="grow"><b>{r.name}</b><span>{r.type === 'photo' ? 'صور التخرج' : 'التفعيل السنوي'}، {r.dept}، {ago(r.at)}</span></div>
              <div className="stack-s"><b>{iqd(r.amount)}</b><small className="muted">وصل <bdi dir="ltr">{r.receiptNo}</bdi></small></div>
              {r.status !== 'review' ? <Badge tone={r.status === 'confirmed' ? 'ok' : 'bad'}>{r.status === 'confirmed' ? 'مؤكد' : 'مرفوض'}</Badge>
                : confirm ? <div className="row"><Btn size="sm" icon="Check" onClick={() => resolveReceipt(r.id, true)}>مطابق</Btn><Btn size="sm" kind="bad" onClick={() => resolveReceipt(r.id, false)}>غير مطابق</Btn></div>
                : <Badge tone="warn">بانتظار المالية</Badge>}
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  )
}

export function CollectionsPage() {
  const s = useStore()
  const manage = useCan('installment.manage')
  const rows = Object.entries(s.installments).map(([id, list]) => ({ a: s.accounts[id], next: list.find((i) => !i.paidAt), left: list.filter((i) => !i.paidAt).reduce((x, i) => x + i.amount, 0) })).filter((r) => r.a && !r.a.alumni)
  return (
    <Page title="الأقساط والتذكيرات" sub="تذكيرات الاستحقاق، ومن أكد الاطلاع عليها.">
      <Card><div className="stats"><Stat label="المحصَّل من المستحق" value={iqdShort(TOTALS.collected)} /><Stat label="المتبقي من المستحق" value={iqdShort(TOTALS.billed - TOTALS.collected)} /></div></Card>
      <Card title="حسابات الطلبة التجريبية" icon="UsersRound">
        <ul className="list">
          {rows.map(({ a, next, left }) => (
            <li key={a.id}>
              <div className="grow"><b>{a.name}</b><span>{STAGE_LABEL[a.stage!]}، المتبقي {iqd(left)}</span></div>
              {next ? <>
                <div className="stack-s"><span>{next.label}، {date(next.due)}</span><small className="muted">{daysUntil(next.due) >= 0 ? `بعد ${days(daysUntil(next.due))}` : 'متأخر'}</small></div>
                <Badge tone={next.ackAt ? 'ok' : next.remindedAt ? 'warn' : 'mute'}>{next.ackAt ? `اطلع ${ago(next.ackAt)}` : next.remindedAt ? 'لم يؤكد الاطلاع' : 'لم يُذكَّر'}</Badge>
                {manage && <div className="row"><Btn size="sm" kind="soft" icon="BellRing" onClick={() => remindInstallment(a.id, next.no)}>تذكير</Btn><Btn size="sm" icon="Banknote" onClick={() => recordInstallment(a.id, next.no)}>تسجيل تسديد</Btn></div>}
              </> : <Badge tone="ok">سُددت كل الأقساط</Badge>}
            </li>
          ))}
        </ul>
      </Card>
      <DeptChart />
    </Page>
  )
}
