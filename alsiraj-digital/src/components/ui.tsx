import { createContext, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type PointerEvent as RPointer, type ReactNode } from 'react'
import { navigate } from '../lib/router'
import { Icon, type IconName } from './Icon'
import { Siraj, type Pose } from './Siraj'
import { badgePrint } from '../lib/hash'
import { ROLE_LABEL, type Account } from '../access/types'

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export function Btn({ kind = 'main', size, icon, go, children, className, ...p }: { kind?: 'main' | 'soft' | 'line' | 'tint' | 'bad'; size?: 'sm'; icon?: IconName; /** The large entry button, with a round arrow at its end. */ go?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...p} className={cx('btn', `btn-${kind}`, size && `btn-${size}`, go && 'go', className)}>
      {icon && <Icon name={icon} size={size ? 16 : 18} />}
      <span>{children}</span>
      {go && <i><Icon name="ArrowLeft" size={20} /></i>}
    </button>
  )
}
export function IconBtn({ icon, label, badge, className, ...p }: { icon: IconName; label: string; badge?: number } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={badge ? `${label}، ${badge} جديد` : label} title={label} {...p} className={cx('icon-btn', className)}>
      <Icon name={icon} />
      {!!badge && <b className="dot-count">{badge}</b>}
    </button>
  )
}
export function Link({ to, children, className, ...p }: { to: string; children: ReactNode; className?: string; 'aria-current'?: 'page' | undefined; 'data-tour'?: string; onClick?: () => void }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      aria-current={p['aria-current']}
      data-tour={p['data-tour']}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey) return
        e.preventDefault()
        p.onClick?.()
        navigate(to)
      }}
    >
      {children}
    </a>
  )
}

export function Card({ title, action, tone, children, className, optional }: { title?: ReactNode; action?: ReactNode; tone?: 'navy'; children: ReactNode; className?: string; optional?: boolean }) {
  return (
    <section className={cx('card', tone && `card-${tone}`, className)}>
      {title && (
        <header className="card-head">
          <h2>{title}</h2>
          {optional && <Optional />}
          {action && <div className="card-act">{action}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'mute' | 'tint'
const TONE_ICON: Record<Tone, IconName> = { ok: 'Check', warn: 'Clock', bad: 'TriangleAlert', info: 'Info', mute: 'Minus', tint: 'Award' }
export const Badge = ({ tone = 'mute', children, icon }: { tone?: Tone; children: ReactNode; icon?: IconName }) => (
  <span className={`badge t-${tone}`}><Icon name={icon ?? TONE_ICON[tone]} size={14} />{children}</span>
)
/** Marks Priority 3 modules everywhere they appear. */
export const Optional = () => <span className="badge t-opt">مقترح اختياري</span>

export const Callout = ({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) => (
  <div className={`callout t-${tone}`}><Icon name={tone === 'info' ? 'Info' : TONE_ICON[tone]} size={18} /><div>{children}</div></div>
)

export const Stat = ({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) => (
  <div className="stat"><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
)
export const Facts = ({ rows }: { rows: [ReactNode, ReactNode][] }) => (
  <dl className="facts">{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
)

export function Meter({ value, label, tone }: { value: number; label: string; tone?: 'ok' }) {
  return <div className={cx('meter', tone && `m-${tone}`)} role="img" aria-label={`${label}: ${value}%`}><i style={{ width: `${Math.min(100, value)}%` }} /></div>
}

export function Steps({ steps, at, times }: { steps: readonly string[]; at: number; times?: (string | undefined)[] }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}>
          <i>{i < at || (i === at && at === steps.length - 1) ? <Icon name="Check" size={14} /> : null}</i>
          <div><span>{s}</span>{times?.[i] && <small>{times[i]}</small>}</div>
        </li>
      ))}
    </ol>
  )
}

/** slide = one swipeable row on narrow screens instead of wrapping. */
export function Chips<T extends string | number>({ options, value, onChange, label, slide }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; slide?: boolean }) {
  return (
    <div className={cx('chips', slide && 'slide')} role="group" aria-label={label}>
      {options.map((o) => <button key={String(o.value)} type="button" className="chip" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  )
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (p: { id: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode }) {
  const id = useId()
  return (
    <div className={cx('field', !!error && 'has-error')}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': `${id}-h` })}
      <small id={`${id}-h`} role={error ? 'alert' : undefined}>{error || hint}</small>
    </div>
  )
}

/** One glass input line: icon, thin divider, text. Passwords get a show button. */
export function Pill({ icon, label, error, secret, ...p }: { icon: IconName; label: string; error?: string; secret?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false)
  return (
    <div className="stack-s">
      <div className={`pill ${error ? 'bad' : ''}`}>
        <Icon name={icon} size={22} />
        <input {...p} aria-label={label} placeholder={label} aria-invalid={!!error} type={secret && !show ? 'password' : 'text'} autoComplete="off" spellCheck={false} />
        {secret && <button type="button" aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} aria-pressed={show} onClick={() => setShow(!show)}><Icon name={show ? 'EyeOff' : 'Eye'} size={21} /></button>}
      </div>
      {error && <small className="err" role="alert">{error}</small>}
    </div>
  )
}

const CloseCtx = createContext<() => void>(() => {})
/** Closes the surrounding sheet with its exit animation. */
export const useClose = () => useContext(CloseCtx)

/**
 * Native <dialog>: focus trap, Escape and backdrop come from the browser.
 * On a phone it is a glass pane that can be pulled down by its header.
 */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const from = useRef<{ y: number; t: number } | null>(null)
  const [closing, setClosing] = useState(false)
  const leave = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    setClosing(true)
    setTimeout(onClose, 220)
  }
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    return () => d.close()
  }, [])
  const down = (e: RPointer) => {
    if (innerWidth >= 760 || (e.target as Element).closest('button')) return
    from.current = { y: e.clientY, t: performance.now() }
    e.currentTarget.setPointerCapture(e.pointerId)
    ref.current!.classList.add('drag')
  }
  const move = (e: RPointer) => { if (from.current) ref.current!.style.transform = `translateY(${Math.max(0, e.clientY - from.current.y)}px)` }
  const up = (e: RPointer) => {
    if (!from.current) return
    const by = e.clientY - from.current.y, speed = by / Math.max(1, performance.now() - from.current.t)
    from.current = null
    ref.current!.classList.remove('drag')
    ref.current!.style.transform = ''
    if (by > 130 || (by > 30 && speed > 0.6)) leave()
  }
  return (
    <dialog ref={ref} className={cx('sheet', closing && 'closing')} aria-label={title} onCancel={(e) => { e.preventDefault(); leave() }} onClick={(e) => e.target === ref.current && leave()}>
      <CloseCtx.Provider value={leave}>
        <div className="sheet-in">
          <header onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><h2>{title}</h2><IconBtn icon="X" label="إغلاق" onClick={leave} /></header>
          {children}
        </div>
      </CloseCtx.Provider>
    </dialog>
  )
}

