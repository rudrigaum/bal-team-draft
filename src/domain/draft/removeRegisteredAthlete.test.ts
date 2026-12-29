import { describe, expect, it } from 'vitest'
import type { DraftSetup } from './prepareDraftRoster'
import { removeRegisteredAthlete } from './removeRegisteredAthlete'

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
      {
        id: 'player-1',
        name: 'Player One',
        position: 'defender',
        skillStars: 3,
        isParticipating: true,
      },
      {
        id: 'player-2',
        name: 'Player Two',
        position: 'midfielder',
        skillStars: 2,
        isParticipating: false,
      },
      {
        id: 'goalkeeper-1',
        name: 'Goalkeeper One',
        position: 'goalkeeper',
        attendanceStars: 2,
        isParticipating: true,
      },
    ],
  }
}

describe('removeRegisteredAthlete', () => {
  it('removes an existing athlete', () => {
    const setup = createSetup()

    const result = removeRegisteredAthlete(setup, 'player-1')

    expect(result).toEqual({
      isSuccess: true,
      setup: {
        ...setup,
        athletes: [
          setup.athletes[1],
          setup.athletes[2],
        ],
      },
    })
  })

  it('preserves the order of remaining athletes', () => {
    const setup = createSetup()

    const result = removeRegisteredAthlete(setup, 'player-2')

    expect(result.isSuccess).toBe(true)

    if (!result.isSuccess) {
      throw new Error('Expected a successful removal')
    }

    expect(result.setup.athletes).toEqual([
      setup.athletes[0],
      setup.athletes[2],
    ])
  })

  it('removes an inactive athlete', () => {
    const setup = createSetup()

    const result = removeRegisteredAthlete(setup, 'player-2')

    expect(result.isSuccess).toBe(true)

    if (!result.isSuccess) {
      throw new Error('Expected a successful removal')
    }

    expect(result.setup.athletes).toHaveLength(2)
    expect(
      result.setup.athletes.some(
        (athlete) => athlete.id === 'player-2',
      ),
    ).toBe(false)
  })

  it('removes a goalkeeper', () => {
    const setup = createSetup()

    const result = removeRegisteredAthlete(
      setup,
      'goalkeeper-1',
    )

    expect(result.isSuccess).toBe(true)

    if (!result.isSuccess) {
      throw new Error('Expected a successful removal')
    }

    expect(result.setup.athletes).toEqual([
      setup.athletes[0],
      setup.athletes[1],
    ])
  })

  it('rejects an unknown athlete identifier', () => {
    const setup = createSetup()

    const result = removeRegisteredAthlete(
      setup,
      'missing-player',
    )

    expect(result).toEqual({
      isSuccess: false,
      code: 'ATHLETE_NOT_FOUND',
    })
  })

  it('rejects removal from an empty roster', () => {
    const setup: DraftSetup = {
      ...createSetup(),
      athletes: [],
    }

    const result = removeRegisteredAthlete(setup, 'player-1')

    expect(result).toEqual({
      isSuccess: false,
      code: 'ATHLETE_NOT_FOUND',
    })
  })

  it('does not mutate the original setup', () => {
    const setup = createSetup()
    const originalSetup = createSetup()

    removeRegisteredAthlete(setup, 'player-1')

    expect(setup).toEqual(originalSetup)
  })
})