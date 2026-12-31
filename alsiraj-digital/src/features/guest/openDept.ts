import { create } from 'zustand'
import { navigate } from '../../lib/router'

/** Which department sheet is open, so that a building on the campus map can open it from another page. */
export const useDept = create<{ name: string | null }>(() => ({ name: null }))
export const setDept = (name: string | null) => useDept.setState({ name })
export function openDept(name: string) { setDept(name); navigate('/departments') }
