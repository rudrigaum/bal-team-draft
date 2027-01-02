// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AthleteForm } from './AthleteForm'
import type { AthleteFormValues } from './AthleteForm'

afterEach(cleanup)

const fieldPlayer: AthleteFormValues = {
  name: 'João Silva',
  position: 'midfielder',
  skillStars: 3,
  isParticipating: false,
}

const goalkeeper: AthleteFormValues = {
  name: 'Pedro Santos',
  position: 'goalkeeper',
  attendanceStars: 2,
  isParticipating: true,
}

describe('AthleteForm editing', () => {
  it('loads and updates an existing field player', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <AthleteForm
        initialValues={fieldPlayer}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    )

    expect(
      screen.getByLabelText('Nome'),
    ).toHaveProperty('value', 'João Silva')

    expect(
      screen.getByLabelText('Posição'),
    ).toHaveProperty('value', 'midfielder')

    expect(
      screen.getByLabelText('Estrelas técnicas'),
    ).toHaveProperty('value', '3')

    expect(
      screen.getByRole('checkbox', {
        name: 'Participa do sorteio',
      }),
    ).toHaveProperty('checked', false)

    await user.clear(screen.getByLabelText('Nome'))

    await user.type(
      screen.getByLabelText('Nome'),
      'João Santos',
    )

    await user.selectOptions(
      screen.getByLabelText('Posição'),
      'forward',
    )

    await user.selectOptions(
      screen.getByLabelText('Estrelas técnicas'),
      '2',
    )

    await user.click(
      screen.getByRole('checkbox', {
        name: 'Participa do sorteio',
      }),
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar alterações',
      }),
    )

    expect(onSubmit).toHaveBeenCalledOnce()

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'João Santos',
      position: 'forward',
      skillStars: 2,
      isParticipating: true,
    })
  })

  it('loads an existing goalkeeper attendance classification', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <AthleteForm
        initialValues={goalkeeper}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    )

    expect(
      screen.getByLabelText('Nome'),
    ).toHaveProperty('value', 'Pedro Santos')

    expect(
      screen.getByLabelText('Posição'),
    ).toHaveProperty('value', 'goalkeeper')

    expect(
      screen.getByLabelText('Estrelas de presença'),
    ).toHaveProperty('value', '2')

    expect(
      screen.queryByLabelText('Estrelas técnicas'),
    ).toBeNull()

    await user.selectOptions(
      screen.getByLabelText('Estrelas de presença'),
      '1',
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar alterações',
      }),
    )

    expect(onSubmit).toHaveBeenCalledWith({
      ...goalkeeper,
      attendanceStars: 1,
    })
  })

  it('cancels editing without submitting changes', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onCancel = vi.fn()

    render(
      <AthleteForm
        initialValues={fieldPlayer}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Cancelar edição',
      }),
    )

    expect(onCancel).toHaveBeenCalledOnce()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})