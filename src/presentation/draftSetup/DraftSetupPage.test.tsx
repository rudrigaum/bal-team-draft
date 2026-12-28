import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DraftSetupPage } from "./DraftSetupPage";

function renderPage(): string {
  return renderToStaticMarkup(<DraftSetupPage />);
}

describe("DraftSetupPage", () => {
  it("renders the draft setup heading", () => {
    const markup = renderPage();

    expect(markup).toContain("Configuração do sorteio");
    expect(markup).toContain("Prepare os times e os atletas participantes.");
  });

  it("renders editable fields for the three teams", () => {
    const markup = renderPage();

    expect(markup).toContain("Nome do time 1");
    expect(markup).toContain("Nome do time 2");
    expect(markup).toContain("Nome do time 3");

    expect(markup).toContain("Time A");
    expect(markup).toContain("Time B");
    expect(markup).toContain("Time C");
  });

  it("displays the initial draft capacity", () => {
    const markup = renderPage();

    expect(markup).toContain("45 jogadores de linha");
    expect(markup).toContain("6 goleiros");
    expect(markup).toContain("0 de 51 atletas participantes");
  });

  it("prevents starting a draft with an incomplete roster", () => {
    const markup = renderPage();

    expect(markup).toContain("Iniciar sorteio");
    expect(markup).toMatch(/<button\b[^>]*disabled(?:="")?[^>]*>/);

    expect(markup).toContain(
      "A quantidade de jogadores de linha não corresponde às vagas disponíveis.",
    );

    expect(markup).toContain(
      "A quantidade de goleiros não corresponde às vagas disponíveis.",
    );
  });
});

describe("DraftSetupPage external configuration", () => {
  it("renders team names from the provided setup", () => {
    const setup = {
      teams: [
        { id: "team-a", name: "Bahia" },
        { id: "team-b", name: "Vitória" },
        { id: "team-c", name: "Atlético" },
      ],
      linePlayersPerTeam: 15,
      goalkeepersPerTeam: 2,
      athletes: [],
    };

    const markup = renderToStaticMarkup(
      <DraftSetupPage setup={setup} onSetupChange={() => {}} />,
    );

    expect(markup).toContain('value="Bahia"');
    expect(markup).toContain('value="Vitória"');
    expect(markup).toContain('value="Atlético"');

    expect(markup).not.toContain('value="Time A"');
  });

  it("validates team names from the provided setup", () => {
    const setup = {
      teams: [
        { id: "team-a", name: "   " },
        { id: "team-b", name: "Vitória" },
        { id: "team-c", name: "Atlético" },
      ],
      linePlayersPerTeam: 15,
      goalkeepersPerTeam: 2,
      athletes: [],
    };

    const markup = renderToStaticMarkup(
      <DraftSetupPage setup={setup} onSetupChange={() => {}} />,
    );

    expect(markup).toContain("Informe o nome do time.");
    expect(markup).toContain('aria-invalid="true"');
  });
});
