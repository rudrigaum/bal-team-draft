import { useState } from 'react'
import type { DraftPlan } from './domain/draft/createDraftPlan'
import type { DraftSetup } from './domain/draft/prepareDraftRoster'
import {
  createDraftSession,
  getPendingAssignments,
  getRevealedAssignments,
  isDraftComplete,
  revealNextAssignment,
} from './domain/draft/draftSession'
import { DraftSetupPage } from './presentation/draftSetup/DraftSetupPage'
import './App.css'

type AppScreen = 'setup' | 'demo'

const initialDraftSetup: DraftSetup = {
  teams: [
    { id: 'team-a', name: 'Time A' },
    { id: 'team-b', name: 'Time B' },
    { id: 'team-c', name: 'Time C' },
  ],
  linePlayersPerTeam: 15,
  goalkeepersPerTeam: 2,
  athletes: [],
}

const demoTeams = [
  { id: 'team-a', name: 'Time A' },
  { id: 'team-b', name: 'Time B' },
  { id: 'team-c', name: 'Time C' },
] as const

const demoAthletes = [
  {
    id: 'athlete-01',
    name: 'Atleta 01',
    category: 'Goleiro · Presença 2★',
    teamId: 'team-a',
  },
  {
    id: 'athlete-02',
    name: 'Atleta 02',
    category: 'Goleiro · Presença 2★',
    teamId: 'team-b',
  },
  {
    id: 'athlete-03',
    name: 'Atleta 03',
    category: 'Goleiro · Presença 2★',
    teamId: 'team-c',
  },
  {
    id: 'athlete-04',
    name: 'Atleta 04',
    category: 'Goleiro · Presença 1★',
    teamId: 'team-b',
  },
  {
    id: 'athlete-05',
    name: 'Atleta 05',
    category: 'Goleiro · Presença 1★',
    teamId: 'team-c',
  },
  {
    id: 'athlete-06',
    name: 'Atleta 06',
    category: 'Goleiro · Presença 1★',
    teamId: 'team-a',
  },
  {
    id: 'athlete-07',
    name: 'Atleta 07',
    category: 'Zagueiro · Habilidade 3★',
    teamId: 'team-c',
  },
  {
    id: 'athlete-08',
    name: 'Atleta 08',
    category: 'Zagueiro · Habilidade 3★',
    teamId: 'team-a',
  },
  {
    id: 'athlete-09',
    name: 'Atleta 09',
    category: 'Zagueiro · Habilidade 3★',
    teamId: 'team-b',
  },
] as const

const demoPlan: DraftPlan = {
  assignments: demoAthletes.map((athlete) => ({
    athleteId: athlete.id,
    teamId: athlete.teamId,
  })),
}

function App() {
  const [activeScreen, setActiveScreen] =
    useState<AppScreen>('setup')

  const [draftSetup, setDraftSetup] = useState<DraftSetup>(
    initialDraftSetup,
  )

  const [session, setSession] = useState(() =>
    createDraftSession(demoPlan),
  )

  const revealedAssignments = getRevealedAssignments(session)
  const pendingAssignments = getPendingAssignments(session)
  const isComplete = isDraftComplete(session)

  const latestAssignment =
    revealedAssignments[revealedAssignments.length - 1]

  const latestAthlete = demoAthletes.find(
    (athlete) =>
      athlete.id === latestAssignment?.athleteId,
  )

  const latestTeam = demoTeams.find(
    (team) => team.id === latestAssignment?.teamId,
  )

  function handleRevealNext() {
    setSession((currentSession) =>
      revealNextAssignment(currentSession),
    )
  }

  return (
    <div className="app-shell">
      <nav
        className="app-navigation"
        aria-label="Navegação principal"
      >
        <button
          type="button"
          aria-current={
            activeScreen === 'setup'
              ? 'page'
              : undefined
          }
          onClick={() => setActiveScreen('setup')}
        >
          Configuração do sorteio
        </button>

        <button
          type="button"
          aria-current={
            activeScreen === 'demo'
              ? 'page'
              : undefined
          }
          onClick={() => setActiveScreen('demo')}
        >
          Ver demonstração do sorteio
        </button>
      </nav>

      {activeScreen === 'setup' ? (
        <DraftSetupPage
          setup={draftSetup}
          onSetupChange={setDraftSetup}
        />
      ) : (
        <div className="live-draft">
          <header className="live-draft__header">
            <p className="live-draft__eyebrow">
              Baba Amigos do Lelê
            </p>

            <h1>BAL Team Draft</h1>

            <p>Sorteio ao vivo · Demonstração</p>
          </header>

          <main className="live-draft__main">
            <section
              className="live-draft__progress"
              aria-labelledby="draft-progress-title"
            >
              <h2 id="draft-progress-title">
                Progresso do sorteio
              </h2>

              <p>
                {session.revealedCount} de{' '}
                {demoPlan.assignments.length} atletas revelados
              </p>

              <progress
                value={session.revealedCount}
                max={demoPlan.assignments.length}
                aria-label="Progresso do sorteio"
              />

              <p>
                {pendingAssignments.length} atletas pendentes
              </p>
            </section>

            <section
              className="live-draft__reveal"
              aria-labelledby="draft-reveal-title"
              aria-live="polite"
              aria-atomic="true"
            >
              <h2 id="draft-reveal-title">
                Último atleta sorteado
              </h2>

              {latestAthlete && latestTeam ? (
                <div className="live-draft__athlete">
                  <p>{latestAthlete.category}</p>

                  <h3>{latestAthlete.name}</h3>

                  <p>
                    Vai jogar no{' '}
                    <strong>{latestTeam.name}</strong>
                  </p>
                </div>
              ) : (
                <p>
                  O sorteio está pronto. Revele o primeiro
                  atleta para começar.
                </p>
              )}

              {isComplete && (
                <p role="status">
                  Sorteio concluído! Todos os atletas
                  foram revelados.
                </p>
              )}
            </section>

            <div className="live-draft__controls">
              <button
                type="button"
                onClick={handleRevealNext}
                disabled={isComplete}
              >
                {isComplete
                  ? 'Sorteio concluído'
                  : 'Revelar próximo atleta'}
              </button>
            </div>

            <section
              className="live-draft__teams"
              aria-labelledby="draft-teams-title"
            >
              <h2 id="draft-teams-title">
                Times
              </h2>

              <ul className="live-draft__team-list">
                {demoTeams.map((team) => {
                  const teamAssignments =
                    revealedAssignments.filter(
                      (assignment) =>
                        assignment.teamId === team.id,
                    )

                  return (
                    <li
                      key={team.id}
                      className="live-draft__team"
                    >
                      <h3>{team.name}</h3>

                      <p>
                        {teamAssignments.length} atletas revelados
                      </p>

                      {teamAssignments.length === 0 ? (
                        <p>
                          Nenhum atleta revelado ainda.
                        </p>
                      ) : (
                        <ol>
                          {teamAssignments.map((assignment) => {
                            const athlete = demoAthletes.find(
                              (item) =>
                                item.id === assignment.athleteId,
                            )

                            return (
                              <li key={assignment.athleteId}>
                                {athlete?.name ??
                                  assignment.athleteId}
                              </li>
                            )
                          })}
                        </ol>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          </main>

          <footer className="live-draft__footer">
            <p>
              Demonstração com atletas fictícios.
              Nenhum dado real está sendo utilizado.
            </p>
          </footer>
        </div>
      )}
    </div>
  )
}

export default App
