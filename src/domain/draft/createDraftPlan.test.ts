import { describe, expect, it } from "vitest";
import { createDraftPlan } from "./createDraftPlan";
import type { DraftRoster } from "./validateDraftRoster";

const positions = ["defender", "midfielder", "forward"] as const;

function createValidRoster(): DraftRoster {
  const fieldPlayers = Array.from({ length: 45 }, (_, index) => ({
    id: `field-${index + 1}`,
    position: positions[index % positions.length],
    skillStars: ((Math.floor(index / 3) % 3) + 1) as 1 | 2 | 3,
  }));

  const goalkeepers = Array.from({ length: 6 }, (_, index) => ({
    id: `goalkeeper-${index + 1}`,
    position: "goalkeeper" as const,
    attendanceStars: (index < 3 ? 2 : 1) as 1 | 2,
  }));

  return {
    teams: [{ id: "team-blue" }, { id: "team-red" }, { id: "team-black" }],
    linePlayersPerTeam: 15,
    goalkeepersPerTeam: 2,
    athletes: [...fieldPlayers, ...goalkeepers],
  };
}

describe("createDraftPlan", () => {
  it("assigns every athlete once with equal team capacities", () => {
    const roster = createValidRoster();
    const plan = createDraftPlan({ roster, seed: 2026 });

    const expectedIds = roster.athletes.map((athlete) => athlete.id).sort();

    const assignedIds = plan.assignments
      .map((assignment) => assignment.athleteId)
      .sort();

    expect(assignedIds).toEqual(expectedIds);

    const athletesById = new Map(
      roster.athletes.map((athlete) => [athlete.id, athlete]),
    );

    for (const team of roster.teams) {
      const assignments = plan.assignments.filter(
        (assignment) => assignment.teamId === team.id,
      );

      expect(assignments).toHaveLength(17);

      const goalkeeperStars = assignments.flatMap((assignment) => {
        const athlete = athletesById.get(assignment.athleteId);

        return athlete?.position === "goalkeeper"
          ? [athlete.attendanceStars]
          : [];
      });

      expect(goalkeeperStars.sort()).toEqual([1, 2]);
    }
  });

  it("produces the same plan for the same seed", () => {
    const roster = createValidRoster();

    const firstPlan = createDraftPlan({
      roster,
      seed: 2026,
    });

    const secondPlan = createDraftPlan({
      roster,
      seed: 2026,
    });

    expect(secondPlan).toEqual(firstPlan);
  });
});

describe("createDraftPlan category distribution", () => {
  it("balances each position and star category across teams", () => {
    const roster = createValidRoster();
    const plan = createDraftPlan({ roster, seed: 2026 });

    const athletesById = new Map(
      roster.athletes.map((athlete) => [athlete.id, athlete]),
    );

    for (const position of positions) {
      for (const stars of [1, 2, 3] as const) {
        const counts = roster.teams.map(
          (team) =>
            plan.assignments.filter((assignment) => {
              const athlete = athletesById.get(assignment.athleteId);

              return (
                assignment.teamId === team.id &&
                athlete?.position === position &&
                athlete.skillStars === stars
              );
            }).length,
        );

        const difference = Math.max(...counts) - Math.min(...counts);

        expect(difference).toBeLessThanOrEqual(1);
      }
    }
  });

  it("keeps each field player category together during the draft", () => {
    const roster = createValidRoster();
    const plan = createDraftPlan({ roster, seed: 2026 });

    const athletesById = new Map(
      roster.athletes.map((athlete) => [athlete.id, athlete]),
    );

    const categorySequence: string[] = [];

    for (const assignment of plan.assignments) {
      const athlete = athletesById.get(assignment.athleteId);

      if (!athlete || athlete.position === "goalkeeper") {
        continue;
      }

      const category = `${athlete.position}:${athlete.skillStars}`;

      const previousCategory = categorySequence[categorySequence.length - 1];

      if (category !== previousCategory) {
        categorySequence.push(category);
      }
    }

    expect(categorySequence).toHaveLength(9);
    expect(new Set(categorySequence).size).toBe(9);
  });
});

