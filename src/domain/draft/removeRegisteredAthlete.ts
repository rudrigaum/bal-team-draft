import type { DraftSetup } from './prepareDraftRoster'

export type RemoveRegisteredAthleteResult =
  | {
      readonly isSuccess: true
      readonly setup: DraftSetup
    }
  | {
      readonly isSuccess: false
      readonly code: 'ATHLETE_NOT_FOUND'
    }

export function removeRegisteredAthlete(
  setup: DraftSetup,
  athleteId: string,
): RemoveRegisteredAthleteResult {
  const athleteIndex = setup.athletes.findIndex(
    (athlete) => athlete.id === athleteId,
  )

  if (athleteIndex === -1) {
    return {
      isSuccess: false,
      code: 'ATHLETE_NOT_FOUND',
    }
  }

  return {
    isSuccess: true,
    setup: {
      ...setup,
      athletes: setup.athletes.filter(
        (_, index) => index !== athleteIndex,
      ),
    },
  }
}