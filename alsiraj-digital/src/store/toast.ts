import { create } from 'zustand'
export type Tone = 'ok' | 'info' | 'warn' | 'bad'
export interface Toast { id: number; tone: Tone; title: string; body?: string }
let seq = 0
export const useToasts = create<{ list: Toast[]; drop: (id: number) => void }>((set) => ({
  list: [],
  drop: (id) => set((s) => ({ list: s.list.filter((t) => t.id !== id) })),
}))
export function toast(title: string, body?: string, tone: Tone = 'ok') {
  const id = ++seq
  useToasts.setState((s) => ({ list: [...s.list.slice(-1), { id, tone, title, body }] }))
  setTimeout(() => useToasts.getState().drop(id), 3800)
}
