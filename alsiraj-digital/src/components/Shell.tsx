import { useMemo, useState, type ReactNode } from 'react'
import seal from '../assets/seal.png'
import ava from '../assets/ava.png'
import { SWITCH_GROUPS } from '../data/accounts'
import { routesFor, tabsFor, type Group } from '../access/routes'
import { DESK_LABEL, STAGE_LABEL } from '../access/types'
import { useMe, useStore } from '../store'
import { readAllNotes, readNote, setTheme, signIn } from '../store/actions'
import { navigate, usePath } from '../lib/router'
import { ago } from '../lib/format'
import { Icon } from './Icon'
import { Emblem } from './Emblem'
import { Btn, Empty, IconBtn, Link, RoleBadge, Sheet } from './ui'

const ORDER: Group[] = ['الرئيسية', 'حسابي', 'خدمات الحرم', 'المالية والحوكمة', 'وحدات مقترحة']

export function useTheme() {
  const theme = useStore((s) => s.theme)
  const sys = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  return theme ?? sys
}
export function ThemeBtn() {
  const t = useTheme()
  return <IconBtn icon={t === 'dark' ? 'Sun' : 'MoonStar'} label={t === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'} onClick={() => setTheme(t === 'dark' ? 'light' : 'dark')} />
}
export const AvaCredit = () => (
  <div className="ava"><span>تصميم وتطوير</span><i><img src={ava} alt="ava" width="66" height="20" /></i></div>
)

export function RoleSwitcher({ onClose }: { onClose: () => void }) {
  const me = useStore((s) => s.sessionId)
  const mine = useStore((s) => s.accounts)
  const registered = useMemo(() => Object.values(mine).filter((a) => a.id.startsWith('me-')).slice(-3), [mine])
  const go = (id: string) => { onClose(); signIn(id) }
  return (
    <Sheet title="معاينة الحسابات" onClose={onClose}>
      <p className="sheet-note">كل حساب معزول عن غيره، ولا تظهر فيه إلا الصفحات المصرّح بها لدوره ومرحلته.</p>
      <div className="switch">
        {SWITCH_GROUPS.map((g) => (
          <div key={g.role} className="switch-row">
            <div><b>{g.label}</b><small>{g.note}</small></div>
            <div className="chips">
              {g.options.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={me === o.id} onClick={() => go(o.id)}>{o.label}</button>)}
            </div>
          </div>
        ))}
        {registered.length > 0 && (
          <div className="switch-row">
            <div><b>حسابات أنشأتها</b><small>من صفحة التسجيل</small></div>
            <div className="chips">{registered.map((a) => <button key={a.id} type="button" className="chip" aria-pressed={me === a.id} onClick={() => go(a.id)}>{a.name.split(' ')[0]}</button>)}</div>
          </div>
        )}
      </div>
    </Sheet>
  )
}

function Inbox({ onClose }: { onClose: () => void }) {
  const me = useMe()
  const inbox = useStore((s) => s.inbox)
  const list = inbox.filter((n) => n.accountId === me.id)
  return (
    <Sheet title="الإشعارات" onClose={onClose} side>
      {list.length === 0 && <Empty icon="Bell" title="لا إشعارات بعد">تصل هنا التذكيرات وتحديثات الطلبات.</Empty>}
      <ul className="notes">
        {list.map((n) => (
          <li key={n.id} className={n.read ? '' : 'unread'}>
            <button type="button" onClick={() => { readNote(n.id); onClose(); navigate(n.to) }}>
              <b>{n.title}</b><span>{n.body}</span><small>{ago(n.at)}</small>
            </button>
          </li>
        ))}
      </ul>
      {list.some((n) => !n.read) && <Btn kind="soft" icon="Check" onClick={readAllNotes}>تعليم الكل كمقروء</Btn>}
    </Sheet>
  )
}

