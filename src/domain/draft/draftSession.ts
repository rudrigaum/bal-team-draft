import type {
  DraftAssignment,
  DraftPlan,
} from './createDraftPlan'

export type DraftSession = {
  readonly plan: DraftPlan
  readonly revealedCount: number
}

export function createDraftSession(
  plan: DraftPlan,
): DraftSession {
  return restoreDraftSession(plan, 0)
}

export function restoreDraftSession(
  plan: DraftPlan,
  revealedCount: number,
): DraftSession {
  if (
    !Number.isSafeInteger(revealedCount) ||
    revealedCount < 0 ||
    revealedCount > plan.assignments.length
  ) {
    throw new RangeError(
      'Revealed count must be an integer within the draft plan bounds',
    )
  }

  return {
    plan,
    revealedCount,
  }
}

export function revealNextAssignment(
  session: DraftSession,
): DraftSession {
  if (isDraftComplete(session)) {
    return session
  }

  return {
    ...session,
    revealedCount: session.revealedCount + 1,
  }
}

export function getRevealedAssignments(
  session: DraftSession,
): readonly DraftAssignment[] {
  return session.plan.assignments.slice(
    0,
    session.revealedCount,
  )
}

export function getPendingAssignments(
  session: DraftSession,
): readonly DraftAssignment[] {
  return session.plan.assignments.slice(
    session.revealedCount,
  )
}

export function isDraftComplete(
  session: DraftSession,
): boolean {
  return session.revealedCount >= session.plan.assignments.length
}
