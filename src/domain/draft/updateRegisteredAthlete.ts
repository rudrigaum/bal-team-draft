import { addRegisteredAthlete } from './addRegisteredAthlete'
import type {
  AddRegisteredAthleteErrorCode,
} from './addRegisteredAthlete'
import type {
  DraftSetup,
  RegisteredAthlete,
} from './prepareDraftRoster'

export type UpdateRegisteredAthleteErrorCode =
  | AddRegisteredAthleteErrorCode
  | 'ATHLETE_NOT_FOUND'
  | 'ATHLETE_ID_CHANGE_NOT_ALLOWED'

export type UpdateRegisteredAthleteResult =
  | {
      readonly isSuccess: true
      readonly setup: DraftSetup
    }
  | {
      readonly isSuccess: false
      readonly code: UpdateRegisteredAthleteErrorCode
    }

export function updateRegisteredAthlete(
  setup: DraftSetup,
  athleteId: string,
  updatedAthlete: RegisteredAthlete,
): UpdateRegisteredAthleteResult {
  const athleteIndex = setup.athletes.findIndex(
    (athlete) => athlete.id === athleteId,
  )

  if (athleteIndex === -1) {
    return {
      isSuccess: false,
      code: 'ATHLETE_NOT_FOUND',
    }
  }

  if (updatedAthlete.id !== athleteId) {
    return {
      isSuccess: false,
      code: 'ATHLETE_ID_CHANGE_NOT_ALLOWED',
    }
  }

  const otherAthletes = setup.athletes.filter(
    (_, index) => index !== athleteIndex,
  )

  const validation = addRegisteredAthlete(
    {
      ...setup,
      athletes: otherAthletes,
    },
    updatedAthlete,
  )

  if (!validation.isSuccess) {
    return validation
  }

  return {
    isSuccess: true,
    setup: {
      ...setup,
      athletes: setup.athletes.map((athlete, index) =>
        index === athleteIndex ? updatedAthlete : athlete,
      ),
    },
  }
}