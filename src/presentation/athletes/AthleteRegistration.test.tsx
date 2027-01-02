// @vitest-environment jsdom

import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import type { DraftSetup } from "../../domain/draft/prepareDraftRoster";
import { AthleteRegistration } from "./AthleteRegistration";

afterEach(cleanup);

const emptySetup: DraftSetup = {
  teams: [
    { id: "team-a", name: "Time A" },
    { id: "team-b", name: "Time B" },
    { id: "team-c", name: "Time C" },
  ],
  linePlayersPerTeam: 15,
  goalkeepersPerTeam: 2,
  athletes: [],
};

function RegistrationHarness() {
  const [setup, setSetup] = useState<DraftSetup>(emptySetup);

  return (
    <AthleteRegistration
      setup={setup}
      onSetupChange={setSetup}
      createAthleteId={() => "athlete-1"}
    />
  );
}

async function registerAthlete(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Nome"), "João Silva");

  await user.click(screen.getByRole("button", { name: "Salvar atleta" }));
}

describe("AthleteRegistration", () => {
  it("registers an athlete and displays it in the list", async () => {
    const user = userEvent.setup();
    render(<RegistrationHarness />);

    expect(screen.getByText("Nenhum atleta cadastrado.")).toBeTruthy();

    await registerAthlete(user);

    expect(screen.getByRole("listitem", { name: "João Silva" })).toBeTruthy();
  });

  it("edits an athlete and displays the updated name", async () => {
    const user = userEvent.setup();
    render(<RegistrationHarness />);

    await registerAthlete(user);

    await user.click(screen.getByRole("button", { name: "Editar João Silva" }));

    const nameInput = screen.getByLabelText("Nome");

    await user.clear(nameInput);
    await user.type(nameInput, "João Santos");

    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(screen.getByRole("listitem", { name: "João Santos" })).toBeTruthy();
    expect(screen.queryByRole("listitem", { name: "João Silva" })).toBeNull();
  });

  it("keeps the athlete when removal is canceled", async () => {
    const user = userEvent.setup();
    render(<RegistrationHarness />);

    await registerAthlete(user);

    await user.click(
      screen.getByRole("button", { name: "Remover João Silva" }),
    );

    expect(screen.getByText("Remover João Silva?")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Cancelar remoção" }));

    expect(screen.getByRole("listitem", { name: "João Silva" })).toBeTruthy();
  });

  it("removes the athlete after confirmation", async () => {
    const user = userEvent.setup();
    render(<RegistrationHarness />);

    await registerAthlete(user);

    await user.click(
      screen.getByRole("button", { name: "Remover João Silva" }),
    );

    await user.click(screen.getByRole("button", { name: "Confirmar remoção" }));

    expect(screen.queryByRole("listitem", { name: "João Silva" })).toBeNull();
    expect(screen.getByText("Nenhum atleta cadastrado.")).toBeTruthy();
  });
});

describe("AthleteRegistration removal focus", () => {
  it("moves focus to the confirmation button when removal is requested", async () => {
    const user = userEvent.setup();

    render(<RegistrationHarness />);

    await registerAthlete(user);

    await user.click(
      screen.getByRole("button", { name: "Remover João Silva" }),
    );

    const confirmButton = screen.getByRole("button", {
      name: "Confirmar remoção",
    });

    expect(document.activeElement).toBe(confirmButton);
  });
});

describe("AthleteRegistration cancellation focus", () => {
  it("returns focus to the removal button when removal is canceled", async () => {
    const user = userEvent.setup();

    render(<RegistrationHarness />);

    await registerAthlete(user);

    const removeButton = screen.getByRole("button", {
      name: "Remover João Silva",
    });

    await user.click(removeButton);

    await user.click(screen.getByRole("button", { name: "Cancelar remoção" }));

    expect(document.activeElement).toBe(removeButton);
  });
});
describe("AthleteRegistration confirmed removal focus", () => {
  it("moves focus to the registration heading after removing an athlete", async () => {
    const user = userEvent.setup();

    render(<RegistrationHarness />);

    await registerAthlete(user);

    await user.click(
      screen.getByRole("button", { name: "Remover João Silva" }),
    );

    await user.click(screen.getByRole("button", { name: "Confirmar remoção" }));

    expect(screen.queryByRole("listitem", { name: "João Silva" })).toBeNull();

    const heading = screen.getByRole("heading", {
      name: "Cadastro de atletas",
    });

    expect(document.activeElement).toBe(heading);
  });
});
describe("AthleteRegistration removal confirmation accessibility", () => {
  it("describes which athlete will be removed", async () => {
    const user = userEvent.setup();

    render(<RegistrationHarness />);

    await registerAthlete(user);

    await user.click(
      screen.getByRole("button", { name: "Remover João Silva" }),
    );

    expect(
      screen.getByRole("button", {
        name: "Confirmar remoção",
        description: "Remover João Silva?",
      }),
    ).toBeTruthy();
  });
});
