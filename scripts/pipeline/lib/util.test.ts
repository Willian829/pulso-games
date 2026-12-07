import { describe, expect, it } from 'vitest'
import { gameKey, parsePrice, similarity, slugify } from './util.ts'

describe('gameKey', () => {
  it('remove sufixos de edição', () => {
    expect(gameKey('Cyberpunk 2077: Ultimate Edition')).toBe('cyberpunk 2077')
    expect(gameKey('Grand Theft Auto VI: Ultimate Edition')).toBe('grand theft auto vi')
    expect(gameKey('Tropico 7 - Deluxe Edition')).toBe('tropico 7')
    expect(gameKey('Call of Duty®: Modern Warfare® 4 - Edição Cofre (Windows)')).toBe('call of duty modern warfare 4')
  })

  it('ignora ™, ® e © (sem virar "tm")', () => {
    expect(gameKey('EA SPORTS™ FC 27')).toBe('ea sports fc 27')
    expect(gameKey('EA SPORTS™ FC 27')).toBe(gameKey('EA Sports FC 27'))
    expect(gameKey('Apex Legends™')).toBe('apex legends')
  })

  it('entende o prefixo de edição da Xbox Store', () => {
    expect(gameKey('Edição Ultimate do EA SPORTS FC™ 27 para XBOX One e XBOX Series X|S')).toBe('ea sports fc 27')
  })

  it('remove plataformas do nome', () => {
    expect(gameKey('Resident Evil 4 PS4 e PS5')).toBe('resident evil 4')
    expect(gameKey("No Man's Sky PS4 & PS5")).toBe('no mans sky')
    expect(gameKey('Grand Theft Auto V (PlayStation®5)')).not.toContain('playstation 5')
  })

  it('tira acentos, apóstrofos e pontuação', () => {
    expect(gameKey('Pokémon Legends: Z-A')).toBe('pokemon legends z a')
    expect(gameKey("Baldur's Gate 3")).toBe('baldurs gate 3')
    expect(gameKey('Ghost of Yōtei')).toBe('ghost of yotei')
  })

  it('nunca devolve chave vazia, nem para um nome que é só "sufixo"', () => {
    expect(gameKey('Bundle')).toBe('bundle')
    expect(gameKey('Pacote')).toBe('pacote')
  })

  it('mantém números romanos e sequências distintas', () => {
    expect(gameKey('Hades II')).toBe('hades ii')
    expect(gameKey('Hades')).not.toBe(gameKey('Hades II'))
  })
})

describe('slugify', () => {
  it('gera um slug a partir da chave', () => {
    expect(slugify('Clair Obscur: Expedition 33')).toBe('clair-obscur-expedition-33')
  })
})

describe('similarity', () => {
  it('é 1 para nomes com a mesma chave', () => {
    expect(similarity('Hollow Knight: Silksong', 'Hollow Knight Silksong')).toBe(1)
  })

  it('fica abaixo do limite de correspondência (0,86) para jogos diferentes da mesma série', () => {
    expect(similarity('Hades', 'Hades II')).toBeLessThan(0.86)
  })

  it('é 0 para nomes sem nada em comum', () => {
    expect(similarity('Portal', 'Doom')).toBe(0)
  })
})

describe('parsePrice', () => {
  it('lê o formato brasileiro', () => {
    expect(parsePrice('R$1.234,56')).toBe(1234.56)
    expect(parsePrice('R$ 74,95')).toBe(74.95)
    expect(parsePrice('12,99')).toBe(12.99)
  })

  it('lê o formato americano', () => {
    expect(parsePrice('$12.99')).toBe(12.99)
  })

  it('devolve 0 para vazio e repassa números', () => {
    expect(parsePrice('')).toBe(0)
    expect(parsePrice(null)).toBe(0)
    expect(parsePrice(undefined)).toBe(0)
    expect(parsePrice(7)).toBe(7)
  })
})
