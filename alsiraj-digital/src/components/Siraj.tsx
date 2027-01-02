import { memo, useId, type ReactNode } from 'react'
import type { FaceId } from '../data/community'

/**
 * Siraj, the flame mascot. Every drawing shares one head outline (origin at the head centre, 530 units wide),
 * so a pose only adds a body and a mood only swaps the eyes. Colours come from --si-* in base.css.
 */
const HEAD = 'M-22-352C58-338 120-255 117-160C126-185 134-215 133-248C198-205 232-115 223-35C240-55 250-80 253-108C272-45 268 0 243 66C250 62 256 56 261 48C240 150 150 214 45 213C-80 212-200 150-246 52C-258 28-263 6-263-15C-252 5-238 16-220 22C-262-65-245-135-195-185C-196-155-184-128-165-112C-160-185-105-262-30-284C-14-302-15-330-22-352Z'
const CURL = 'M-22-352C20-308-8-256-62-202C-40-242-27-264-27-288C-14-304-15-330-22-352Z'
const TORSO = 'M-48 196C-80 260-80 420-94 496C-130 506-136 556-116 556L-6 556C4 556 2 520 10 486C18 520 16 556 26 556L136 556C156 556 150 506 114 496C100 420 100 260 68 196Z'
const ARM = 'M-44 216C-112 240-136 318-132 380C-128 426-82 432-70 394C-62 360-58 322-40 288Z'
const ARM_R = 'M64 216C132 240 156 318 152 380C148 426 102 432 90 394C82 360 78 322 60 288Z'
const ZIG = (x: number, y: number) => `M${x + 9} ${y - 34}l-24 20 26 4-26 20 26 4-22 22`

export type Mood = 'calm' | 'happy' | 'wink' | 'wow' | 'firm' | 'low'
export type Pose = 'head' | 'stand' | 'globe' | 'sit' | 'peek' | 'hang'

const BOX: Record<Pose, string> = {
  head: '-300 -372 600 610', stand: '-330 -372 680 1000', globe: '-360 -372 760 1000',
  sit: '-370 -372 760 1040', peek: '-300 -372 600 660', hang: '-260 -900 520 1270',
}

function Eyes({ mood, fill }: { mood: Mood; fill: string }) {
  const open = { left: <ellipse cx="-59" cy="73" rx="49" ry="72" />, right: <ellipse cx="103" cy="86" rx="46" ry="70" transform="rotate(10 103 86)" /> }
  const line = { fill: 'none', stroke: fill, strokeWidth: 22, strokeLinecap: 'round' as const }
  const body = mood === 'happy' ? <g {...line}><path d="M-108 92Q-60 18-12 92M58 98Q104 26 150 98" /></g>
    : mood === 'wink' ? <>{open.left}<path {...line} d="M58 78Q104 138 150 78" /></>
    : mood === 'wow' ? <><ellipse cx="-62" cy="66" rx="58" ry="82" /><ellipse cx="108" cy="76" rx="55" ry="80" transform="rotate(8 108 76)" /></>
    : mood === 'firm' ? <><path d="M-112 34L-8 66C-8 126-34 146-58 146C-92 146-112 104-112 34Z" /><path d="M52 70L156 44C158 112 138 152 108 154C74 156 52 120 52 70Z" /></>
    : mood === 'low' ? <><path d="M-137-16C-90-20-10-50 18-90C40-10 20 80-35 83C-90 84-125 40-137-16Z" /><path d="M65-100C100-88 160-90 192-107C200-50 175 12 138 13C95 14 68-50 65-100Z" /></>
    : <>{open.left}{open.right}</>
  return <g className={mood === 'calm' || mood === 'wow' ? 'si-eyes' : undefined} fill={fill}>{body}</g>
}

interface Props { pose?: Pose; mood?: Mood; still?: boolean; className?: string; label?: string; children?: ReactNode }

