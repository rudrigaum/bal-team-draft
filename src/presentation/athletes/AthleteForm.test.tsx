// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AthleteForm } from './AthleteForm'

afterEach(cleanup)

describe('AthleteForm', () => {
  it('submits a field player with technical stars', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<AthleteForm onSubmit={onSubmit} />)

    await user.type(
      screen.getByLabelText('Nome'),
      'João Silva',
    )

    await user.selectOptions(
      screen.getByLabelText('Posição'),
      'midfielder',
    )

    await user.selectOptions(
      screen.getByLabelText('Estrelas técnicas'),
      '3',
    )

    await user.click(
      screen.getByRole('button', { name: 'Salvar atleta' }),
    )

    expect(onSubmit).toHaveBeenCalledOnce()

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'João Silva',
      position: 'midfielder',
      skillStars: 3,
      isParticipating: true,
    })
  })

  it('submits a goalkeeper with attendance stars', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<AthleteForm onSubmit={onSubmit} />)

    await user.type(
      screen.getByLabelText('Nome'),
      'Pedro Santos',
    )

    await user.selectOptions(
      screen.getByLabelText('Posição'),
      'goalkeeper',
    )

    await user.selectOptions(
      screen.getByLabelText('Estrelas de presença'),
      '2',
    )

    expect(
      screen.queryByLabelText('Estrelas técnicas'),
    ).toBeNull()

    await user.click(
      screen.getByRole('button', { name: 'Salvar atleta' }),
    )

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Pedro Santos',
      position: 'goalkeeper',
      attendanceStars: 2,
      isParticipating: true,
    })
  })

  it('requires a non-empty athlete name', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<AthleteForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Nome'), '   ')

    await user.click(
      screen.getByRole('button', { name: 'Salvar atleta' }),
    )

    expect(onSubmit).not.toHaveBeenCalled()

    expect(
      screen.getByText('Informe o nome do atleta.'),
    ).toBeTruthy()
  })

  it('allows registering a non-participating athlete', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<AthleteForm onSubmit={onSubmit} />)

    await user.type(
      screen.getByLabelText('Nome'),
      'Carlos Souza',
    )

    await user.click(
      screen.getByRole('checkbox', {
        name: 'Participa do sorteio',
      }),
    )

    await user.click(
      screen.getByRole('button', { name: 'Salvar atleta' }),
    )

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Carlos Souza',
      position: 'defender',
      skillStars: 1,
      isParticipating: false,
    })
  })
})