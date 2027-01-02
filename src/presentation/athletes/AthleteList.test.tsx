// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RegisteredAthlete } from "../../domain/draft/prepareDraftRoster";
import { AthleteList } from "./AthleteList";

afterEach(cleanup);

const athletes: RegisteredAthlete[] = [
  {
    id: "player-1",
    name: "João Silva",
    position: "defender",
    skillStars: 3,
    isParticipating: true,
  },
  {
    id: "goalkeeper-1",
    name: "Pedro Santos",
    position: "goalkeeper",
    attendanceStars: 2,
    isParticipating: false,
  },
];

describe("AthleteList", () => {
  it("shows a message when no athletes are registered", () => {
    render(<AthleteList athletes={[]} onEdit={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByText("Nenhum atleta cadastrado.")).toBeTruthy();
  });

  it("displays the position, classification and participation status", () => {
    render(
      <AthleteList athletes={athletes} onEdit={vi.fn()} onRemove={vi.fn()} />,
    );

    const player = screen.getByRole("listitem", {
      name: "João Silva",
    });

    expect(within(player).getByText("Zagueiro")).toBeTruthy();
    expect(within(player).getByText("3 estrelas técnicas")).toBeTruthy();
    expect(within(player).getByText("Participante")).toBeTruthy();

    const goalkeeper = screen.getByRole("listitem", {
      name: "Pedro Santos",
    });

    expect(within(goalkeeper).getByText("Goleiro")).toBeTruthy();
    expect(within(goalkeeper).getByText("2 estrelas de presença")).toBeTruthy();
    expect(within(goalkeeper).getByText("Não participante")).toBeTruthy();
  });

  it("requests editing the selected athlete", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    render(
      <AthleteList athletes={athletes} onEdit={onEdit} onRemove={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: "Editar João Silva" }));

    expect(onEdit).toHaveBeenCalledOnce();
    expect(onEdit).toHaveBeenCalledWith("player-1");
  });

  it("requests removal of the selected athlete", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    render(
      <AthleteList athletes={athletes} onEdit={vi.fn()} onRemove={onRemove} />,
    );

    await user.click(
      screen.getByRole("button", { name: "Remover Pedro Santos" }),
    );

    expect(onRemove).toHaveBeenCalledOnce();
    expect(onRemove).toHaveBeenCalledWith("goalkeeper-1");
  });
});

describe("AthleteList singular classification", () => {
  it("displays the singular technical star label", () => {
    const oneStarPlayer: RegisteredAthlete = {
      id: "player-1",
      name: "Ana Souza",
      position: "midfielder",
      skillStars: 1,
      isParticipating: true,
    };

    render(
      <AthleteList
        athletes={[oneStarPlayer]}
        onEdit={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText("1 estrela técnica")).toBeTruthy();
  });
});
