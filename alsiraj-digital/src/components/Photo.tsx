/** Stills of the campus model and of two sample rooms, plus the sample watch. All of them were rendered for this prototype. */
export type PhotoId = 'hero' | 'gate' | 'main' | 'plaza' | 'east' | 'west' | 'law' | 'library' | 'market' | 'pitch' | 'class' | 'lab' | 'watch' | 'watch-wide'
const files = import.meta.glob<string>('../assets/photos/*.webp', { eager: true, import: 'default' })

/** Takes the name of a built-in picture or the data URL of an uploaded one. */
export const Photo = ({ id, alt = '', className }: { id: PhotoId | (string & {}); alt?: string; className?: string }) => (
  <img className={className} src={files[`../assets/photos/${id}.webp`] ?? id} alt={alt} decoding="async" draggable={false} />
)
