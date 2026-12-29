import { describe, expect, it } from 'vitest'
import type {
  DraftSetup,
  RegisteredFieldPlayer,
} from './prepareDraftRoster'
import { updateRegisteredAthlete } from './updateRegisteredAthlete'

function createPlayer(
  overrides: Partial<RegisteredFieldPlayer> = {},
): RegisteredFieldPlayer {
  return {
    id: 'player-1',
    name: 'Player One',
    position: 'defender',
    skillStars: 2,
    isParticipating: true,
    ...overrides,
  }
}

function createSetup(): DraftSetup {
  return {
    teams: [
      { id: 'team-a', name: 'Team A' },
      { id: 'team-b', name: 'Team B' },
      { id: 'team-c', name: 'Team C' },
    ],
    linePlayersPerTeam: 15,
    goalkeepersPerTeam: 2,
    athletes: [
      createPlayer(),
      createPlayer({
        id: 'player-2',
        name: 'Player Two',
      }),
    ],
  }
}

describe('updateRegisteredAthlete', () => {
  it('updates an existing athlete', () => {
    const setup = createSetup()

    const updatedAthlete = createPlayer({
      name: 'Updated Player',
      position: 'midfielder',
      skillStars: 3,
      isParticipating: false,
    })

    const result = updateRegisteredAthlete(
      setup,
      'player-1',
      updatedAthlete,
    )

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [
          updatedAthlete,
          setup.athletes[1],
        ],
      },
    })
  })

  it('preserves the order of registered athletes', () => {
    const setup = createSetup()

    const updatedAthlete = createPlayer({
      id: 'player-2',
      name: 'Updated Player Two',
      position: 'forward',
    })

    const result = updateRegisteredAthlete(
      setup,
      'player-2',
      updatedAthlete,
    )

    expect(result.isSuccess).toBe(true)

    if (!result.isSuccess) {
      throw new Error('Expected a successful update')
    }

    expect(result.setup.athletes).toEqual([
      setup.athletes[0],
      updatedAthlete,
    ])
  })

  it('does not mutate the original setup', () => {
    const setup = createSetup()

    const updatedAthlete = createPlayer({
      name: 'Updated Player',
    })

    const originalSetup = createSetup()

    updateRegisteredAthlete(
      setup,
      'player-1',
      updatedAthlete,
    )

    expect(setup).toEqual(originalSetup)
  })

  it('rejects an athlete that does not exist', () => {
    const setup = createSetup()

    const result = updateRegisteredAthlete(
      setup,
      'missing-player',
      createPlayer({ id: 'missing-player' }),
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'ATHLETE_NOT_FOUND',
    })
  })

  it('rejects changes to the athlete identifier', () => {
    const setup = createSetup()

    const result = updateRegisteredAthlete(
      setup,
      'player-1',
      createPlayer({ id: 'player-2' }),
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'ATHLETE_ID_CHANGE_NOT_ALLOWED',
    })
  })

  it('rejects an empty athlete name', () => {
    const setup = createSetup()

    const result = updateRegisteredAthlete(
      setup,
      'player-1',
      createPlayer({ name: '   ' }),
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_ATHLETE_NAME',
    })
  })

  it('rejects an invalid skill classification', () => {
    const setup = createSetup()

    const invalidAthlete = {
      ...createPlayer(),
      skillStars: 4,
    } as unknown as RegisteredFieldPlayer

    const result = updateRegisteredAthlete(
      setup,
      'player-1',
      invalidAthlete,
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'INVALID_SKILL_STARS',
    })
  })

  it('updates a goalkeeper attendance classification', () => {
    const setup: DraftSetup = {
      ...createSetup(),
      athletes: [
        {
          id: 'goalkeeper-1',
          name: 'Goalkeeper One',
          position: 'goalkeeper',
          attendanceStars: 1,
          isParticipating: true,
        },
      ],
    }

    const updatedAthlete = {
      id: 'goalkeeper-1',
      name: 'Goalkeeper One',
      position: 'goalkeeper',
      attendanceStars: 2,
      isParticipating: true,
    } as const

    const result = updateRegisteredAthlete(
      setup,
      'goalkeeper-1',
      updatedAthlete,
    )

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [updatedAthlete],
      },
    })
  })
})