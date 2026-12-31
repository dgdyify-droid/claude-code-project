import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import seal from '../assets/seal.png'
import { SWITCH_GROUPS } from '../data/accounts'
import { ROUTES, routesFor, tabsFor, type Group } from '../access/routes'
import { DESK_LABEL, isGuest, STAGE_LABEL } from '../access/types'
import { can } from '../access/permissions'
import { DIRECT_KIND } from '../data/community'
import { useMe, useStore } from '../store'
import { readAllNotes, readNote, replayGuide, setTheme, signIn, signOut } from '../store/actions'
import { navigate, usePath } from '../lib/router'
import { ago } from '../lib/format'
import { Icon } from './Icon'
import { Btn, Empty, IconBtn, Link, RoleBadge, Sheet, useClose } from './ui'
import { Coach } from './Coach'
import { Notice } from './Notice'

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
/** The logo file is split in two: the green mark keeps its colour, the wordmark follows the text colour. No box behind it. */
export const AvaCredit = () => (
  <div className="ava"><span>تصميم وتطوير</span><span className="ava-logo" role="img" aria-label="ava"><i /><i /></span></div>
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

function Inbox({ onClose, onDirect }: { onClose: () => void; onDirect: (id: string) => void }) {
  const me = useMe()
  const direct = useStore((x) => x.direct)
  const inbox = useStore((s) => s.inbox)
  const list = inbox.filter((n) => n.accountId === me.id)
  return (
    <Sheet title="الإشعارات" onClose={onClose}>
      {list.length === 0 && <Empty art="bell" title="لا إشعارات بعد">تصل هنا التذكيرات وتحديثات الطلبات.</Empty>}
      <ul className="notes">
        {list.map((n) => {
          const d = n.directId ? direct.find((x) => x.id === n.directId) : undefined
          return (
            <li key={n.id} className={`${n.read ? '' : 'unread'} ${d ? `n-${d.kind}` : ''}`}>
              <button type="button" onClick={() => { readNote(n.id); onClose(); d ? onDirect(d.id) : navigate(n.to) }}>
                <i><Icon name={d ? DIRECT_KIND[d.kind].icon : ROUTES.find((r) => r.path === n.to)?.icon ?? 'Bell'} /></i>
                <b>{n.title}</b><span>{n.body}</span><small>{ago(n.at)}</small>
              </button>
            </li>
          )
        })}
      </ul>
      {list.some((n) => !n.read) && <Btn kind="soft" icon="Check" onClick={readAllNotes}>تعليم الكل كمقروء</Btn>}
    </Sheet>
  )
}

function Nav() {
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
              <Link key={r.path} to={r.path} className="nav-item" aria-current={path === r.path ? 'page' : undefined} data-tour={r.path === '/account' ? '/account more' : r.path}>
                <Icon name={r.icon} size={19} /><span>{r.title}</span>{r.secret && <Icon name="LockKeyhole" size={14} className="nav-lock" />}
              </Link>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

/** Phone menu: every page the account may open, as thumb-sized tiles. */
function MoreTiles({ onRoles }: { onRoles: () => void }) {
  const me = useMe()
  const path = usePath()
  const close = useClose()
  const theme = useTheme()
  const list = routesFor(me)
  return (
    <>
      <div className="who"><img src={seal} alt="" width="52" height="52" /><div><b>{me.name}</b>{!isGuest(me) && <span>{me.title}</span>}<RoleBadge a={me} /></div></div>
      <nav aria-label="كل الصفحات" className="more">
        {ORDER.map((g) => {
          const items = list.filter((r) => r.group === g)
          return items.length ? (
            <div key={g} className="more">
              {g !== 'الرئيسية' && <h3>{g}</h3>}
              <div className="tiles">
                {items.map((r) => <Link key={r.path} to={r.path} className="tile" aria-current={path === r.path ? 'page' : undefined} onClick={close}><span><Icon name={r.icon} size={24} /></span><span>{SHORT[r.path] ?? r.title}</span></Link>)}
              </div>
            </div>
          ) : null
        })}
      </nav>
      <div className="tiles">
        <button type="button" className="tile" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><span><Icon name={theme === 'dark' ? 'Sun' : 'MoonStar'} size={24} /></span><span>{theme === 'dark' ? 'فاتح' : 'داكن'}</span></button>
        <button type="button" className="tile" onClick={() => { close(); replayGuide() }}><span><Icon name="Lightbulb" size={24} /></span><span>التعليمات</span></button>
        <button type="button" className="tile" onClick={onRoles}><span><Icon name="UsersRound" size={24} /></span><span>حساب آخر</span></button>
        <button type="button" className="tile" onClick={signOut}><span><Icon name="LogOut" size={24} /></span><span>خروج</span></button>
      </div>
    </>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const me = useMe()
  const path = usePath()
  const [open, setOpen] = useState<'roles' | 'menu' | 'inbox' | null>(null)
  const close = () => setOpen(null)
  const unread = useStore((s) => s.inbox.filter((n) => n.accountId === me.id && !n.read).length)
  const direct = useStore((s) => s.direct)
  // «لاحقًا» hides a notice until the next visit; it stays unread in the inbox and opens from there.
  const [later, setLater] = useState<string[]>([])
  const [again, setAgain] = useState<string | null>(null)
  const notice = direct.find((d) => d.id === again) ?? direct.find((d) => d.to === me.id && !d.ackAt && !later.includes(d.id))
  const [settled, setSettled] = useState(false)
  useEffect(() => { const t = setTimeout(() => setSettled(true), 700); return () => clearTimeout(t) }, [])
  const tabs = tabsFor(me)
  const at = tabs.findIndex((t) => t.path === path)
  const guest = isGuest(me)
  const short = guest ? 'زائر' : me.alumni ? 'خريج' : me.stage ? STAGE_LABEL[me.stage] : me.desk ? DESK_LABEL[me.desk] : me.unit ? { executive: 'الإدارة التنفيذية', finance: 'الإدارة المالية' }[me.unit] : me.title
  const vars = { '--n': tabs.length + 1, '--i': Math.max(at, 0) } as CSSProperties

  return (
    <div className="shell">
      <div className="amb" aria-hidden="true" style={vars}><i /><i /><i /><i /></div>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')?.focus() }}>تخطَّ إلى المحتوى</a>
      <aside className="side">
        <div className="brand"><img src={seal} alt="شعار جامعة السراج الأهلية" width="52" height="52" /><div><b>جامعة السراج</b><span>المنظومة الرقمية</span></div></div>
        <Nav />
        <AvaCredit />
      </aside>
      <div className="stage">
        <header className="top">
          <img src={seal} alt="شعار جامعة السراج الأهلية" width="40" height="40" />
          <button type="button" className="role-btn" onClick={() => setOpen('roles')} aria-haspopup="dialog">
            <span><small>معاينة حساب</small><b>{short}</b></span>
            <Icon name="ChevronDown" size={16} />
          </button>
          <span className="top-gap" />
          <span className="proto">نموذج أولي ببيانات تجريبية</span>
          {!guest && <span data-tour="bell"><IconBtn icon="Bell" label="الإشعارات" badge={unread} onClick={() => setOpen('inbox')} /></span>}
          <ThemeBtn />
        </header>
        <main id="content" tabIndex={-1}>{children}</main>
        <footer className="foot"><span>نموذج أولي. كل الأسماء والأرقام فيه تجريبية.</span><AvaCredit /></footer>
      </div>
      <nav className="tabbar" aria-label="اختصارات" style={vars}>
        <i className={`lens ${at < 0 ? 'off' : ''}`} aria-hidden="true" />
        {tabs.map((r) => (
          <Link key={r.path} to={r.path} aria-current={path === r.path ? 'page' : undefined} data-tour={r.path}>
            <Icon name={r.icon} size={22} /><span>{SHORT[r.path] ?? r.title}</span>
          </Link>
        ))}
        <button type="button" data-tour="more" onClick={() => setOpen('menu')} aria-haspopup="dialog"><Icon name="LayoutGrid" size={22} /><span>المزيد</span></button>
      </nav>

      {open === 'roles' && <RoleSwitcher onClose={close} />}
      {open === 'inbox' && <Inbox onClose={close} onDirect={setAgain} />}
      {open === 'menu' && <Sheet title="كل الصفحات" onClose={close}><MoreTiles onRoles={() => setOpen('roles')} /></Sheet>}
      {notice && settled && can(me, 'alert.receive') ? <Notice key={notice.id} d={notice} onLater={() => { setAgain(null); setLater((l) => [...l, notice.id]) }} /> : <Coach />}
    </div>
  )
}
const SHORT: Record<string, string> = { '/market': 'السوق', '/id': 'الهوية', '/alumni-card': 'بطاقتي', '/referral': 'الإحالة', '/career': 'الفرص', '/compose': 'تنبيه', '/receipts': 'الوصولات', '/vault': 'الخزنة', '/audit': 'السجل', '/stock': 'الأصناف', '/tour': 'الحرم', '/departments': 'الأقسام', '/group': 'القروب', '/notify': 'تنبيه', '/lost': 'المفقودات', '/activation': 'التفعيل', '/collections': 'الأقساط', '/alerts': 'التنبيهات', '/exams': 'الامتحانات', '/clearance': 'التخرج', '/ratings': 'التقييم', '/tickets': 'الصيانة', '/partners': 'المعرض', '/ops': 'المرافق', '/growth': 'الإعلانات', '/offers': 'العروض', '/schedule': 'محاضراتي' }