export const Siraj = memo(function Siraj({ pose = 'head', mood = 'calm', still, className = '', label, children }: Props) {
  const id = useId().replace(/[^\w-]/g, '')
  const rim = `url(#${id}r)`, ink = `url(#${id}i)`, eye = `url(#${id}e)`
  /** A lit shape with a slightly smaller dark one on top: the rim stays thicker on the upper left, like a real light. */
  const lit = (d: string, k = 0.974, dx = 3, dy = 3) => <><path d={d} fill={rim} stroke={rim} strokeWidth="7" strokeLinejoin="round" /><path d={d} fill={ink} transform={`translate(${dx} ${dy}) scale(${k})`} /></>
  const limb = (d: string, sw = 9) => <path d={d} fill={ink} stroke={rim} strokeWidth={sw} strokeLinejoin="round" />
  const head = (eyes: ReactNode) => <>{lit(HEAD)}<path d={CURL} fill={rim} opacity=".9" />{eyes}</>
  const floor = (cy: number, rx = 300) => <><ellipse cx="10" cy={cy} rx={rx} ry={rx * 0.15} fill={`url(#${id}f)`} /><ellipse cx="10" cy={cy} rx={rx * 0.84} ry={rx * 0.115} fill="none" stroke={rim} strokeWidth="9" /><ellipse cx="10" cy={cy} rx={rx} ry={rx * 0.15} fill="none" stroke={rim} strokeWidth="3" opacity=".55" /></>

  return (
    <svg className={`siraj si-${pose} ${still ? 'still' : ''} ${className}`} viewBox={BOX[pose]} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stopColor="var(--si-1)" /><stop offset=".45" stopColor="var(--si-2)" /><stop offset="1" stopColor="var(--si-3)" /></linearGradient>
        <radialGradient id={`${id}i`} cx=".5" cy=".3" r=".9"><stop offset="0" stopColor="var(--si-ink)" /><stop offset="1" stopColor="var(--si-ink2)" /></radialGradient>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--si-1)" /><stop offset="1" stopColor="var(--si-eye)" /></linearGradient>
        <radialGradient id={`${id}f`}><stop offset="0" stopColor="var(--si-2)" stopOpacity=".5" /><stop offset="1" stopColor="var(--si-2)" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}g`} cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="var(--si-1)" /><stop offset=".55" stopColor="var(--si-2)" /><stop offset="1" stopColor="var(--si-3)" /></radialGradient>
        {pose === 'peek' && <clipPath id={`${id}c`}><rect x="-320" y="-380" width="640" height="590" /></clipPath>}
      </defs>

      {pose === 'hang' ? (
        <g className="si-swing">
          <path d="M26-900V-470" stroke={rim} strokeWidth="8" />
          {limb('M68-196C74-280 84-400 62-462C48-506 10-506 4-462C2-380-10-280-20-196Z')}
          {limb('M-40-196C-130-250-190-400-170-466C-150-516-50-520-20-478C10-430 4-330 18-196Z')}
          {[[-38, -420], [124, -415]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="48" ry="74" fill={ink} stroke={rim} strokeWidth="9" /><path d={ZIG(x!, y!)} fill="none" stroke={eye} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></g>)}
          <path d="M26-476C10-450 14-420 28-396M26-476C46-452 40-420 28-396" fill="none" stroke={rim} strokeWidth="8" />
          <g transform="rotate(180)">{lit(HEAD)}<path d={CURL} fill={rim} opacity=".9" /></g>
          <Eyes mood="low" fill={eye} />
        </g>
      ) : pose === 'peek' ? <>
        <g clipPath={`url(#${id}c)`}>{head(<Eyes mood={mood} fill={eye} />)}</g>
        {limb('M-262 232C-268 182-226 150-176 152C-126 154-92 186-96 226C-98 262-150 268-184 262C-224 264-258 262-262 232Z')}
        {limb('M262 232C268 182 226 150 176 152C126 154 92 186 96 226C98 262 150 268 184 262C224 264 258 262 262 232Z')}
        <path d="M-206 262C-208 246-204 236-200 230M-158 264C-160 248-156 238-152 232M206 262C208 246 204 236 200 230M158 264C160 248 156 238 152 232" fill="none" stroke={rim} strokeWidth="6" strokeLinecap="round" opacity=".7" />
      </> : pose === 'sit' ? <>
        {floor(588, 330)}
        {limb('M-86 190C-176 230-214 330-190 430L220 430C236 330 190 230 110 190Z')}
        {limb('M250 404C330 420 342 540 268 574C200 604 110 600 60 560C40 500 160 400 250 404Z')}
        {limb('M-158 376C-250 372-272 480-214 548C-170 592-80 590 20 590C110 592 136 566 96 530C20 462-60 388-158 376Z')}
        {limb('M-140 552C-136 500-60 490 10 510C76 530 128 560 118 584C60 604-144 606-140 552Z')}
        <path d="M-74 232L78 300 46 478-108 392Z" fill={ink} stroke={rim} strokeWidth="8" strokeLinejoin="round" />
        <path d="M240 244L92 300 46 478 204 430Z" fill={ink} stroke={rim} strokeWidth="8" strokeLinejoin="round" />
        <path d="M-58 226C0 226 56 250 84 290C116 252 168 232 222 232L230 244C176 250 122 268 88 310C52 272 0 248-66 240Z" fill={eye} stroke={rim} strokeWidth="5" strokeLinejoin="round" />
        {limb('M-164 372C-160 326-96 318-58 342C-28 364-40 404-84 410C-130 414-168 404-164 372Z')}
        {limb('M180 420C158 396 170 344 202 340C236 344 244 396 222 424C208 438 192 434 180 420Z')}
        {head(<Eyes mood={mood} fill={eye} />)}
      </> : pose === 'stand' || pose === 'globe' ? <>
        {floor(566)}
        {pose === 'globe' && <path d="M-150 330C-330 320-370 240-250 190M236 130C380 150 400 250 300 320" fill="none" stroke={rim} strokeWidth="12" strokeLinecap="round" />}
        {limb(ARM)}{pose === 'stand' ? limb(ARM_R) : limb('M62 216C110 240 150 330 232 346C270 356 262 404 218 404C140 404 84 372 56 300Z')}
        {limb(TORSO)}
        {head(<Eyes mood={mood} fill={eye} />)}
        {pose === 'globe' && <>
          <circle cx="262" cy="270" r="88" fill={`url(#${id}g)`} stroke="var(--si-1)" strokeWidth="5" />
          <path d="M214 212c28-14 52-10 56 4s-20 18-22 36-26 6-34-8-14-26 0-32ZM286 250c26-10 48 4 46 30s-22 50-34 46-4-28-16-40-18-28 4-36ZM216 302c18-4 30 8 26 22s-16 14-24 4-14-22-2-26Z" fill="var(--si-3)" opacity=".75" />
          <path d="M-150 330C0 352 200 320 340 226" fill="none" stroke={rim} strokeWidth="9" strokeLinecap="round" />
        </>}
      </> : head(<Eyes mood={mood} fill={eye} />)}
      {children}
    </svg>
  )
})

