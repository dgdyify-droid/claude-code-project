/** FNV-1a. Display-grade only: enough for prototype badges, rotating codes and a visible audit chain. */
export function fnv(input: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0')
}

export const badgePrint = (id: string) => fnv(`badge:${id}`).match(/../g)!.join('·')

export const ENTRY_WINDOW = 30_000
/** Entry-only pass payload. It carries no balance, wallet or payment field by design. */
export function entryPass(uid: string, at: number) {
  const slot = Math.floor(at / ENTRY_WINDOW)
  return { slot, payload: `SIRAJ:ENTRY:${uid}:${slot}:${fnv(`${uid}|${slot}|entry`)}` }
}
