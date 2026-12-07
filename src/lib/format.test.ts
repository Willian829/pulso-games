import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanName, daysUntil, fmtMoney, initials, plural, relativeDays } from './format'

describe('cleanName', () => {
  it('remove símbolos de marca e espaços extras', () => {
    expect(cleanName('Apex Legends™')).toBe('Apex Legends')
    expect(cleanName('Call of Duty®: Modern Warfare® 4')).toBe('Call of Duty: Modern Warfare 4')
  })
})

describe('initials', () => {
  it('usa as duas primeiras letras de um nome de uma palavra', () => {
    expect(initials('Fortnite')).toBe('FO')
  })

  it('usa a inicial das duas primeiras palavras', () => {
    expect(initials('Donkey Kong Bananza')).toBe('DK')
    expect(initials('Battlefield 6')).toBe('B6')
  })

  it('devolve "?" sem letras', () => {
    expect(initials('™ —')).toBe('?')
  })
})

describe('fmtMoney', () => {
  it('mostra "Grátis" para preço zero', () => {
    expect(fmtMoney(0)).toBe('Grátis')
  })

  it('formata reais e dólares em pt-BR', () => {
    expect(fmtMoney(12.5, 'BRL')).toMatch(/^R\$\s12,50$/)
    expect(fmtMoney(1234.56, 'BRL')).toMatch(/^R\$\s1\.234,56$/)
    expect(fmtMoney(7.49, 'USD')).toMatch(/^US\$\s7,49$/)
  })
})

describe('plural', () => {
  it('escolhe singular ou plural', () => {
    expect(plural(1, 'jogo', 'jogos')).toBe('1 jogo')
    expect(plural(1200, 'jogo', 'jogos')).toBe('1.200 jogos')
  })
})

describe('datas relativas', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 4, 15, 30)) // 4 nov 2026, 15h30 (hora local)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('conta dias de calendário até uma data AAAA-MM-DD', () => {
    expect(daysUntil('2026-11-04')).toBe(0)
    expect(daysUntil('2026-11-19')).toBe(15)
    expect(daysUntil('2026-11-01')).toBe(-3)
  })

  it('descreve a distância em português', () => {
    expect(relativeDays('2026-11-04')).toBe('hoje')
    expect(relativeDays('2026-11-05')).toBe('amanhã')
    expect(relativeDays('2026-11-03')).toBe('ontem')
    expect(relativeDays('2026-11-19')).toBe('em 15 dias')
    expect(relativeDays('2026-10-25')).toBe('há 10 dias')
    expect(relativeDays('2027-02-23')).toBe('em 4 meses')
    expect(relativeDays('2028-11-04')).toBe('em 2 anos')
  })
})