function Nav({ onPick }: { onPick?: () => void }) {
  const me = useMe()
  const path = usePath()
  const list = routesFor(me)
  return (
    <nav aria-label="القائمة الرئيسية" className="nav">
      {ORDER.map((g) => {
        const items = list.filter((r) => r.group === g)
        if (!items.length) return null
        return (
          <div key={g} className="nav-group">
            {g !== 'الرئيسية' && <h3>{g}</h3>}
            {items.map((r) => (
              <Link key={r.path} to={r.path} className="nav-item" aria-current={path === r.path ? 'page' : undefined} onClick={onPick}>
                <Icon name={r.icon} size={19} /><span>{r.title}</span>{r.secret && <Icon name="LockKeyhole" size={14} className="nav-lock" />}
              </Link>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const me = useMe()
  const path = usePath()
  const [open, setOpen] = useState<'roles' | 'menu' | 'inbox' | null>(null)
  const close = () => setOpen(null)
  const unread = useStore((s) => s.inbox.filter((n) => n.accountId === me.id && !n.read).length)
  const tabs = tabsFor(me)
  const short = me.alumni ? 'خريج' : me.stage ? STAGE_LABEL[me.stage] : me.desk ? DESK_LABEL[me.desk] : me.unit ? { executive: 'الإدارة التنفيذية', finance: 'الإدارة المالية' }[me.unit] : me.title

  return (
    <div className="shell">
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')?.focus() }}>تخطَّ إلى المحتوى</a>
      <aside className="side">
        <div className="brand"><img src={seal} alt="شعار جامعة السراج الأهلية" width="52" height="52" /><div><b>جامعة السراج</b><span>المنظومة الرقمية</span></div></div>
        <Nav />
        <AvaCredit />
      </aside>
      <div className="stage">
        <div className="band" aria-hidden="true"><Emblem /></div>
        <header className="top">
          <IconBtn icon="Menu" label="القائمة" className="only-small" onClick={() => setOpen('menu')} />
          <button type="button" className="role-btn" onClick={() => setOpen('roles')} aria-haspopup="dialog">
            <Icon name="UsersRound" size={18} />
            <span><small>معاينة حساب</small><b>{short}</b></span>
            <Icon name="ChevronDown" size={16} />
          </button>
          <span className="top-gap" />
          <span className="proto">نموذج أولي ببيانات تجريبية</span>
          <IconBtn icon="Bell" label="الإشعارات" badge={unread} onClick={() => setOpen('inbox')} />
          <ThemeBtn />
        </header>
        <main id="content" tabIndex={-1} key={path}>{children}</main>
        <footer className="foot"><span>نموذج أولي. كل الأسماء والأرقام فيه تجريبية.</span><AvaCredit /></footer>
      </div>
      <nav className="tabbar" aria-label="اختصارات">
        {tabs.map((r) => (
          <Link key={r.path} to={r.path} aria-current={path === r.path ? 'page' : undefined}>
            <Icon name={r.icon} size={21} /><span>{TAB_SHORT[r.path] ?? r.title}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setOpen('menu')}><Icon name="Menu" size={21} /><span>المزيد</span></button>
      </nav>

      {open === 'roles' && <RoleSwitcher onClose={close} />}
      {open === 'inbox' && <Inbox onClose={close} />}
      {open === 'menu' && (
        <Sheet title="القائمة" onClose={close} side>
          <div className="drawer-me"><b>{me.name}</b><span>{me.title}</span><RoleBadge a={me} /></div>
          <Btn kind="soft" icon="UsersRound" onClick={() => setOpen('roles')}>تبديل الحساب للمعاينة</Btn>
          <Nav onPick={close} />
        </Sheet>
      )}
    </div>
  )
}
const TAB_SHORT: Record<string, string> = { '/market': 'الشباك', '/id': 'الهوية', '/alumni-card': 'بطاقتي', '/referral': 'الإحالة', '/career': 'الفرص', '/compose': 'تنبيه', '/receipts': 'الوصولات', '/vault': 'الخزنة', '/audit': 'السجل', '/stock': 'الأصناف', '/tour': 'الجولة' }
