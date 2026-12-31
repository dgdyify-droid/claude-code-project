import { useState } from 'react'
import { Emblem } from '../../components/Emblem'
import { IconBtn, Optional } from '../../components/ui'
import { useStore } from '../../store'

/** In-app sponsor slot. Shows nothing when no slot is active for this place. */
export function SponsorBanner({ place }: { place: string }) {
  const all = useStore((s) => s.sponsors).filter((s) => s.active)
  const list = [...all.filter((s) => s.place === place), ...(place === 'الصفحة الرئيسية' ? all.filter((s) => s.place !== place) : [])]
  const [i, setI] = useState(0)
  if (!list.length) return null
  const s = list[i % list.length]
  return (
    <aside className={`sponsor sp-${s.tone}`} aria-label="مساحة راعٍ">
      <Emblem />
      <div><span>مساحة راعٍ، مثال توضيحي</span><b>{s.name}</b><p>{s.line}</p></div>
      <div className="row"><Optional />{list.length > 1 && <IconBtn icon="ChevronLeft" label="الإعلان التالي" onClick={() => setI(i + 1)} />}</div>
    </aside>
  )
}
