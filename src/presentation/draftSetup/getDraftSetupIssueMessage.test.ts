
import { describe, expect, it } from 'vitest'
import type { DraftSetupIssueCode } from '../../domain/draft/prepareDraftRoster'
import { getDraftSetupIssueMessage } from './getDraftSetupIssueMessage'

const validationMessages = [
  [
    'INVALID_TEAM_CONFIGURATION',
    'Cadastre pelo menos um time.',
  ],
  [
    'INVALID_LINE_PLAYER_CAPACITY',
    'Informe uma quantidade válida de jogadores de linha por time.',
  ],
  [
    'INVALID_GOALKEEPER_CAPACITY',
    'Cada time deve ter exatamente 2 goleiros.',
  ],
  [
    'INVALID_TEAM_ID',
    'Um dos times possui um identificador inválido.',
  ],
  [
    'DUPLICATE_TEAM_ID',
    'Existem times com identificadores duplicados.',
  ],
  [
    'INVALID_ATHLETE_ID',
    'Um dos atletas possui um identificador inválido.',
  ],
  [
    'DUPLICATE_ATHLETE_ID',
    'Existem atletas com identificadores duplicados.',
  ],
  [
    'INVALID_ATHLETE_POSITION',
    'Um ou mais atletas possuem uma posição inválida.',
  ],
  [
    'LINE_PLAYER_COUNT_MISMATCH',
    'A quantidade de jogadores de linha não corresponde às vagas disponíveis.',
  ],
  [
    'GOALKEEPER_COUNT_MISMATCH',
    'A quantidade de goleiros não corresponde às vagas disponíveis.',
  ],
  [
    'GOALKEEPER_STAR_DISTRIBUTION_MISMATCH',
    'É necessário ter um goleiro de cada nível de presença por time.',
  ],
  [
    'INVALID_SKILL_STARS',
    'Um ou mais jogadores de linha possuem uma avaliação inválida.',
  ],
  [
    'INVALID_ATTENDANCE_STARS',
    'Um ou mais goleiros possuem uma avaliação de presença inválida.',
  ],
  [
    'INVALID_TEAM_NAME',
    'Informe o nome do time.',
  ],
  [
    'INVALID_ATHLETE_NAME',
    'Informe o nome do atleta.',
  ],
] as const satisfies readonly (
  readonly [DraftSetupIssueCode, string]
)[]

describe('getDraftSetupIssueMessage', () => {
  it.each(validationMessages)(
    'returns a Portuguese message for %s',
    (code, expectedMessage) => {
      expect(getDraftSetupIssueMessage(code)).toBe(
        expectedMessage,
      )
    },
  )
})