describe("createDraftPlan edge cases", () => {
  it("balances irregular categories while preserving team capacity", () => {
    const originalRoster = createValidRoster();

    const categories = [
      { position: "defender", skillStars: 3, count: 1 },
      { position: "midfielder", skillStars: 3, count: 2 },
      { position: "forward", skillStars: 3, count: 4 },
      { position: "defender", skillStars: 2, count: 5 },
      { position: "midfielder", skillStars: 2, count: 6 },
      { position: "forward", skillStars: 2, count: 7 },
      { position: "defender", skillStars: 1, count: 8 },
      { position: "midfielder", skillStars: 1, count: 12 },
      { position: "forward", skillStars: 1, count: 0 },
    ] as const;

    const fieldPlayers = categories.flatMap(({ position, skillStars, count }) =>
      Array.from({ length: count }, (_, index) => ({
        id: `${position}-${skillStars}-${index + 1}`,
        position,
        skillStars,
      })),
    );

    const goalkeepers = originalRoster.athletes.filter(
      (athlete) => athlete.position === "goalkeeper",
    );

    const roster: DraftRoster = {
      ...originalRoster,
      athletes: [...fieldPlayers, ...goalkeepers],
    };

    const plan = createDraftPlan({ roster, seed: 2026 });

    const assignedIds = plan.assignments
      .map((assignment) => assignment.athleteId)
      .sort();

    const expectedIds = roster.athletes.map((athlete) => athlete.id).sort();

    expect(assignedIds).toEqual(expectedIds);

    for (const team of roster.teams) {
      const assignments = plan.assignments.filter(
        (assignment) => assignment.teamId === team.id,
      );

      expect(assignments).toHaveLength(17);
    }

    for (const category of categories) {
      const categoryIds = new Set(
        fieldPlayers
          .filter(
            (player) =>
              player.position === category.position &&
              player.skillStars === category.skillStars,
          )
          .map((player) => player.id),
      );

      const counts = roster.teams.map(
        (team) =>
          plan.assignments.filter(
            (assignment) =>
              assignment.teamId === team.id &&
              categoryIds.has(assignment.athleteId),
          ).length,
      );

      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);

      expect(counts.reduce((total, count) => total + count, 0)).toBe(
        category.count,
      );
    }
  });

  it("assigns complete category rounds to distinct teams", () => {
    const originalRoster = createValidRoster();

    const roster: DraftRoster = {
      ...originalRoster,
      athletes: originalRoster.athletes.map((athlete) =>
        athlete.id === "field-2"
          ? {
              id: athlete.id,
              position: "defender" as const,
              skillStars: 3 as const,
            }
          : athlete,
      ),
    };

    const plan = createDraftPlan({ roster, seed: 2026 });

    const categoryIds = new Set(
      roster.athletes
        .filter(
          (athlete) =>
            athlete.position === "defender" && athlete.skillStars === 3,
        )
        .map((athlete) => athlete.id),
    );

    const categoryAssignments = plan.assignments.filter((assignment) =>
      categoryIds.has(assignment.athleteId),
    );

    expect(categoryAssignments).toHaveLength(6);

    for (let index = 0; index < 6; index += 3) {
      const round = categoryAssignments.slice(index, index + 3);

      const distinctTeams = new Set(
        round.map((assignment) => assignment.teamId),
      );

      expect(distinctTeams.size).toBe(3);
    }
  });

  it("rejects an invalid roster before creating assignments", () => {
    const roster = createValidRoster();

    const invalidRoster: DraftRoster = {
      ...roster,
      athletes: roster.athletes.slice(0, -1),
    };

    expect(() =>
      createDraftPlan({
        roster: invalidRoster,
        seed: 2026,
      }),
    ).toThrow(/GOALKEEPER_COUNT_MISMATCH/);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, 1.5])(
    "rejects an invalid seed: %s",
    (seed) => {
      const roster = createValidRoster();

      expect(() => createDraftPlan({ roster, seed })).toThrow(RangeError);
    },
  );
});

