import type { Mission } from '../../types'
import { summit } from './summit'
import { goLive } from './go-live'
import { launch } from './launch'
import { townhall } from './townhall'

export { ENVIRONMENTS } from './environments'

/** Order matters: it is the order in which missions appear and unlock. */
export const MISSIONS: Mission[] = [townhall, launch, summit, goLive]

export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id)
}
