// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(cleanup)

async function navigateTo(
  user: ReturnType<typeof userEvent.setup>,
  screenName: string,
) {
  const navigation = screen.getByRole('navigation', {
    name: 'Navegação principal',
  })

  await user.click(
    within(navigation).getByRole('button', {
      name: screenName,
    }),
  )
}

async function registerAthlete(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  isParticipating = true,
) {
  await user.type(screen.getByLabelText('Nome'), name)

  if (!isParticipating) {
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Participa do sorteio',
      }),
    )
  }

  await user.click(
    screen.getByRole('button', {
      name: 'Salvar atleta',
    }),
  )
}

describe('App athlete registration', () => {
  it('opens athlete registration through the main navigation', async () => {
    const user = userEvent.setup()

    render(<App />)

    await navigateTo(user, 'Atletas')

    expect(
      screen.getByRole('heading', {
        name: 'Cadastro de atletas',
      }),
    ).toBeTruthy()

    expect(
      screen
        .getByRole('button', { name: 'Atletas' })
        .getAttribute('aria-current'),
    ).toBe('page')

    expect(
      screen
        .getByRole('button', {
          name: 'Configuração do sorteio',
        })
        .hasAttribute('aria-current'),
    ).toBe(false)
  })

  it('preserves registered athletes and counts only participants', async () => {
    const user = userEvent.setup()

    render(<App />)

    await navigateTo(user, 'Atletas')

    await registerAthlete(user, 'João Silva')
    await registerAthlete(user, 'Pedro Santos', false)

    await navigateTo(user, 'Configuração do sorteio')

    expect(
      screen.getByText('1 de 51 atletas participantes'),
    ).toBeTruthy()

    await navigateTo(user, 'Atletas')

    const participatingAthlete = screen.getByRole('listitem', {
      name: 'João Silva',
    })

    const inactiveAthlete = screen.getByRole('listitem', {
      name: 'Pedro Santos',
    })

    expect(
      within(participatingAthlete).getByText('Participante'),
    ).toBeTruthy()

    expect(
      within(inactiveAthlete).getByText('Não participante'),
    ).toBeTruthy()
  })

  it('updates the participant count after editing and removing an athlete', async () => {
    const user = userEvent.setup()

    render(<App />)

    await navigateTo(user, 'Atletas')
    await registerAthlete(user, 'João Silva', false)

    await navigateTo(user, 'Configuração do sorteio')

    expect(
      screen.getByText('0 de 51 atletas participantes'),
    ).toBeTruthy()

    await navigateTo(user, 'Atletas')

    await user.click(
      screen.getByRole('button', {
        name: 'Editar João Silva',
      }),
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

    await navigateTo(user, 'Configuração do sorteio')

    expect(
      screen.getByText('1 de 51 atletas participantes'),
    ).toBeTruthy()

    await navigateTo(user, 'Atletas')

    await user.click(
      screen.getByRole('button', {
        name: 'Remover João Silva',
      }),
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Confirmar remoção',
      }),
    )

    expect(
      screen.getByText('Nenhum atleta cadastrado.'),
    ).toBeTruthy()

    await navigateTo(user, 'Configuração do sorteio')

    expect(
      screen.getByText('0 de 51 atletas participantes'),
    ).toBeTruthy()
  })
})