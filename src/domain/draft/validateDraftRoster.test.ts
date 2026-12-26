import { describe, expect, it } from "vitest";
import { validateDraftRoster } from "./validateDraftRoster";

const positions = ["defender", "midfielder", "forward"] as const;

function createValidRoster(
  goalkeeperStars: readonly (1 | 2)[] = [2, 2, 2, 1, 1, 1],
) {
  const linePlayers = Array.from({ length: 45 }, (_, index) => ({
    id: `line-${index + 1}`,
    position: positions[index % positions.length],
    skillStars: ((Math.floor(index / 3) % 3) + 1) as 1 | 2 | 3,
  }));

  const goalkeepers = goalkeeperStars.map((attendanceStars, index) => ({
    id: `goalkeeper-${index + 1}`,
    position: "goalkeeper" as const,
    attendanceStars,
  }));

  return {
    teams: [{ id: "team-1" }, { id: "team-2" }, { id: "team-3" }],
    linePlayersPerTeam: 15,
    goalkeepersPerTeam: 2,
    athletes: [...linePlayers, ...goalkeepers],
  };
}

describe("validateDraftRoster", () => {
  it("accepts a valid roster", () => {
    const result = validateDraftRoster(createValidRoster());

    expect(result).toEqual({
      isValid: true,
      issues: [],
    });
  });

  it("rejects an insufficient number of line players", () => {
    const roster = createValidRoster();

    roster.athletes = roster.athletes.filter(
      (athlete) => athlete.id !== "line-45",
    );

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "LINE_PLAYER_COUNT_MISMATCH",
      }),
    );
  });

  it("rejects an invalid goalkeeper star distribution", () => {
    const roster = createValidRoster([2, 2, 2, 2, 1, 1]);

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "GOALKEEPER_STAR_DISTRIBUTION_MISMATCH",
      }),
    );
  });

  it("rejects duplicated athlete identifiers", () => {
    const roster = createValidRoster();

    roster.athletes[1] = {
      ...roster.athletes[1],
      id: "line-1",
    };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "DUPLICATE_ATHLETE_ID",
      }),
    );
  });

  it("rejects a roster without teams", () => {
    const roster = createValidRoster();
    roster.teams = [];

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_TEAM_CONFIGURATION",
      }),
    );
  });

  it("rejects duplicated team identifiers", () => {
    const roster = createValidRoster();
    roster.teams[1] = { id: "team-1" };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "DUPLICATE_TEAM_ID",
      }),
    );
  });

  it.each([0, -1, 1.5])(
    "rejects an invalid line player capacity of %s",
    (capacity) => {
      const roster = createValidRoster();
      roster.linePlayersPerTeam = capacity;

      const result = validateDraftRoster(roster);

      expect(result.isValid).toBe(false);
      expect(result.issues).toContainEqual(
        expect.objectContaining({
          code: "INVALID_LINE_PLAYER_CAPACITY",
        }),
      );
    },
  );

  it("rejects an invalid goalkeeper capacity", () => {
    const roster = createValidRoster();
    roster.goalkeepersPerTeam = 1;

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_GOALKEEPER_CAPACITY",
      }),
    );
  });

  it("rejects an insufficient number of goalkeepers", () => {
    const roster = createValidRoster();

    roster.athletes = roster.athletes.filter(
      (athlete) => athlete.id !== "goalkeeper-6",
    );

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "GOALKEEPER_COUNT_MISMATCH",
      }),
    );
  });

  it("rejects an excessive number of goalkeepers", () => {
    const roster = createValidRoster();

    roster.athletes.push({
      id: "goalkeeper-7",
      position: "goalkeeper",
      attendanceStars: 1,
    });

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "GOALKEEPER_COUNT_MISMATCH",
      }),
    );
  });

  it("rejects an invalid field player skill rating", () => {
    const roster = createValidRoster();

    roster.athletes[0] = {
      id: "line-1",
      position: "defender",
      skillStars: 4 as 1 | 2 | 3,
    };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_SKILL_STARS",
      }),
    );
  });

  it("rejects an invalid goalkeeper attendance rating", () => {
    const roster = createValidRoster();

    roster.athletes[45] = {
      id: "goalkeeper-1",
      position: "goalkeeper",
      attendanceStars: 3 as 1 | 2,
    };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_ATTENDANCE_STARS",
      }),
    );
  });

  it("accepts a configurable line player capacity", () => {
    const roster = createValidRoster();

    roster.linePlayersPerTeam = 14;
    roster.athletes = roster.athletes.filter(
      (athlete) => !["line-43", "line-44", "line-45"].includes(athlete.id),
    );

    const result = validateDraftRoster(roster);

    expect(result).toEqual({
      isValid: true,
      issues: [],
    });
  });

  it("rejects an empty team identifier", () => {
    const roster = createValidRoster();

    roster.teams[0] = { id: "   " };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_TEAM_ID",
      }),
    );
  });

  it("rejects an empty athlete identifier", () => {
    const roster = createValidRoster();

    roster.athletes[0] = {
      ...roster.athletes[0],
      id: "   ",
    };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_ATHLETE_ID",
      }),
    );
  });

  it("rejects an unknown field player position", () => {
    const roster = createValidRoster();

    roster.athletes[0] = {
      id: "line-1",
      position: "winger" as unknown as "defender",
      skillStars: 3,
    };

    const result = validateDraftRoster(roster);

    expect(result.isValid).toBe(false);
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        code: "INVALID_ATHLETE_POSITION",
      }),
    );
  });
});
