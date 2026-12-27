import { describe, expect, it } from 'vitest'
import type { DraftPlan } from './createDraftPlan'
import {
  createDraftSession,
  getPendingAssignments,
  getRevealedAssignments,
  isDraftComplete,
  restoreDraftSession,
  revealNextAssignment,
} from './draftSession'

function createTestPlan(): DraftPlan {
  return {
    assignments: [
      {
        athleteId: 'goalkeeper-1',
        teamId: 'team-a',
      },
      {
        athleteId: 'goalkeeper-2',
        teamId: 'team-b',
      },
      {
        athleteId: 'defender-1',
        teamId: 'team-c',
      },
    ],
  }
}

describe('draftSession', () => {
  it('starts without revealing any assignments', () => {
    const plan = createTestPlan()

    const session = createDraftSession(plan)

    expect(session.revealedCount).toBe(0)
    expect(getRevealedAssignments(session)).toEqual([])
  })

  it('reveals one assignment at a time in the planned order', () => {
    const plan = createTestPlan()

    let session = createDraftSession(plan)

    for (let index = 0; index < plan.assignments.length; index++) {
      session = revealNextAssignment(session)

      expect(session.revealedCount).toBe(index + 1)

      expect(getRevealedAssignments(session)).toEqual(
        plan.assignments.slice(0, index + 1),
      )
    }
  })

  it('does not mutate the previous session', () => {
    const plan = createTestPlan()
    const initialSession = createDraftSession(plan)

    const nextSession = revealNextAssignment(initialSession)

    expect(initialSession.revealedCount).toBe(0)
    expect(getRevealedAssignments(initialSession)).toEqual([])

    expect(nextSession.revealedCount).toBe(1)
    expect(getRevealedAssignments(nextSession)).toEqual([
      plan.assignments[0],
    ])
  })

  it('does not advance after all assignments are revealed', () => {
    const plan = createTestPlan()

    let session = createDraftSession(plan)

    for (let index = 0; index < plan.assignments.length; index++) {
      session = revealNextAssignment(session)
    }

    const completedSession = session
    const nextSession = revealNextAssignment(completedSession)

    expect(nextSession).toEqual(completedSession)

    expect(getRevealedAssignments(nextSession)).toEqual(
      plan.assignments,
    )

    expect(nextSession.revealedCount).toBe(
      plan.assignments.length,
    )
  })
})

describe('draftSession progress', () => {
  it('returns only assignments that are still pending', () => {
    const plan = createTestPlan()
    const initialSession = createDraftSession(plan)

    expect(getPendingAssignments(initialSession)).toEqual(
      plan.assignments,
    )

    const nextSession = revealNextAssignment(initialSession)

    expect(getPendingAssignments(nextSession)).toEqual(
      plan.assignments.slice(1),
    )

    expect(getPendingAssignments(initialSession)).toEqual(
      plan.assignments,
    )
  })

  it('marks the session as completed after the last reveal', () => {
    const plan = createTestPlan()
    let session = createDraftSession(plan)

    expect(isDraftComplete(session)).toBe(false)

    for (let index = 0; index < plan.assignments.length; index++) {
      session = revealNextAssignment(session)
    }

    expect(isDraftComplete(session)).toBe(true)
    expect(getPendingAssignments(session)).toEqual([])
  })

  it('considers an empty draft plan completed', () => {
    const emptyPlan: DraftPlan = {
      assignments: [],
    }

    const session = createDraftSession(emptyPlan)

    expect(isDraftComplete(session)).toBe(true)
    expect(getRevealedAssignments(session)).toEqual([])
    expect(getPendingAssignments(session)).toEqual([])

    expect(revealNextAssignment(session)).toEqual(session)
  })
})

describe('draftSession restoration', () => {
  it.each([0, 1, 3])(
    'restores a valid session with %i revealed assignments',
    (revealedCount) => {
      const plan = createTestPlan()

      const session = restoreDraftSession(
        plan,
        revealedCount,
      )

      expect(session.plan).toBe(plan)
      expect(session.revealedCount).toBe(revealedCount)

      expect(getRevealedAssignments(session)).toEqual(
        plan.assignments.slice(0, revealedCount),
      )

      expect(getPendingAssignments(session)).toEqual(
        plan.assignments.slice(revealedCount),
      )

      expect(isDraftComplete(session)).toBe(
        revealedCount === plan.assignments.length,
      )
    },
  )

  it.each([
    -1,
    4,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ])(
    'rejects an invalid restored progress value: %s',
    (revealedCount) => {
      const plan = createTestPlan()

      expect(() =>
        restoreDraftSession(plan, revealedCount),
      ).toThrow(RangeError)
    },
  )
})

