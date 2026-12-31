/** The seal's rising pages and open book, redrawn as a vector motif for backgrounds and cards. */
const BARS = [
  { x: 5, top: 4, drop: 34 },
  { x: 33, top: 40, drop: 22 },
  { x: 59, top: 68, drop: 18 },
  { x: 83, top: 92, drop: 14 },
]
export function Emblem({ className, stroke }: { className?: string; stroke?: boolean }) {
  const p = stroke ? { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 } : { fill: 'currentColor' }
  const half = BARS.map((b, i) => <path key={i} d={`M${b.x} ${b.top}l22 ${b.drop}V${168 - i * 5}q-11 -4 -22 1z`} {...p} />)
  return (
    <svg className={className} viewBox="-112 0 224 220" aria-hidden="true">
      <g>{half}</g>
      <g transform="scale(-1 1)">{half}</g>
      <path d="M0 186C-24 164-68 160-108 172q22 2 32 14C-46 176-18 182 0 200c18-18 46-24 76-14q10-12 32-14C68 160 24 164 0 186z" {...p} />
    </svg>
  )
}
