import { describe, expect, it } from 'vitest'
import type { Deal } from '../../../src/types.ts'
import { STORE_SEARCH, fixDealUrl } from './cheapshark.ts'

const deal = (over: Partial<Deal> = {}): Deal => ({
  id: 'cs-1',
  key: 'owlboy',
  title: 'Owlboy™',
  store: 'humble',
  price: 1.99,
  originalPrice: 19.99,
  discount: 90,
  currency: 'USD',
  url: 'https://www.cheapshark.com/redirect?dealID=abc%3D',
  ...over,
})

describe('fixDealUrl', () => {
  it('troca o redirect do CheapShark pela busca da própria loja', () => {
    const fixed = fixDealUrl(deal())
    expect(fixed.url).toBe('https://www.humblebundle.com/store/search?search=Owlboy')
    expect(fixed.linkType).toBe('search')
  })

  it('não mexe em links que já apontam para a loja', () => {
    const d = deal({ url: 'https://www.gog.com/en/game/owlboy', linkType: 'product' })
    expect(fixDealUrl(d)).toBe(d)
  })

  it('mantém o link quando a loja não tem busca conhecida', () => {
    const d = deal({ store: 'gamesload' })
    expect(fixDealUrl(d).url).toBe(d.url)
  })
})

describe('STORE_SEARCH', () => {
  it('codifica o título para a URL', () => {
    expect(STORE_SEARCH.fanatical!('Disco Elysium - The Final Cut')).toBe(
      'https://www.fanatical.com/en/search?search=Disco%20Elysium%20-%20The%20Final%20Cut',
    )
  })

  it('não usa o redirect do CheapShark em nenhuma loja', () => {
    for (const build of Object.values(STORE_SEARCH)) expect(build!('Jogo')).not.toContain('cheapshark.com')
  })
})
