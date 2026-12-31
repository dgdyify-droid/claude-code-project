import { useEffect, useRef } from 'react'
import { useToasts, type Tone } from '../store/toast'
import { Icon, type IconName } from './Icon'

const ICON: Record<Tone, IconName> = { ok: 'Check', info: 'Info', warn: 'TriangleAlert', bad: 'X' }
export function Toasts() {
  const { list, drop } = useToasts()
  const ref = useRef<HTMLDivElement>(null)
  const last = list.at(-1)?.id
  // A manual popover sits in the top layer; reopening it lifts toasts above any open dialog.
  useEffect(() => {
    const el = ref.current
    if (!el?.showPopover) return
    try {
      if (el.matches(':popover-open')) el.hidePopover()
      if (list.length) el.showPopover()
    } catch {
      /* older browsers show it as a fixed element */
    }
  }, [last, list.length === 0])
  return (
    <div ref={ref} popover="manual" className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <button key={t.id} type="button" className={`toast k-${t.tone}`} onClick={() => drop(t.id)} aria-label={`${t.title}. إغلاق`}>
          <i><Icon name={ICON[t.tone]} size={16} /></i>
          <span><b>{t.title}</b>{t.body && <small>{t.body}</small>}</span>
        </button>
      ))}
    </div>
  )
}
