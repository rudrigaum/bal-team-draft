import { describe, expect, it } from 'vitest'
import { addRegisteredAthlete } from './addRegisteredAthlete'
import type {
  DraftSetup,
  RegisteredAthlete,
  RegisteredFieldPlayer,
  RegisteredGoalkeeper,
} from './prepareDraftRoster'

function createSetup(
  athletes: readonly RegisteredAthlete[] = [],
): DraftSetup {
  return {
    teams: [
      { id: 'team-a', name: 'Team A' },
      { id: 'team-b', name: 'Team B' },
      { id: 'team-c', name: 'Team C' },
    ],
    linePlayersPerTeam: 15,
    goalkeepersPerTeam: 2,
    athletes,
  }
}

function createFieldPlayer(
  overrides: Partial<RegisteredFieldPlayer> = {},
): RegisteredFieldPlayer {
  return {
    id: 'field-1',
    name: 'Field Player 1',
    position: 'defender',
    skillStars: 3,
    isParticipating: true,
    ...overrides,
  }
}

function createGoalkeeper(
  overrides: Partial<RegisteredGoalkeeper> = {},
): RegisteredGoalkeeper {
  return {
    id: 'goalkeeper-1',
    name: 'Goalkeeper 1',
    position: 'goalkeeper',
    attendanceStars: 2,
    isParticipating: true,
    ...overrides,
  }
}

describe('addRegisteredAthlete', () => {
  it('adds a field player to an incomplete setup', () => {
    const setup = createSetup()
    const athlete = createFieldPlayer()

    const result = addRegisteredAthlete(setup, athlete)

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [athlete],
      },
    })
  })

  it('adds a goalkeeper with attendance classification', () => {
    const setup = createSetup()
    const athlete = createGoalkeeper()

    const result = addRegisteredAthlete(setup, athlete)

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [athlete],
      },
    })
  })

  it('allows registering a non-participating athlete', () => {
    const setup = createSetup()
    const athlete = createFieldPlayer({
      isParticipating: false,
    })

    const result = addRegisteredAthlete(setup, athlete)

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [athlete],
      },
    })
  })

  it('preserves previously registered athletes', () => {
    const existingAthlete = createFieldPlayer()
    const setup = createSetup([existingAthlete])

    const newAthlete = createFieldPlayer({
      id: 'field-2',
      name: 'Field Player 2',
      position: 'midfielder',
      skillStars: 2,
    })

    const result = addRegisteredAthlete(
      setup,
      newAthlete,
    )

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [
          existingAthlete,
          newAthlete,
        ],
      },
    })
  })

  it('does not mutate the original setup', () => {
    const setup = createSetup()
    const athlete = createFieldPlayer()

    addRegisteredAthlete(setup, athlete)

    expect(setup.athletes).toEqual([])
  })

  it('rejects duplicate athlete identifiers', () => {
    const existingAthlete = createFieldPlayer()
    const setup = createSetup([existingAthlete])

    const duplicateAthlete = createFieldPlayer({
      name: 'Another Player',
      position: 'forward',
    })

    const result = addRegisteredAthlete(
      setup,
      duplicateAthlete,
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'DUPLICATE_ATHLETE_ID',
    })
  })

  it('rejects duplicate identifiers even for inactive athletes', () => {
    const existingAthlete = createFieldPlayer({
      isParticipating: false,
    })

    const setup = createSetup([existingAthlete])

    const result = addRegisteredAthlete(
      setup,
      createFieldPlayer(),
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'DUPLICATE_ATHLETE_ID',
    })
  })

  it('rejects an empty athlete identifier', () => {
    const setup = createSetup()

    const result = addRegisteredAthlete(
      setup,
      createFieldPlayer({ id: '   ' }),
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_ATHLETE_ID',
    })
  })

  it('rejects an empty athlete name', () => {
    const setup = createSetup()

    const result = addRegisteredAthlete(
      setup,
      createFieldPlayer({ name: '   ' }),
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_ATHLETE_NAME',
    })
  })

  it('rejects an invalid field player skill classification', () => {
    const setup = createSetup()

    const invalidAthlete = {
      ...createFieldPlayer(),
      skillStars: 4,
    } as unknown as RegisteredAthlete

    const result = addRegisteredAthlete(
      setup,
      invalidAthlete,
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_SKILL_STARS',
    })
  })

  it('rejects an invalid goalkeeper attendance classification', () => {
    const setup = createSetup()

    const invalidAthlete = {
      ...createGoalkeeper(),
      attendanceStars: 3,
    } as unknown as RegisteredAthlete

    const result = addRegisteredAthlete(
      setup,
      invalidAthlete,
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_ATTENDANCE_STARS',
    })
  })

  it('rejects an unsupported athlete position', () => {
    const setup = createSetup()

    const invalidAthlete = {
      ...createFieldPlayer(),
      position: 'winger',
    } as unknown as RegisteredAthlete

    const result = addRegisteredAthlete(
      setup,
      invalidAthlete,
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_ATHLETE_POSITION',
    })
  })
})
