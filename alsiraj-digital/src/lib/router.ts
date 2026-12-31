import { useSyncExternalStore } from 'react'

// Hash router with an in-memory copy, so navigation still works in sandboxed previews
// where the address bar cannot be written.
const read = () => {
  try {
    const h = window.location.hash.replace(/^#/, '')
    return h.startsWith('/') ? h : '/'
  } catch {
    return '/'
  }
}
let current = typeof window === 'undefined' ? '/' : read()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

if (typeof window !== 'undefined')
  window.addEventListener('hashchange', () => {
    const next = read()
    if (next !== current) {
      current = next
      emit()
    }
  })

export function navigate(path: string) {
  if (path !== current) {
    current = path
    try {
      window.location.hash = path
    } catch {
      /* sandboxed: memory state is enough */
    }
    emit()
  } else if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

export const usePath = () =>
  useSyncExternalStore(
    (cb) => (subs.add(cb), () => void subs.delete(cb)),
    () => current,
  )
