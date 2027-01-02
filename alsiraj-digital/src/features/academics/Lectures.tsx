import type { ReactNode } from 'react'
import { Photo, type PhotoId } from '../../components/Photo'
import type { Lecture } from '../../data/academics'
import { deptOf } from '../../data/departments'
import type { SpotId } from '../../data/campus'
import { openSpot } from '../tour/openSpot'

/** Labs and the main hall have their own picture, other rooms show the building they are in. */
const placeOf = (l: Lecture, room: string): [PhotoId, SpotId] => {
  const b = deptOf(l.dept)?.building ?? 'east'
  return [room.startsWith('مختبر') ? 'lab' : room === 'القاعة الكبرى' ? 'class' : b, room === 'القاعة الكبرى' ? 'library' : b]
}
export interface Shot { l: Lecture; note?: string; room?: string; off?: boolean; tag?: string }

/** The day's lectures as picture cards. Tapping one opens its building on the campus page, for accounts that have it. */
export function Lectures({ list, campus }: { list: Shot[]; campus: boolean }) {
  return (
    <ol className="shots">
      {list.map(({ l, note, room, off, tag }) => {
        const [photo, spot] = placeOf(l, room ?? l.room)
        const body: ReactNode = <><Photo id={photo} /><time className="tag" dir="ltr">{l.time}</time>{tag && <span className="tag end">{tag}</span>}<b>{l.course}</b><span>{room ? <><s>{l.room}</s> {room}</> : off ? 'أُلغيت' : l.room}{note && `، ${note}`}</span></>
        return <li key={l.course + l.time}>{campus ? <button type="button" className={`shot-card ${off ? 'off' : ''}`} aria-label={`${l.course}، ${l.time}، ${room ?? l.room}. اعرض المبنى في الحرم`} onClick={() => openSpot(spot)}>{body}</button> : <div className={`shot-card ${off ? 'off' : ''}`}>{body}</div>}</li>
      })}
    </ol>
  )
}
