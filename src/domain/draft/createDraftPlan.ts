import { validateDraftRoster } from "./validateDraftRoster";
import type {
  Athlete,
  DraftRoster,
  FieldPlayer,
  FieldPosition,
  SkillStars,
} from "./validateDraftRoster";

export type DraftAssignment = {
  readonly athleteId: string;
  readonly teamId: string;
};

export type DraftPlan = {
  readonly assignments: readonly DraftAssignment[];
};

export type CreateDraftPlanInput = {
  readonly roster: DraftRoster;
  readonly seed: number;
};

const fieldPositions: readonly FieldPosition[] = [
  "defender",
  "midfielder",
  "forward",
];

const skillLevels: readonly SkillStars[] = [3, 2, 1];

type FieldCategory = {
  readonly position: FieldPosition;
  readonly skillStars: SkillStars;
  readonly players: readonly FieldPlayer[];
  readonly baseQuota: number;
  readonly extraSlots: number;
};

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;

    let value = state;

    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const shuffled = [...values];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];

    shuffled[index] = shuffled[randomIndex];
    shuffled[randomIndex] = current;
  }

  return shuffled;
}

function planCategoryExtras(
  categories: readonly FieldCategory[],
  teamCount: number,
  linePlayersPerTeam: number,
  random: () => number,
): number[][] {
  const basePlayersPerTeam = categories.reduce(
    (total, category) => total + category.baseQuota,
    0,
  );

  const extrasNeededPerTeam = linePlayersPerTeam - basePlayersPerTeam;

  const extrasByTeam = Array<number>(teamCount).fill(0);
  const skillPointsByTeam = Array<number>(teamCount).fill(0);

  const positionExtras: Record<FieldPosition, number[]> = {
    defender: Array<number>(teamCount).fill(0),
    midfielder: Array<number>(teamCount).fill(0),
    forward: Array<number>(teamCount).fill(0),
  };

  const candidatePlan = categories.map(() => Array<number>(teamCount).fill(0));

  const remainingExtras = Array<number>(categories.length + 1).fill(0);

  for (let index = categories.length - 1; index >= 0; index--) {
    remainingExtras[index] =
      remainingExtras[index + 1] + categories[index].extraSlots;
  }

  let bestPositionSpread = Number.POSITIVE_INFINITY;
  let bestSkillSpread = Number.POSITIVE_INFINITY;
  let equallyBalancedPlans = 0;
  let bestPlan: number[][] | undefined;

  function evaluate(): void {
    if (extrasByTeam.some((count) => count !== extrasNeededPerTeam)) {
      return;
    }

    const positionSpread = fieldPositions.reduce((total, position) => {
      const counts = positionExtras[position];

      return total + Math.max(...counts) - Math.min(...counts);
    }, 0);

    const skillSpread =
      Math.max(...skillPointsByTeam) - Math.min(...skillPointsByTeam);

    const isBetter =
      positionSpread < bestPositionSpread ||
      (positionSpread === bestPositionSpread && skillSpread < bestSkillSpread);

    if (isBetter) {
      bestPositionSpread = positionSpread;
      bestSkillSpread = skillSpread;
      bestPlan = candidatePlan.map((row) => [...row]);
      equallyBalancedPlans = 1;
    } else if (
      positionSpread === bestPositionSpread &&
      skillSpread === bestSkillSpread
    ) {
      equallyBalancedPlans += 1;

      if (random() < 1 / equallyBalancedPlans) {
        bestPlan = candidatePlan.map((row) => [...row]);
      }
    }
  }

  function search(categoryIndex: number): void {
    if (categoryIndex === categories.length) {
      evaluate();
      return;
    }

    const category = categories[categoryIndex];

    function chooseTeams(nextTeamIndex: number, slotsLeft: number): void {
      if (slotsLeft === 0) {
        const canComplete = extrasByTeam.every(
          (count) =>
            count <= extrasNeededPerTeam &&
            count + remainingExtras[categoryIndex + 1] >= extrasNeededPerTeam,
        );

        if (canComplete) {
          search(categoryIndex + 1);
        }

        return;
      }

      for (
        let teamIndex = nextTeamIndex;
        teamIndex <= teamCount - slotsLeft;
        teamIndex++
      ) {
        extrasByTeam[teamIndex] += 1;
        positionExtras[category.position][teamIndex] += 1;
        skillPointsByTeam[teamIndex] += category.skillStars;
        candidatePlan[categoryIndex][teamIndex] = 1;

        chooseTeams(teamIndex + 1, slotsLeft - 1);

        candidatePlan[categoryIndex][teamIndex] = 0;
        skillPointsByTeam[teamIndex] -= category.skillStars;
        positionExtras[category.position][teamIndex] -= 1;
        extrasByTeam[teamIndex] -= 1;
      }
    }

    chooseTeams(0, category.extraSlots);
  }

  search(0);

  if (!bestPlan) {
    throw new Error("Unable to create balanced draft quotas");
  }

  return bestPlan;
}

