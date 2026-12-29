/**
 * @vitest-environment jsdom
 */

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
} from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
})

describe('App navigation interactions', () => {
  it('identifies the active screen in the main navigation', async () => {
    const user = userEvent.setup()

    render(<App />)

    const setupButton = screen.getByRole('button', {
      name: 'Configuração do sorteio',
    })

    const demoButton = screen.getByRole('button', {
      name: 'Ver demonstração do sorteio',
    })

    expect(
      setupButton.getAttribute('aria-current'),
    ).toBe('page')

    expect(
      demoButton.hasAttribute('aria-current'),
    ).toBe(false)

    await user.click(demoButton)

    expect(
      demoButton.getAttribute('aria-current'),
    ).toBe('page')

    expect(
      setupButton.hasAttribute('aria-current'),
    ).toBe(false)
  })

  it('preserves edited team names when navigating between screens', async () => {
    const user = userEvent.setup()

    render(<App />)

    const teamInput = screen.getByRole('textbox', {
      name: 'Nome do time 1',
    }) as HTMLInputElement

    await user.clear(teamInput)
    await user.type(teamInput, 'Bahia')

    expect(teamInput.value).toBe('Bahia')

    await user.click(
      screen.getByRole('button', {
        name: 'Ver demonstração do sorteio',
      }),
    )

    expect(
      screen.getByRole('heading', {
        name: 'BAL Team Draft',
      }),
    ).toBeDefined()

    await user.click(
      screen.getByRole('button', {
        name: 'Configuração do sorteio',
      }),
    )

    const restoredTeamInput = screen.getByRole('textbox', {
      name: 'Nome do time 1',
    }) as HTMLInputElement

    expect(restoredTeamInput.value).toBe('Bahia')
  })

  it('preserves the demo draft progress when navigating between screens', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.click(
      screen.getByRole('button', {
        name: 'Ver demonstração do sorteio',
      }),
    )

    expect(
      screen.getByText('0 de 9 atletas revelados'),
    ).toBeDefined()

    await user.click(
      screen.getByRole('button', {
        name: 'Revelar próximo atleta',
      }),
    )

    expect(
      screen.getByText('1 de 9 atletas revelados'),
    ).toBeDefined()

    await user.click(
      screen.getByRole('button', {
        name: 'Configuração do sorteio',
      }),
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Ver demonstração do sorteio',
      }),
    )

    expect(
      screen.getByText('1 de 9 atletas revelados'),
    ).toBeDefined()
  })
})
