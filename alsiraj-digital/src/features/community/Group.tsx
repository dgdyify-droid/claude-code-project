import { useEffect, useRef, useState } from 'react'
import { Art, type FaceId } from '../../components/Art'
import { Icon } from '../../components/Icon'
import { Badge, Chips, Empty, IconBtn, Page, type Tone } from '../../components/ui'
import { can } from '../../access/permissions'
import { STAGE_LABEL, type Stage } from '../../access/types'
import { FACES, POST_KIND, postReaches, type Post, type PostKind } from '../../data/community'
import { audienceSize } from '../../data/finance'
import { deptOf } from '../../data/departments'
import { date, num, time } from '../../lib/format'
import { fileSize, shrink } from '../../lib/photo'
import { useMe, useStore } from '../../store'
import { addPost, pinPost, reactPost, removePost, seePosts } from '../../store/actions'
import { toast } from '../../store/toast'

const TONE: Record<PostKind, Tone> = { announce: 'info', task: 'warn', file: 'mute' }
const KIND_ICON = { announce: 'Megaphone', task: 'NotebookPen', file: 'Paperclip' } as const
const short = (n: string) => n.replace(/^((أ|م|د)\.)+\s*/, '').split(' ').slice(0, 2).map((w) => w[0]).join(' ')
const faceCount = (p: Post, f: FaceId) => (p.base[f] ?? 0) + Object.values(p.reacts).filter((x) => x === f).length

function Bubble({ p }: { p: Post }) {
  const me = useMe()
  const [tray, setTray] = useState(false)
  const mine = p.fromId === me.id
  const react = can(me, 'group.react')
  const my = p.reacts[me.id]
  const seen = p.seenBase + p.seenBy.length
  const shown = FACES.filter((f) => faceCount(p, f.id) > 0).sort((a, b) => faceCount(p, b.id) - faceCount(p, a.id)).slice(0, 4)
  return (
    <li className={`msg ${mine ? 'mine' : ''}`} id={`post-${p.id}`}>
      {!mine && <span className="avatar" aria-hidden="true">{short(p.from)}</span>}
      <article className="bubble">
        <header>{!mine && <b>{p.from}</b>}<Badge tone={TONE[p.kind]} icon={KIND_ICON[p.kind]}>{POST_KIND[p.kind]}</Badge>{p.stage && <Badge tone="mute" icon="UsersRound">{STAGE_LABEL[p.stage]}</Badge>}</header>
        {p.image && <img className="shot" src={p.image} alt="صورة مرفقة بالمنشور" />}
        {p.body && <p>{p.body}</p>}
        {p.file && <div className="file"><Icon name="FileText" size={26} /><div><b>{p.file.name}</b><small>{fileSize(p.file.size)}</small></div></div>}
        {p.sticker && <Art id={p.sticker} size={124} alt={FACES.find((f) => f.id === p.sticker)?.label} className="bob" />}
        {tray && (
          <div className="tray" role="group" aria-label="اختر ملصقًا">
            {FACES.map((f) => <button key={f.id} type="button" aria-pressed={my === f.id} onClick={() => { reactPost(p.id, f.id); setTray(false) }}><Art id={f.id} size={42} />{f.label}</button>)}
          </div>
        )}
        <footer>
          <span>{time(p.at)}{mine && seen > 0 && <>، شاهده {num(seen)} من {num(audienceSize(p.dept, p.stage))}</>}</span>
          {shown.map((f) => react
            ? <button key={f.id} type="button" className={`face ${my === f.id ? 'on' : ''}`} aria-pressed={my === f.id} aria-label={`${f.label}، ${faceCount(p, f.id)}`} onClick={() => reactPost(p.id, f.id)}><Art id={f.id} size={24} />{num(faceCount(p, f.id))}</button>
            : <span key={f.id} className="face"><Art id={f.id} size={24} alt={f.label} />{num(faceCount(p, f.id))}</span>)}
          {react && <button type="button" className="add-face" aria-label="تفاعل بملصق" aria-expanded={tray} onClick={() => setTray(!tray)}><Icon name={tray ? 'X' : 'SmilePlus'} size={18} /></button>}
          {can(me, 'group.post') && <button type="button" className="add-face" aria-label={p.pinned ? 'إلغاء التثبيت' : 'تثبيت المنشور'} aria-pressed={!!p.pinned} onClick={() => pinPost(p.id)}><Icon name="Pin" size={16} /></button>}
          {mine && <button type="button" className="add-face" aria-label="حذف المنشور" onClick={() => removePost(p.id)}><Icon name="Trash2" size={16} /></button>}
        </footer>
      </article>
    </li>
  )
}

