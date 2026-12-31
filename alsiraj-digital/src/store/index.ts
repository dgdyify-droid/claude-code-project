import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { can, type Permission } from '../access/permissions'
import type { Account } from '../access/types'
import { seed, VERSION, type State } from './state'

const memory = new Map<string, string>()
/** localStorage when the browser allows it, memory when it does not (private or sandboxed previews). */
const safe: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k) } catch { return memory.get(k) ?? null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { memory.set(k, v) } },
  removeItem: (k) => { try { localStorage.removeItem(k) } catch { memory.delete(k) } },
}

export const useStore = create<State>()(
  persist(() => seed(), {
    name: 'siraj-prototype',
    version: VERSION,
    storage: createJSONStorage(() => safe),
    migrate: () => seed(),
  }),
)

export const getMe = (s: State = useStore.getState()): Account | null => (s.sessionId ? s.accounts[s.sessionId] ?? null : null)
/** The signed-in account. Only used below the shell, where a session always exists. */
export const useMe = () => useStore((s) => getMe(s))!
export const useCan = (p: Permission) => useStore((s) => can(getMe(s), p))
