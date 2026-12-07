import { describe, expect, it } from 'vitest'
import type { Datasets } from './data'
import { buildIndex, normalize, searchGames, type GameProfile } from './games'

describe('normalize', () => {
  it('remove acentos, símbolos de marca e pontuação', () => {
    expect(normalize('Pokémon Legends: Z-A')).toBe('pokemon legends z a')
    expect(normalize('EA SPORTS™ FC 27')).toBe('ea sports fc 27')
  })
})

const profile = (key: string, name: string, weight = 0): GameProfile => ({
  key,
  name,
  weight,
  deals: [],
  free: [],
  awards: [],
  charts: [],
})

describe('searchGames', () => {
  const index = new Map(
    [
      profile('hades', 'Hades', 5),
      profile('hades ii', 'Hades II', 50),
      profile('the house of hades', 'The House of Hades', 90),
      profile('counter strike 2', 'Counter-Strike 2', 200),
    ].map((p) => [p.key, p]),
  )

  it('exige todos os termos da busca', () => {
    expect(searchGames(index, 'counter 2').map((p) => p.name)).toEqual(['Counter-Strike 2'])
    expect(searchGames(index, 'counter 3')).toEqual([])
  })

  it('prioriza nome exato, depois começo do nome, depois o resto', () => {
    expect(searchGames(index, 'hades').map((p) => p.name)).toEqual(['Hades', 'Hades II', 'The House of Hades'])
  })

  it('ignora acentos e maiúsculas na busca', () => {
    expect(searchGames(index, 'COUNTER-STRIKE').map((p) => p.key)).toEqual(['counter strike 2'])
  })

  it('devolve vazio para busca vazia e respeita o limite', () => {
    expect(searchGames(index, '   ')).toEqual([])
    expect(searchGames(index, 'hades', 1)).toHaveLength(1)
  })
})

describe('buildIndex', () => {
  it('junta dados de fontes diferentes pela chave do jogo', () => {
    const data = {
      deals: {
        updatedAt: '',
        stores: [],
        free: [],
        deals: [
          { id: 'steam-1', key: 'hades ii', title: 'Hades II', store: 'steam', price: 50, originalPrice: 100, discount: 50, currency: 'BRL', url: 'https://s' },
          { id: 'cs-1', key: 'hades ii', title: 'Hades II', store: 'gog', price: 9, originalPrice: 30, discount: 70, currency: 'USD', url: 'https://g' },
        ],
      },
      trending: {
        updatedAt: '',
        configured: { twitch: false, youtube: false, igdb: false },
        twitch: [],
        youtube: [],
        steamTopSellers: [],
        psTopSellers: [{ key: 'hades ii', name: 'Hades II', rank: 3, url: 'https://store.playstation.com/x' }],
        xboxPopular: [],
        hype: [],
      },
    } as unknown as Partial<Datasets>
    const game = buildIndex(data).get('hades ii')!
    expect(game.deals.map((d) => d.store)).toEqual(['steam', 'gog']) // reais antes de dólares
    expect(game.charts).toEqual([{ label: 'Mais vendidos · PS5', rank: 3, url: 'https://store.playstation.com/x' }])
  })
})
