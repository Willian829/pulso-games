import { describe, expect, it } from 'vitest'
import { firstItalic, firstLink, parseTables, plain } from './wikitext.ts'

describe('plain', () => {
  it('converte links, refs, negrito e itálico em texto', () => {
    expect(plain("''[[Clair Obscur: Expedition&nbsp;33]]'' – [[Sandfall Interactive]]<ref>fonte</ref>{{double-dagger}}")).toBe(
      'Clair Obscur: Expedition 33 – Sandfall Interactive',
    )
  })

  it('usa o texto exibido de links com rótulo', () => {
    expect(plain('[[Windows|WIN]], [[PS5]]')).toBe('WIN, PS5')
  })

  it('expande os templates usados nas listas', () => {
    expect(plain("{{sort|Alighieri|''[[Divine Comedy|The Alighieri Circle]]''}}")).toBe('The Alighieri Circle')
    expect(plain('{{color|black|Best Game Direction}}')).toBe('Best Game Direction')
    expect(plain('{{Unknown}}')).toBe('')
    expect(plain('Jogo{{efn|nota de rodapé}}')).toBe('Jogo')
  })

  it('lida com templates aninhados', () => {
    expect(plain('{{nowrap|{{sort|b|Texto}}}}')).toBe('Texto')
  })
})

describe('firstItalic', () => {
  it('pega o primeiro trecho em itálico, sem o travessão que vier junto', () => {
    expect(firstItalic("''[[ARC Raiders]] –'' [[Embark Studios]]")).toBe('ARC Raiders')
  })

  it('devolve null quando não há itálico', () => {
    expect(firstItalic('texto comum')).toBeNull()
  })
})

describe('firstLink', () => {
  it('devolve o alvo do link, não o rótulo', () => {
    expect(firstLink("''[[Dispatch (video game)|Dispatch]]''")).toBe('Dispatch (video game)')
  })

  it('ignora links de arquivo e devolve null sem link', () => {
    expect(firstLink('[[File:Capa.jpg|thumb]]')).toBeNull()
    expect(firstLink('nada aqui')).toBeNull()
  })
})

describe('parseTables', () => {
  const wikitext = `{| class="wikitable"
! Data !! Título !! Plataforma
|-
| rowspan="2" | November 19
| ''[[Grand Theft Auto VI]]''
| PS5, XBX/S
|-
| ''Outro Jogo''
| WIN
|-
| colspan="2" | Sem data
| NS2
|}`

  it('reconhece a linha de cabeçalho', () => {
    const [table] = parseTables(wikitext)
    expect(table.rows[0].every((c) => c.header)).toBe(true)
    expect(table.rows[0].map((c) => c.text)).toEqual(['Data', 'Título', 'Plataforma'])
  })

  it('repete células com rowspan nas linhas seguintes', () => {
    const [table] = parseTables(wikitext)
    expect(table.rows[1].map((c) => c.text)).toEqual(['November 19', 'Grand Theft Auto VI', 'PS5, XBX/S'])
    expect(table.rows[2].map((c) => c.text)).toEqual(['November 19', 'Outro Jogo', 'WIN'])
  })

  it('espalha células com colspan pelas colunas cobertas', () => {
    const [table] = parseTables(wikitext)
    expect(table.rows[3].map((c) => c.text)).toEqual(['Sem data', 'Sem data', 'NS2'])
  })

  it('guarda o wikitext original da célula (para achar links)', () => {
    const [table] = parseTables(wikitext)
    expect(firstLink(table.rows[1][1].raw)).toBe('Grand Theft Auto VI')
  })
})
