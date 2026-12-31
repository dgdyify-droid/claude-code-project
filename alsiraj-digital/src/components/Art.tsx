export type FaceId = 'f-ok' | 'f-love' | 'f-ask' | 'f-luck' | 'f-grad' | 'f-wow'
export type ArtId = FaceId | 'siraj' | 'dent' | 'anes' | 'radi' | 'dtec' | 'biz' | 'fin' | 'acc'
  | 'idcard' | 'campus' | 'chat' | 'basket' | 'books' | 'box' | 'tag' | 'badge' | 'calendar' | 'camera' | 'medal' | 'gift' | 'bell' | 'clip' | 'star' | 'wrench' | 'megaphone' | 'lost' | 'gear' | 'keys' | 'vault' | 'coins' | 'cap'
  | 'bag' | 'phones' | 'laptop' | 'watch' | 'burger' | 'coffee'

const files = import.meta.glob<string>('../assets/art/*.webp', { eager: true, import: 'default' })
export const artUrl = (id: ArtId) => files[`../assets/art/${id}.webp`]

/** A picture rendered from the app's own 3D models (src/three/models.ts). Decorative unless given alt text. */
export const Art = ({ id, size = 64, alt = '', className }: { id: ArtId; size?: number; alt?: string; className?: string }) => (
  <img className={`art ${className ?? ''}`} src={artUrl(id)} alt={alt} width={size} height={size} draggable={false} />
)
