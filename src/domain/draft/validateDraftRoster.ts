export type FieldPosition = 'defender' | 'midfielder' | 'forward'

export type SkillStars = 1 | 2 | 3

export type AttendanceStars = 1 | 2

export type FieldPlayer = {
  readonly id: string
  readonly position: FieldPosition
  readonly skillStars: SkillStars
}

export type Goalkeeper = {
  readonly id: string
  readonly position: 'goalkeeper'
  readonly attendanceStars: AttendanceStars
}

export type Athlete = FieldPlayer | Goalkeeper

export type DraftRoster = {
  readonly teams: readonly { readonly id: string }[]
  readonly linePlayersPerTeam: number
  readonly goalkeepersPerTeam: number
  readonly athletes: readonly Athlete[]
}

export type DraftRosterIssueCode =
  | 'INVALID_TEAM_CONFIGURATION'
  | 'INVALID_LINE_PLAYER_CAPACITY'
  | 'INVALID_GOALKEEPER_CAPACITY'
  | 'INVALID_TEAM_ID'
  | 'DUPLICATE_TEAM_ID'
  | 'INVALID_ATHLETE_ID'
  | 'DUPLICATE_ATHLETE_ID'
  | 'INVALID_ATHLETE_POSITION'
  | 'LINE_PLAYER_COUNT_MISMATCH'
  | 'GOALKEEPER_COUNT_MISMATCH'
  | 'GOALKEEPER_STAR_DISTRIBUTION_MISMATCH'
  | 'INVALID_SKILL_STARS'
  | 'INVALID_ATTENDANCE_STARS'

export type DraftRosterIssue = {
  readonly code: DraftRosterIssueCode
}

export type DraftRosterValidationResult = {
  readonly isValid: boolean
  readonly issues: readonly DraftRosterIssue[]
}

const validFieldPositions: ReadonlySet<string> = new Set([
  'defender',
  'midfielder',
  'forward',
])

export function validateDraftRoster(
  roster: DraftRoster,
): DraftRosterValidationResult {
  const issues: DraftRosterIssue[] = []
  const teamCount = roster.teams.length

  if (teamCount === 0) {
    issues.push({ code: 'INVALID_TEAM_CONFIGURATION' })
  }

  const teamIds = roster.teams.map((team) => team.id)

  if (teamIds.some((id) => id.trim().length === 0)) {
    issues.push({ code: 'INVALID_TEAM_ID' })
  }

  if (new Set(teamIds).size !== teamIds.length) {
    issues.push({ code: 'DUPLICATE_TEAM_ID' })
  }

  if (
    !Number.isInteger(roster.linePlayersPerTeam) ||
    roster.linePlayersPerTeam <= 0
  ) {
    issues.push({ code: 'INVALID_LINE_PLAYER_CAPACITY' })
  }

  if (roster.goalkeepersPerTeam !== 2) {
    issues.push({ code: 'INVALID_GOALKEEPER_CAPACITY' })
  }

  const athleteIds = roster.athletes.map((athlete) => athlete.id)

  if (athleteIds.some((id) => id.trim().length === 0)) {
    issues.push({ code: 'INVALID_ATHLETE_ID' })
  }

  if (new Set(athleteIds).size !== athleteIds.length) {
    issues.push({ code: 'DUPLICATE_ATHLETE_ID' })
  }

  const goalkeepers = roster.athletes.filter(
    (athlete) => athlete.position === 'goalkeeper',
  )

  const linePlayers = roster.athletes.filter(
    (athlete) => athlete.position !== 'goalkeeper',
  )

  if (
    linePlayers.some(
      (player) => !validFieldPositions.has(player.position),
    )
  ) {
    issues.push({ code: 'INVALID_ATHLETE_POSITION' })
  }

  const expectedLinePlayers = teamCount * roster.linePlayersPerTeam
  const expectedGoalkeepers = teamCount * roster.goalkeepersPerTeam

  if (linePlayers.length !== expectedLinePlayers) {
    issues.push({ code: 'LINE_PLAYER_COUNT_MISMATCH' })
  }

  if (goalkeepers.length !== expectedGoalkeepers) {
    issues.push({ code: 'GOALKEEPER_COUNT_MISMATCH' })
  }

  const oneStarGoalkeepers = goalkeepers.filter(
    (goalkeeper) => goalkeeper.attendanceStars === 1,
  ).length

  const twoStarGoalkeepers = goalkeepers.filter(
    (goalkeeper) => goalkeeper.attendanceStars === 2,
  ).length

  if (
    oneStarGoalkeepers !== teamCount ||
    twoStarGoalkeepers !== teamCount
  ) {
    issues.push({
      code: 'GOALKEEPER_STAR_DISTRIBUTION_MISMATCH',
    })
  }

  if (
    linePlayers.some(
      (player) =>
        !Number.isInteger(player.skillStars) ||
        player.skillStars < 1 ||
        player.skillStars > 3,
    )
  ) {
    issues.push({ code: 'INVALID_SKILL_STARS' })
  }

  if (
    goalkeepers.some(
      (goalkeeper) =>
        goalkeeper.attendanceStars !== 1 &&
        goalkeeper.attendanceStars !== 2,
    )
  ) {
    issues.push({ code: 'INVALID_ATTENDANCE_STARS' })
  }

  return {
    isValid: issues.length === 0,
    issues,
  }
}
