import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from './App'

function renderApp(): string {
  return renderToStaticMarkup(<App />)
}

describe('App initial navigation', () => {
  it('opens Draft Setup by default', () => {
    const markup = renderApp()

    expect(markup).toContain(
      '<h1>Configuração do sorteio</h1>',
    )

    expect(markup).toContain(
      '0 de 51 atletas participantes',
    )

    expect(markup).not.toContain(
      'Sorteio ao vivo · Demonstração',
    )
  })

  it('provides navigation to the Live Draft demonstration', () => {
    const markup = renderApp()

    expect(markup).toContain(
      'aria-label="Navegação principal"',
    )

    expect(markup).toContain(
      'Ver demonstração do sorteio',
    )
  })
})
