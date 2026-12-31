/** Loads the family in assets/licensed-font, if someone put one there. Its CSS name is «Own». */
const files = import.meta.glob<string>('../assets/licensed-font/*.{woff2,otf,ttf}', { eager: true, query: '?url', import: 'default' })
const WEIGHT: Record<string, string> = { light: '300', regular: '400', medium: '500', bold: '700', black: '900' }

export function loadBrandFont() {
  for (const [path, url] of Object.entries(files)) {
    const weight = WEIGHT[path.match(/(light|regular|medium|bold|black)\.\w+$/i)?.[1].toLowerCase() ?? '']
    if (weight) document.fonts.add(new FontFace('Own', `url(${url})`, { weight, display: 'swap' }))
  }
}