describe("createDraftPlan robustness", () => {
  it("preserves draft invariants across distributions and seeds", () => {
    const distributions = [
      [5, 5, 5, 5, 5, 5, 5, 5, 5],
      [1, 2, 4, 5, 6, 7, 8, 12, 0],
      [45, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 45],
      [0, 1, 2, 3, 4, 5, 6, 7, 17],
    ];

    const seeds = [0, 1, 42, 2026, 9999];

    const categories = ([3, 2, 1] as const).flatMap((skillStars) =>
      positions.map((position) => ({
        position,
        skillStars,
      })),
    );

    for (const distribution of distributions) {
      const originalRoster = createValidRoster();

      const fieldPlayers = categories.flatMap((category, categoryIndex) =>
        Array.from(
          { length: distribution[categoryIndex] },
          (_, playerIndex) => ({
            id: `field-${categoryIndex}-${playerIndex}`,
            ...category,
          }),
        ),
      );

      const goalkeepers = originalRoster.athletes.filter(
        (athlete) => athlete.position === "goalkeeper",
      );

      const roster: DraftRoster = {
        ...originalRoster,
        athletes: [...fieldPlayers, ...goalkeepers],
      };

      const athletesById = new Map(
        roster.athletes.map((athlete) => [athlete.id, athlete]),
      );

      for (const seed of seeds) {
        const plan = createDraftPlan({ roster, seed });

        const assignedIds = plan.assignments
          .map((assignment) => assignment.athleteId)
          .sort();

        const expectedIds = roster.athletes.map((athlete) => athlete.id).sort();

        expect(assignedIds).toEqual(expectedIds);

        for (const team of roster.teams) {
          const teamAssignments = plan.assignments.filter(
            (assignment) => assignment.teamId === team.id,
          );

          expect(teamAssignments).toHaveLength(17);

          const goalkeeperStars = teamAssignments.flatMap((assignment) => {
            const athlete = athletesById.get(assignment.athleteId);

            return athlete?.position === "goalkeeper"
              ? [athlete.attendanceStars]
              : [];
          });

          expect(goalkeeperStars.sort()).toEqual([1, 2]);
        }

        for (const category of categories) {
          const counts = roster.teams.map(
            (team) =>
              plan.assignments.filter((assignment) => {
                const athlete = athletesById.get(assignment.athleteId);

                return (
                  assignment.teamId === team.id &&
                  athlete?.position === category.position &&
                  athlete.skillStars === category.skillStars
                );
              }).length,
          );

          const difference = Math.max(...counts) - Math.min(...counts);

          expect(difference).toBeLessThanOrEqual(1);
        }

        const visitedCategories = new Set<string>();
        let previousCategory: string | undefined;

        for (const assignment of plan.assignments) {
          const athlete = athletesById.get(assignment.athleteId);

          if (!athlete || athlete.position === "goalkeeper") {
            continue;
          }

          const category = `${athlete.position}:${athlete.skillStars}`;

          if (category !== previousCategory) {
            expect(visitedCategories.has(category)).toBe(false);

            visitedCategories.add(category);
            previousCategory = category;
          }
        }
      }
    }
  });

  it("can produce different assignments with different seeds", () => {
    const roster = createValidRoster();
    const seeds = [1, 2, 3, 4, 5];

    const plans = seeds.map((seed) =>
      JSON.stringify(createDraftPlan({ roster, seed }).assignments),
    );

    expect(new Set(plans).size).toBeGreaterThan(1);
  });
});

describe("createDraftPlan position balance", () => {
  it("balances total positions when an equal distribution is possible", () => {
    const roster = createValidRoster();
    const plan = createDraftPlan({ roster, seed: 2026 });

    const athletesById = new Map(
      roster.athletes.map((athlete) => [athlete.id, athlete]),
    );

    for (const position of positions) {
      const counts = roster.teams.map(
        (team) =>
          plan.assignments.filter((assignment) => {
            const athlete = athletesById.get(assignment.athleteId);

            return (
              assignment.teamId === team.id && athlete?.position === position
            );
          }).length,
      );

      expect(counts).toEqual([5, 5, 5]);
    }
  });
});

describe("createDraftPlan skill balance", () => {
  it.each([0, 1, 42, 2026, 9999])(
    "balances total skill points for seed %i",
    (seed) => {
      const roster = createValidRoster();
      const plan = createDraftPlan({ roster, seed });

      const athletesById = new Map(
        roster.athletes.map((athlete) => [athlete.id, athlete]),
      );

      const skillPointsByTeam = roster.teams.map((team) =>
        plan.assignments.reduce((total, assignment) => {
          if (assignment.teamId !== team.id) {
            return total;
          }

          const athlete = athletesById.get(assignment.athleteId);

          if (!athlete || athlete.position === "goalkeeper") {
            return total;
          }

          return total + athlete.skillStars;
        }, 0),
      );

      expect(skillPointsByTeam).toEqual([30, 30, 30]);
    },
  );
});
