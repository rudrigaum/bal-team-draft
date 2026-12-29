
import { validateDraftRoster } from './validateDraftRoster'
import type {
  DraftRoster,
  DraftRosterIssueCode,
  FieldPlayer,
  Goalkeeper,
} from './validateDraftRoster'

export type RegisteredFieldPlayer = FieldPlayer & {
  readonly name: string
  readonly isParticipating: boolean
}

export type RegisteredGoalkeeper = Goalkeeper & {
  readonly name: string
  readonly isParticipating: boolean
}

export type RegisteredAthlete =
  | RegisteredFieldPlayer
  | RegisteredGoalkeeper

export type RegisteredTeam = {
  readonly id: string
  readonly name: string
}

export type DraftSetup = {
  readonly teams: readonly RegisteredTeam[]
  readonly linePlayersPerTeam: number
  readonly goalkeepersPerTeam: number
  readonly athletes: readonly RegisteredAthlete[]
}

export type DraftSetupIssueCode =
  | DraftRosterIssueCode
  | 'INVALID_TEAM_NAME'
  | 'INVALID_ATHLETE_NAME'

export type DraftSetupFieldIssue =
  | {
      readonly entity: 'team'
      readonly index: number
      readonly field: 'name'
      readonly code: 'INVALID_TEAM_NAME'
    }
  | {
      readonly entity: 'athlete'
      readonly index: number
      readonly field: 'name'
      readonly code: 'INVALID_ATHLETE_NAME'
    }
  | {
      readonly entity: 'athlete'
      readonly index: number
      readonly field: 'id'
      readonly code:
        | 'INVALID_ATHLETE_ID'
        | 'DUPLICATE_ATHLETE_ID'
    }

export type DraftSetupValidationResult = {
  readonly isValid: boolean
  readonly issues: readonly {
    readonly code: DraftSetupIssueCode
  }[]
  readonly fieldIssues: readonly DraftSetupFieldIssue[]
}

export type PrepareDraftRosterResult = {
  readonly roster: DraftRoster
  readonly validation: DraftSetupValidationResult
}

export function prepareDraftRoster(
  setup: DraftSetup,
): PrepareDraftRosterResult {
  const roster: DraftRoster = {
    teams: setup.teams.map((team) => ({
      id: team.id,
    })),

    linePlayersPerTeam: setup.linePlayersPerTeam,
    goalkeepersPerTeam: setup.goalkeepersPerTeam,

    athletes: setup.athletes
      .filter((athlete) => athlete.isParticipating)
      .map((athlete) => {
        if (athlete.position === 'goalkeeper') {
          return {
            id: athlete.id,
            position: athlete.position,
            attendanceStars: athlete.attendanceStars,
          }
        }

        return {
          id: athlete.id,
          position: athlete.position,
          skillStars: athlete.skillStars,
        }
      }),
  }

  const rosterValidation = validateDraftRoster(roster)

  const issueCodes = new Set<DraftSetupIssueCode>(
    rosterValidation.issues.map((issue) => issue.code),
  )

  const fieldIssues: DraftSetupFieldIssue[] = []

  setup.teams.forEach((team, index) => {
    if (team.name.trim().length === 0) {
      issueCodes.add('INVALID_TEAM_NAME')

      fieldIssues.push({
        entity: 'team',
        index,
        field: 'name',
        code: 'INVALID_TEAM_NAME',
      })
    }
  })

  const seenAthleteIds = new Set<string>()

  setup.athletes.forEach((athlete, index) => {
    if (athlete.name.trim().length === 0) {
      issueCodes.add('INVALID_ATHLETE_NAME')

      fieldIssues.push({
        entity: 'athlete',
        index,
        field: 'name',
        code: 'INVALID_ATHLETE_NAME',
      })
    }

    if (athlete.id.trim().length === 0) {
      issueCodes.add('INVALID_ATHLETE_ID')

      fieldIssues.push({
        entity: 'athlete',
        index,
        field: 'id',
        code: 'INVALID_ATHLETE_ID',
      })
    } else if (seenAthleteIds.has(athlete.id)) {
      issueCodes.add('DUPLICATE_ATHLETE_ID')

      fieldIssues.push({
        entity: 'athlete',
        index,
        field: 'id',
        code: 'DUPLICATE_ATHLETE_ID',
      })
    } else {
      seenAthleteIds.add(athlete.id)
    }
  })

  return {
    roster,
    validation: {
      isValid: issueCodes.size === 0,
      issues: Array.from(issueCodes, (code) => ({
        code,
      })),
      fieldIssues,
    },
  }
}
