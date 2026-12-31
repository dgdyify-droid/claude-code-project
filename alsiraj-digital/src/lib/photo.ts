/** Shrinks a chosen photo in the browser so that it fits the prototype's local storage. */
export async function shrink(file: File, max = 900): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.78)
  } finally {
    URL.revokeObjectURL(url)
  }
}
export const fileSize = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} م.ب` : `${Math.max(1, Math.round(n / 1000))} ك.ب`)