export function createDraftPlan({
  roster,
  seed,
}: CreateDraftPlanInput): DraftPlan {
  const validation = validateDraftRoster(roster);

  if (!validation.isValid) {
    const codes = validation.issues.map((issue) => issue.code).join(", ");

    throw new Error(`Invalid draft roster: ${codes}`);
  }

  if (!Number.isSafeInteger(seed)) {
    throw new RangeError("Seed must be a safe integer");
  }

  const random = createSeededRandom(seed);
  const teamIds = roster.teams.map((team) => team.id);
  const teamIndices = teamIds.map((_, index) => index);
  const assignments: DraftAssignment[] = [];

  const twoStarGoalkeepers = roster.athletes.filter(
    (athlete) =>
      athlete.position === "goalkeeper" && athlete.attendanceStars === 2,
  );

  const oneStarGoalkeepers = roster.athletes.filter(
    (athlete) =>
      athlete.position === "goalkeeper" && athlete.attendanceStars === 1,
  );

  const fieldPlayers = roster.athletes.filter(
    (athlete): athlete is FieldPlayer => athlete.position !== "goalkeeper",
  );

  function assignGoalkeepers(athletes: readonly Athlete[]): void {
    const shuffledAthletes = shuffle(athletes, random);
    const shuffledTeams = shuffle(teamIds, random);

    shuffledAthletes.forEach((athlete, index) => {
      assignments.push({
        athleteId: athlete.id,
        teamId: shuffledTeams[index % shuffledTeams.length],
      });
    });
  }

  assignGoalkeepers(twoStarGoalkeepers);
  assignGoalkeepers(oneStarGoalkeepers);

  const categories: FieldCategory[] = skillLevels.flatMap((skillStars) =>
    fieldPositions.map((position) => {
      const players = fieldPlayers.filter(
        (player) =>
          player.position === position && player.skillStars === skillStars,
      );

      return {
        position,
        skillStars,
        players,
        baseQuota: Math.floor(players.length / teamIds.length),
        extraSlots: players.length % teamIds.length,
      };
    }),
  );

  const extraPlan = planCategoryExtras(
    categories,
    teamIds.length,
    roster.linePlayersPerTeam,
    random,
  );

  categories.forEach((category, categoryIndex) => {
    const remainingQuota = extraPlan[categoryIndex].map(
      (extra) => category.baseQuota + extra,
    );

    const shuffledPlayers = shuffle(category.players, random);
    const shuffledTeamOrder = shuffle(teamIndices, random);

    let athleteIndex = 0;

    while (athleteIndex < shuffledPlayers.length) {
      for (const teamIndex of shuffledTeamOrder) {
        if (remainingQuota[teamIndex] === 0) {
          continue;
        }

        assignments.push({
          athleteId: shuffledPlayers[athleteIndex].id,
          teamId: teamIds[teamIndex],
        });

        remainingQuota[teamIndex] -= 1;
        athleteIndex += 1;
      }
    }
  });

  return { assignments };
}
