import { useState } from 'react'
import {
  prepareDraftRoster,
} from '../../domain/draft/prepareDraftRoster'
import type {
  DraftSetup,
} from '../../domain/draft/prepareDraftRoster'
import { getDraftSetupIssueMessage } from './getDraftSetupIssueMessage'
import './DraftSetupPage.css'

type DraftSetupPageProps =
  | {
      readonly setup: DraftSetup
      readonly onSetupChange: (setup: DraftSetup) => void
    }
  | {
      readonly setup?: never
      readonly onSetupChange?: never
    }

const initialSetup: DraftSetup = {
  teams: [
    { id: 'team-a', name: 'Time A' },
    { id: 'team-b', name: 'Time B' },
    { id: 'team-c', name: 'Time C' },
  ],
  linePlayersPerTeam: 15,
  goalkeepersPerTeam: 2,
  athletes: [],
}

function updateTeamName(
  currentSetup: DraftSetup,
  teamId: string,
  name: string,
): DraftSetup {
  return {
    ...currentSetup,
    teams: currentSetup.teams.map((team) =>
      team.id === teamId
        ? { ...team, name }
        : team,
    ),
  }
}

export function DraftSetupPage(
  props: DraftSetupPageProps = {},
) {
  const [internalSetup, setInternalSetup] =
    useState<DraftSetup>(initialSetup)

  const setup = props.setup ?? internalSetup

  const { roster, validation } = prepareDraftRoster(setup)

  const teamCount = setup.teams.length

  const requiredFieldPlayers =
    teamCount * setup.linePlayersPerTeam

  const requiredGoalkeepers =
    teamCount * setup.goalkeepersPerTeam

  const requiredAthletes =
    requiredFieldPlayers + requiredGoalkeepers

  const participatingAthletes = setup.athletes.filter(
    (athlete) => athlete.isParticipating,
  )

  function handleTeamNameChange(
    teamId: string,
    name: string,
  ) {
    if (props.setup !== undefined) {
      props.onSetupChange(
        updateTeamName(props.setup, teamId, name),
      )

      return
    }

    setInternalSetup((currentSetup) =>
      updateTeamName(currentSetup, teamId, name),
    )
  }

  return (
    <div className="draft-setup">
      <header className="draft-setup__header">
        <p className="draft-setup__eyebrow">
          Baba Amigos do Lelê
        </p>

        <h1>Configuração do sorteio</h1>

        <p>
          Prepare os times e os atletas participantes.
        </p>
      </header>

      <main className="draft-setup__main">
        <section
          className="draft-setup__summary"
          aria-labelledby="draft-setup-summary-title"
        >
          <h2 id="draft-setup-summary-title">
            Resumo da configuração
          </h2>

          <dl className="draft-setup__stats">
            <div>
              <dt>Times</dt>
              <dd>{teamCount}</dd>
            </div>

            <div>
              <dt>Jogadores de linha</dt>
              <dd>
                {requiredFieldPlayers} jogadores de linha
              </dd>
            </div>

            <div>
              <dt>Goleiros</dt>
              <dd>{requiredGoalkeepers} goleiros</dd>
            </div>
          </dl>
        </section>

        <section
          className="draft-setup__teams"
          aria-labelledby="draft-setup-teams-title"
        >
          <h2 id="draft-setup-teams-title">
            Times participantes
          </h2>

          <div className="draft-setup__team-fields">
            {setup.teams.map((team, index) => {
              const inputId = `team-name-${index + 1}`

              const hasNameError =
                team.name.trim().length === 0

              return (
                <div
                  key={team.id}
                  className="draft-setup__field"
                >
                  <label htmlFor={inputId}>
                    Nome do time {index + 1}
                  </label>

                  <input
                    id={inputId}
                    name={inputId}
                    type="text"
                    value={team.name}
                    onChange={(event) => {
                      handleTeamNameChange(
                        team.id,
                        event.currentTarget.value,
                      )
                    }}
                    aria-invalid={hasNameError}
                    aria-describedby={
                      hasNameError
                        ? `${inputId}-error`
                        : undefined
                    }
                  />

                  {hasNameError && (
                    <p
                      id={`${inputId}-error`}
                      className="draft-setup__field-error"
                    >
                      {getDraftSetupIssueMessage(
                        'INVALID_TEAM_NAME',
                      )}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        <section
          className="draft-setup__roster"
          aria-labelledby="draft-setup-roster-title"
        >
          <h2 id="draft-setup-roster-title">
            Atletas participantes
          </h2>

          <p className="draft-setup__roster-count">
            {participatingAthletes.length} de{' '}
            {requiredAthletes} atletas participantes
          </p>

          <progress
            value={Math.min(
              participatingAthletes.length,
              requiredAthletes,
            )}
            max={requiredAthletes}
            aria-label="Progresso do cadastro de atletas"
          />

          <p>
            {roster.athletes.length === 0
              ? 'O elenco ainda precisa ser completado.'
              : 'Confira a distribuição dos atletas antes de iniciar o sorteio.'}
          </p>
        </section>

        <section
          className="draft-setup__validation"
          aria-labelledby="draft-setup-validation-title"
        >
          <h2 id="draft-setup-validation-title">
            Validação do sorteio
          </h2>

          {validation.isValid ? (
            <p role="status">
              Configuração válida. O elenco está pronto
              para o sorteio.
            </p>
          ) : (
            <>
              <p>
                Corrija as pendências antes de iniciar
                o sorteio.
              </p>

              <ul>
                {validation.issues.map((issue) => (
                  <li key={issue.code}>
                    {getDraftSetupIssueMessage(issue.code)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <div className="draft-setup__actions">
          <button
            type="button"
            disabled={!validation.isValid}
          >
            Iniciar sorteio
          </button>
        </div>
      </main>
    </div>
  )
}