function Compose({ onSent }: { onSent: () => void }) {
  const [kind, setKind] = useState<PostKind>('announce')
  const [stage, setStage] = useState<0 | Stage>(0)
  const [body, setBody] = useState('')
  const [sticker, setSticker] = useState<FaceId | undefined>()
  const [image, setImage] = useState<string | undefined>()
  const [file, setFile] = useState<Post['file']>()
  const [tray, setTray] = useState(false)
  const [wide, setWide] = useState(false)
  const photo = useRef<HTMLInputElement>(null)
  const doc = useRef<HTMLInputElement>(null)
  const empty = !body.trim() && !sticker && !image && !file
  const send = () => {
    if (empty) return
    if (!addPost({ kind: file && kind === 'announce' ? 'file' : kind, body: body.trim(), stage: stage || undefined, sticker, image, file })) return
    setBody(''); setSticker(undefined); setImage(undefined); setFile(undefined); setTray(false)
    onSent()
  }
  return (
    <section className="compose" aria-label="منشور جديد" onFocus={() => setWide(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget) && empty) { setWide(false); setTray(false) } }}>
      {wide && <><Chips slide label="نوع المنشور" value={kind} onChange={setKind} options={(Object.keys(POST_KIND) as PostKind[]).map((k) => ({ value: k, label: POST_KIND[k] }))} />
      <Chips slide label="المرحلة" value={stage} onChange={setStage} options={[{ value: 0 as 0 | Stage, label: 'كل المراحل' }, ...([1, 2, 3, 4] as Stage[]).map((s) => ({ value: s as 0 | Stage, label: STAGE_LABEL[s].replace('المرحلة ', '') }))]} /></>}
      {tray && <div className="tray" role="group" aria-label="ملصق مع المنشور">{FACES.map((f) => <button key={f.id} type="button" aria-pressed={sticker === f.id} onClick={() => { setSticker(sticker === f.id ? undefined : f.id); setTray(false) }}><Art id={f.id} size={42} />{f.label}</button>)}</div>}
      {(sticker || image || file) && (
        <div className="row">
          {sticker && <span className="extra"><Art id={sticker} size={54} /><button type="button" aria-label="إزالة الملصق" onClick={() => setSticker(undefined)}><Icon name="X" size={16} /></button></span>}
          {image && <span className="extra"><img className="shot" src={image} alt="الصورة المختارة" /><button type="button" aria-label="إزالة الصورة" onClick={() => setImage(undefined)}><Icon name="X" size={16} /></button></span>}
          {file && <span className="extra"><Icon name="FileText" size={20} /><b>{file.name}</b><button type="button" aria-label="إزالة الملف" onClick={() => setFile(undefined)}><Icon name="X" size={16} /></button></span>}
        </div>
      )}
      <div className="line">
        <IconBtn icon="SmilePlus" label="ملصق" aria-expanded={tray} onClick={() => setTray(!tray)} />
        <IconBtn icon="ImagePlus" label="صورة" onClick={() => photo.current?.click()} />
        <IconBtn icon="Paperclip" label="ملف" onClick={() => doc.current?.click()} />
        <textarea rows={1} value={body} maxLength={600} aria-label="نص المنشور" placeholder="اكتب هنا" onChange={(e) => setBody(e.target.value)} />
        <button type="button" className="icon-btn send" aria-label="نشر" disabled={empty} onClick={send}><Icon name="Send" /></button>
      </div>
      <input ref={photo} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setImage(await shrink(f).catch(() => { toast('تعذّر فتح الصورة', undefined, 'bad'); return undefined })) }} />
      <input ref={doc} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { setFile({ name: f.name, size: f.size }); setKind('file') } }} />
    </section>
  )
}

export function GroupPage() {
  const me = useMe()
  const posts = useStore((s) => s.posts).filter((p) => postReaches(p, me)).sort((a, b) => a.at - b.at)
  const [f, setF] = useState<'all' | PostKind>('all')
  const end = useRef<HTMLDivElement>(null)
  const list = posts.filter((p) => f === 'all' || p.kind === f)
  const pinned = posts.find((p) => p.pinned)
  const poster = can(me, 'group.post')
  const toEnd = () => requestAnimationFrame(() => end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }))
  useEffect(() => { seePosts() }, [posts.length])
  // The newest post is at the bottom, as in any group chat, so open there.
  useEffect(() => { const t = setTimeout(() => end.current?.scrollIntoView({ block: 'end' }), 30); return () => clearTimeout(t) }, [])
  let day = ''
  return (
    <Page title={`قروب ${deptOf(me.dept)?.short ?? me.dept}`} sub={poster ? 'انشر لطلبة قسمك. النشر للتدريسيين فقط، والطلبة يتفاعلون بالملصقات.' : 'تبليغات أساتذة القسم وواجباتهم وملفاتهم. النشر للتدريسيين فقط.'} optional>
      <div className="chat">
        <Chips slide label="تصفية المنشورات" value={f} onChange={setF} options={[{ value: 'all' as 'all' | PostKind, label: 'الكل' }, ...(Object.keys(POST_KIND) as PostKind[]).map((k) => ({ value: k as 'all' | PostKind, label: POST_KIND[k] }))]} />
        {pinned && <button type="button" className="pinned" onClick={() => { setF('all'); requestAnimationFrame(() => document.getElementById(`post-${pinned.id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })) }}><Icon name="Pin" size={18} /><span><b>مثبّت: </b>{pinned.body || pinned.file?.name}</span></button>}
        {list.length === 0 && <Empty art="chat" title="لا منشورات هنا بعد">{poster ? 'اكتب أول منشور لطلبتك من الأسفل.' : 'عندما ينشر الدكتور شيئًا يصلك إشعار.'}</Empty>}
        <ul className="chat">
          {list.map((p) => { const d = date(p.at); const sep = d !== day; day = d; return [sep && <li key={d} className="day-sep">{d === date(Date.now()) ? 'اليوم' : d}</li>, <Bubble key={p.id} p={p} />] })}
        </ul>
        {poster && <Compose onSent={toEnd} />}
        <div ref={end} />
      </div>
    </Page>
  )
}
