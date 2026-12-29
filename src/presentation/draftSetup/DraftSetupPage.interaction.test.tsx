/**
 * @vitest-environment jsdom
 */

import { useState } from 'react'
import {
  cleanup,
  render,
  screen,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import type {
  DraftSetup,
} from '../../domain/draft/prepareDraftRoster'
import { DraftSetupPage } from './DraftSetupPage'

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

type TestHarnessProps = {
  readonly onSetupChange?: (setup: DraftSetup) => void
}

function TestHarness({
  onSetupChange,
}: TestHarnessProps) {
  const [setup, setSetup] = useState<DraftSetup>(
    initialSetup,
  )

  function handleSetupChange(updatedSetup: DraftSetup) {
    setSetup(updatedSetup)
    onSetupChange?.(updatedSetup)
  }

  return (
    <DraftSetupPage
      setup={setup}
      onSetupChange={handleSetupChange}
    />
  )
}

afterEach(() => {
  cleanup()
})

describe('DraftSetupPage interactions', () => {
  it('notifies the parent when a team name changes', async () => {
    const user = userEvent.setup()
    const onSetupChange = vi.fn()

    render(
      <TestHarness onSetupChange={onSetupChange} />,
    )

    const teamInput = screen.getByRole('textbox', {
      name: 'Nome do time 1',
    }) as HTMLInputElement

    await user.clear(teamInput)
    await user.type(teamInput, 'Bahia')

    expect(teamInput.value).toBe('Bahia')

    expect(onSetupChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        teams: [
          { id: 'team-a', name: 'Bahia' },
          { id: 'team-b', name: 'Time B' },
          { id: 'team-c', name: 'Time C' },
        ],
      }),
    )
  })

  it('shows a validation error when a team name is empty', async () => {
    const user = userEvent.setup()

    render(<TestHarness />)

    const teamInput = screen.getByRole('textbox', {
      name: 'Nome do time 1',
    }) as HTMLInputElement

    await user.clear(teamInput)

    expect(teamInput.value).toBe('')
    expect(teamInput.getAttribute('aria-invalid')).toBe(
      'true',
    )

    expect(
      screen.getByText('Informe o nome do time.', {
        selector: '.draft-setup__field-error',
      }),
    ).toBeDefined()
  })

  it('removes the validation error after correcting the name', async () => {
    const user = userEvent.setup()

    render(<TestHarness />)

    const teamInput = screen.getByRole('textbox', {
      name: 'Nome do time 1',
    }) as HTMLInputElement

    await user.clear(teamInput)

    expect(teamInput.getAttribute('aria-invalid')).toBe(
      'true',
    )

    await user.type(teamInput, 'Bahia')

    expect(teamInput.value).toBe('Bahia')
    expect(teamInput.getAttribute('aria-invalid')).toBe(
      'false',
    )

    expect(
      screen.queryByText('Informe o nome do time.'),
    ).toBeNull()
  })

  it('preserves other team names when editing one team', async () => {
    const user = userEvent.setup()

    render(<TestHarness />)

    const firstTeamInput = screen.getByRole('textbox', {
      name: 'Nome do time 1',
    }) as HTMLInputElement

    const secondTeamInput = screen.getByRole('textbox', {
      name: 'Nome do time 2',
    }) as HTMLInputElement

    const thirdTeamInput = screen.getByRole('textbox', {
      name: 'Nome do time 3',
    }) as HTMLInputElement

    await user.clear(firstTeamInput)
    await user.type(firstTeamInput, 'Bahia')

    expect(firstTeamInput.value).toBe('Bahia')
    expect(secondTeamInput.value).toBe('Time B')
    expect(thirdTeamInput.value).toBe('Time C')
  })
})
