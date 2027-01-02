import { Icon } from './Icon'
import { Link } from './ui'
import { useMe } from '../store'
import { routesFor, SHORT } from '../access/routes'

/** Services as a swipeable row of ringed circles, then quick actions. Anything outside the account's rights is left out. */
export function Rings({ items, actions }: { items: [path: string, count?: number][]; actions: [path: string, label: string][] }) {
  const open = new Map(routesFor(useMe()).map((r) => [r.path, r]))
  return (
    <div className="tray-top" data-tour="quick">
      <nav className="rings" aria-label="خدمات سريعة">
        {items.flatMap(([to, n]) => { const r = open.get(to); return r ? [<Link key={to} to={to} data-tour={to}><i><Icon name={r.icon} size={24} />{!!n && <em>{n}</em>}</i><span>{SHORT[to] ?? r.title}</span></Link>] : [] })}
      </nav>
      <nav className="chips slide" aria-label="إجراءات">
        {actions.filter(([to]) => open.has(to)).map(([to, label], i) => <Link key={to} to={to} className={`chip ${i ? '' : 'first'}`}>{!i && <Icon name="Plus" size={17} />}{label}</Link>)}
      </nav>
    </div>
  )
}
