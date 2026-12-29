import type {
  DraftSetup,
  RegisteredAthlete,
} from './prepareDraftRoster'

export type AddRegisteredAthleteErrorCode =
  | 'INVALID_ATHLETE_ID'
  | 'DUPLICATE_ATHLETE_ID'
  | 'INVALID_ATHLETE_NAME'
  | 'INVALID_ATHLETE_POSITION'
  | 'INVALID_SKILL_STARS'
  | 'INVALID_ATTENDANCE_STARS'

export type AddRegisteredAthleteResult =
  | {
      readonly isSuccess: true
      readonly setup: DraftSetup
    }
  | {
      readonly isSuccess: false
      readonly code: AddRegisteredAthleteErrorCode
    }

export function addRegisteredAthlete(
  setup: DraftSetup,
  athlete: RegisteredAthlete,
): AddRegisteredAthleteResult {
  if (athlete.id.trim().length === 0) {
    return {
      isSuccess: false,
      code: 'INVALID_ATHLETE_ID',
    }
  }

  if (
    setup.athletes.some(
      (registeredAthlete) => registeredAthlete.id === athlete.id,
    )
  ) {
    return {
      isSuccess: false,
      code: 'DUPLICATE_ATHLETE_ID',
    }
  }

  if (athlete.name.trim().length === 0) {
    return {
      isSuccess: false,
      code: 'INVALID_ATHLETE_NAME',
    }
  }

  if (athlete.position === 'goalkeeper') {
    if (
      athlete.attendanceStars !== 1 &&
      athlete.attendanceStars !== 2
    ) {
      return {
        isSuccess: false,
        code: 'INVALID_ATTENDANCE_STARS',
      }
    }
  } else {
    if (
      athlete.position !== 'defender' &&
      athlete.position !== 'midfielder' &&
      athlete.position !== 'forward'
    ) {
      return {
        isSuccess: false,
        code: 'INVALID_ATHLETE_POSITION',
      }
    }

    if (
      athlete.skillStars !== 1 &&
      athlete.skillStars !== 2 &&
      athlete.skillStars !== 3
    ) {
      return {
        isSuccess: false,
        code: 'INVALID_SKILL_STARS',
      }
    }
  }

  return {
    isSuccess: true,
    setup: {
      ...setup,
      athletes: [...setup.athletes, athlete],
    },
  }
}