/** A segmented control with a sliding glass thumb. */
export function Segs<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string; icon?: IconName }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segs" role="group" aria-label={label} style={{ '--n': options.length, '--i': options.findIndex((o) => o.value === value) } as CSSProperties}>
      <i aria-hidden="true" />
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.icon && <Icon name={o.icon} size={17} />}{o.label}</button>)}
    </div>
  )
}

export function Qty({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  return (
    <div className="qty" role="group" aria-label={`كمية ${name}`}>
      <button type="button" aria-label="زيادة" onClick={() => onChange(value + 1)}><Icon name="Plus" size={16} /></button>
      <b>{value}</b>
      <button type="button" aria-label="إنقاص" onClick={() => onChange(value - 1)}><Icon name="Minus" size={16} /></button>
    </div>
  )
}

export const Empty = ({ icon, pose, title, children }: { icon?: IconName; pose?: Pose; title: string; children?: ReactNode }) => (
  <div className="empty">{pose ? <Siraj pose={pose} /> : icon && <Icon name={icon} size={30} />}<b>{title}</b>{children && <div>{children}</div>}</div>
)

/** Role badge with a short account fingerprint, so staff can tell isolated accounts apart at a glance. */
export const RoleBadge = ({ a }: { a: Account }) => (
  <span className={cx('role-badge', a.role === 'executive' && 'rb-high')}>
    <Icon name={a.role === 'executive' ? 'LockKeyhole' : 'ShieldCheck'} size={16} />
    <span>{a.alumni ? 'خريج' : ROLE_LABEL[a.role]}</span>
    <code dir="ltr">{badgePrint(a.id)}</code>
  </span>
)

export function useNow(ms: number) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => set(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

/** A titled row above a list, with a count and one link to the rest. */
export const Sec = ({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) => (
  <section className="sec"><header><h2>{title}</h2>{!!count && <span className="cnt">{count}</span>}{action}</header>{children}</section>
)

export function Page({ title, sub, action, optional, children }: { title: string; sub?: ReactNode; action?: ReactNode; optional?: boolean; children: ReactNode }) {
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {optional && <Optional />}
          {sub && <p>{sub}</p>}
        </div>
        {action && <div className="page-act">{action}</div>}
      </div>
      {children}
    </>
  )
}