/* ---------- stickers taken from the character: used for reactions, posts and notices ---------- */
const MARK = { fill: 'none', stroke: 'var(--si-2)', strokeWidth: 26, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const SET: Record<FaceId, { mood: Mood; mark: ReactNode }> = {
  'f-ok': { mood: 'happy', mark: <><circle cx="200" cy="150" r="82" fill="var(--si-2)" stroke="var(--si-ink2)" strokeWidth="16" /><path {...MARK} stroke="var(--si-ink2)" d="M164 152l26 28 48-56" /></> },
  'f-love': { mood: 'happy', mark: <path d="M196 226C120 176 108 138 124 110C140 84 178 86 196 116C214 86 252 84 268 110C284 138 272 176 196 226Z" fill="var(--si-2)" stroke="var(--si-ink2)" strokeWidth="16" strokeLinejoin="round" /> },
  'f-ask': { mood: 'calm', mark: <g transform="translate(218 -262)"><path {...MARK} d="M34-44C18-76-32-70-32-30C-32 4 6 2 4 40" /><circle cx="4" cy="86" r="16" fill="var(--si-2)" /></g> },
  'f-luck': { mood: 'wink', mark: <path {...MARK} d="M218-296L238-352M262-250L312-282M282-194L340-200" /> },
  'f-grad': { mood: 'happy', mark: <g transform="translate(104 -92) rotate(17) scale(.68)" stroke="var(--si-1)" strokeWidth="14" strokeLinejoin="round"><path d="M-158-236L158-236 150-122C80-154-80-154-150-122Z" fill="var(--si-ink2)" /><path d="M0-356L286-250 0-148-286-250Z" fill="var(--si-3)" /><path d="M0-252L214-196V-92" fill="none" strokeLinecap="round" /><circle cx="214" cy="-78" r="18" fill="var(--si-1)" /></g> },
  'f-wow': { mood: 'wow', mark: <g fill="var(--si-2)"><path d="M226-356H274L264-244H236Z" strokeLinejoin="round" stroke="var(--si-2)" strokeWidth="12" /><circle cx="250" cy="-196" r="20" /></g> },
}
export const Sticker = memo(({ id, label, className = '' }: { id: FaceId; label?: string; className?: string }) => <Siraj still label={label} className={`sticker ${className}`} mood={SET[id].mood}>{SET[id].mark}</Siraj>)
