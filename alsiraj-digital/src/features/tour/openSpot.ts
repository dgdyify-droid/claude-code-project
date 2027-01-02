import { create } from 'zustand'
import { navigate } from '../../lib/router'
import type { SpotId } from '../../data/campus'

/** A building to show as soon as the campus page opens, so a lecture card can answer «where is this hall». */
export const useSpot = create<{ id: SpotId | null }>(() => ({ id: null }))
export function openSpot(id: SpotId) { useSpot.setState({ id }); navigate('/tour') }
