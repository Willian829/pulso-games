import { describe, expect, it } from 'vitest'
import { normalizePlatforms, parseAwardTables } from './wikipedia.ts'

// Trechos reduzidos do formato real das páginas da Wikipedia em inglês.
const TGA = `== Winners and nominees ==
=== Awards ===
==== Media ====
{| class=wikitable
|-
! style="background:#eedd82" | [[The Game Award for Game of the Year|Game of the Year]]
! style="background:#eedd82" | {{color|black|Best Game Direction}}
|-
| valign="top" |
* '''''[[Clair Obscur: Expedition&nbsp;33]]'' – [[Sandfall Interactive]]&nbsp;/ [[Kepler Interactive]]'''{{double-dagger}}
** ''[[Death Stranding&nbsp;2: On the Beach]]'' – [[Kojima Productions]]
** ''[[Hades&nbsp;II]]'' – [[Supergiant Games]]
| valign="top" |
* '''''[[Clair Obscur: Expedition&nbsp;33]]'' – [[Sandfall Interactive]]'''{{double-dagger}}
** ''[[Ghost of Yōtei]]'' – [[Sucker Punch Productions]]
|}
==== Esports and creators ====
{| class=wikitable
|-
! {{color|black|Content Creator of the Year}}
|-
| valign="top" |
* '''[[MoistCr1TiKaL]]'''{{double-dagger}}
** Caedrel
|}
== References ==`

const DICE = `== Winners and nominees ==
=== Craft awards ===
{| class="wikitable"
| valign="top" width="50%" |
{{Award category|#EEDD82|[[D.I.C.E. Award for Outstanding Achievement in Game Design|Outstanding Achievement in Game Design]]}}
*'''''[[Blue Prince]]'' (Dogubomb, [[Raw Fury]]) — Tonda Ros'''{{double-dagger}}
**''[[ARC Raiders]]'' ([[Embark Studios]]) — Virgil Watkins
|}`

const ANTES_DA_CERIMONIA = `== Nominees ==
{| class=wikitable
! Game of the Year
|-
|
* ''[[Game A]]'' – Studio A
* ''[[Game B]]'' – Studio B
|}`

describe('parseAwardTables', () => {
  it('lê categorias do cabeçalho da tabela (formato da TGA)', () => {
    const cats = parseAwardTables(TGA)
    expect(cats.map((c) => c.name)).toEqual(['Game of the Year', 'Best Game Direction', 'Content Creator of the Year'])
  })

  it('marca o vencedor pelo ‡ e separa jogo e créditos', () => {
    const [goty] = parseAwardTables(TGA)
    expect(goty.nominees).toHaveLength(3)
    expect(goty.nominees[0]).toEqual({
      title: 'Clair Obscur: Expedition 33',
      credit: 'Sandfall Interactive / Kepler Interactive',
      winner: true,
      key: 'clair obscur expedition 33',
    })
    expect(goty.nominees.slice(1).every((n) => !n.winner)).toBe(true)
  })

  it('associa cada tabela ao grupo (subtítulo) da página', () => {
    const cats = parseAwardTables(TGA)
    expect(cats[0].group).toBe('Media')
    expect(cats[2].group).toBe('Esports and creators')
  })

  it('lê o nome da categoria de dentro da célula (formato do D.I.C.E. e do BAFTA)', () => {
    const [cat] = parseAwardTables(DICE)
    expect(cat.name).toBe('Outstanding Achievement in Game Design')
    expect(cat.nominees.map((n) => [n.title, n.winner])).toEqual([
      ['Blue Prince', true],
      ['ARC Raiders', false],
    ])
    expect(cat.nominees[0].credit).toBe('Dogubomb, Raw Fury — Tonda Ros')
  })

  it('não inventa vencedor quando só há indicados', () => {
    const [cat] = parseAwardTables(ANTES_DA_CERIMONIA)
    expect(cat.nominees.map((n) => n.title)).toEqual(['Game A', 'Game B'])
    expect(cat.nominees.some((n) => n.winner)).toBe(false)
  })
})

describe('normalizePlatforms', () => {
  it('traduz as siglas da Wikipedia', () => {
    expect(normalizePlatforms('WIN, PS5, XBX/S, NS2, DROID')).toEqual(['PC', 'PS5', 'Switch 2', 'Android', 'Xbox Series'])
  })

  it('remove duplicatas', () => {
    expect(normalizePlatforms('WIN, WIN, OSX')).toEqual(['PC', 'Mac'])
  })
})
