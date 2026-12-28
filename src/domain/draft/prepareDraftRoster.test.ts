import { describe, expect, it } from "vitest";
import { prepareDraftRoster } from "./prepareDraftRoster";
import type { DraftSetup } from "./prepareDraftRoster";

const positions = ["defender", "midfielder", "forward"] as const;

const skillLevels = [1, 2, 3] as const;

function createValidSetup(): DraftSetup {
  const fieldPlayers = Array.from({ length: 45 }, (_, index) => ({
    id: `field-${index + 1}`,
    name: `Field Player ${index + 1}`,
    position: positions[index % positions.length],
    skillStars: skillLevels[Math.floor(index / 3) % skillLevels.length],
    isParticipating: true,
  }));

  const goalkeepers = Array.from({ length: 6 }, (_, index) => ({
    id: `goalkeeper-${index + 1}`,
    name: `Goalkeeper ${index + 1}`,
    position: "goalkeeper" as const,
    attendanceStars: (index < 3 ? 2 : 1) as 1 | 2,
    isParticipating: true,
  }));

  return {
    teams: [
      { id: "team-a", name: "Team A" },
      { id: "team-b", name: "Team B" },
      { id: "team-c", name: "Team C" },
    ],
    linePlayersPerTeam: 15,
    goalkeepersPerTeam: 2,
    athletes: [...fieldPlayers, ...goalkeepers],
  };
}

describe("prepareDraftRoster", () => {
  it("prepares a valid roster from registered participants", () => {
    const setup = createValidSetup();

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(true);
    expect(result.roster.teams).toEqual([
      { id: "team-a" },
      { id: "team-b" },
      { id: "team-c" },
    ]);

    expect(result.roster.athletes).toHaveLength(51);

    expect(result.roster.athletes[0]).toEqual({
      id: "field-1",
      position: "defender",
      skillStars: 1,
    });
  });

  it("excludes athletes who are not participating", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes,
        {
          id: "field-inactive",
          name: "Inactive Player",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(setup.athletes).toHaveLength(52);
    expect(result.roster.athletes).toHaveLength(51);

    expect(
      result.roster.athletes.some((athlete) => athlete.id === "field-inactive"),
    ).toBe(false);

    expect(result.validation.isValid).toBe(true);
  });

  it("rejects a roster with insufficient participating athletes", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: validSetup.athletes.map((athlete) =>
        athlete.id === "goalkeeper-1"
          ? { ...athlete, isParticipating: false }
          : athlete,
      ),
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(false);

    expect(result.validation.issues).toContainEqual({
      code: "GOALKEEPER_COUNT_MISMATCH",
    });
  });

  it("does not mutate the registered athletes", () => {
    const setup = createValidSetup();
    const originalAthletes = structuredClone(setup.athletes);

    prepareDraftRoster(setup);

    expect(setup.athletes).toEqual(originalAthletes);
  });
});

describe("prepareDraftRoster registration validation", () => {
  it("rejects a team with an empty name", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      teams: validSetup.teams.map((team, index) =>
        index === 0 ? { ...team, name: "   " } : team,
      ),
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      code: "INVALID_TEAM_NAME",
    });
  });

  it("rejects an active athlete with an empty name", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: validSetup.athletes.map((athlete) =>
        athlete.id === "field-1" ? { ...athlete, name: "   " } : athlete,
      ),
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      code: "INVALID_ATHLETE_NAME",
    });
  });

  it("rejects an inactive athlete with an empty name", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes,
        {
          id: "field-inactive",
          name: "   ",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      code: "INVALID_ATHLETE_NAME",
    });

    expect(result.roster.athletes).toHaveLength(51);
  });

  it("rejects an inactive athlete with an empty identifier", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes,
        {
          id: "   ",
          name: "Inactive Player",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      code: "INVALID_ATHLETE_ID",
    });
  });

  it("rejects duplicate identifiers across active and inactive athletes", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes,
        {
          id: "field-1",
          name: "Another Player",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.isValid).toBe(false);
    expect(result.validation.issues).toContainEqual({
      code: "DUPLICATE_ATHLETE_ID",
    });
  });
});

describe("prepareDraftRoster field issues", () => {
  it("identifies the team with an invalid name", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      teams: validSetup.teams.map((team, index) =>
        index === 1 ? { ...team, name: "   " } : team,
      ),
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.fieldIssues).toContainEqual({
      entity: "team",
      index: 1,
      field: "name",
      code: "INVALID_TEAM_NAME",
    });
  });

  it("identifies invalid names for active and inactive athletes", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes.map((athlete, index) =>
          index === 0 ? { ...athlete, name: "   " } : athlete,
        ),
        {
          id: "field-inactive",
          name: "",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.fieldIssues).toEqual(
      expect.arrayContaining([
        {
          entity: "athlete",
          index: 0,
          field: "name",
          code: "INVALID_ATHLETE_NAME",
        },
        {
          entity: "athlete",
          index: 51,
          field: "name",
          code: "INVALID_ATHLETE_NAME",
        },
      ]),
    );
  });

  it("identifies an inactive athlete with an invalid identifier", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes,
        {
          id: "   ",
          name: "Inactive Player",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.fieldIssues).toContainEqual({
      entity: "athlete",
      index: 51,
      field: "id",
      code: "INVALID_ATHLETE_ID",
    });
  });

  it("identifies the later athlete with a duplicate identifier", () => {
    const validSetup = createValidSetup();

    const setup: DraftSetup = {
      ...validSetup,
      athletes: [
        ...validSetup.athletes,
        {
          id: "field-1",
          name: "Duplicate Player",
          position: "forward",
          skillStars: 3,
          isParticipating: false,
        },
      ],
    };

    const result = prepareDraftRoster(setup);

    expect(result.validation.fieldIssues).toContainEqual({
      entity: "athlete",
      index: 51,
      field: "id",
      code: "DUPLICATE_ATHLETE_ID",
    });
  });
});
