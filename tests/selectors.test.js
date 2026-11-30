import { describe, it, expect } from 'vitest'
import { creditsLeft, playersOfTeam, isAuctionComplete, rosterSize, standings, playerStats, leaderOf } from '../src/state/selectors'

const makeState = (over = {}) => ({
  config: { budget: 100, formationSize: 2, rosterSize: 3 },
  players: [
    { id: 'p1', name: 'A', teamId: 't1' },
    { id: 'p2', name: 'B', teamId: 't1' },
    { id: 'p3', name: 'C', teamId: null },
  ],
  teams: [
    { id: 't1', name: 'Uno', spent: 30 },
    { id: 't2', name: 'Due', spent: 0 },
  ],
  auctionDone: false,
  ...over,
})

describe('creditsLeft', () => {
  it('budget meno speso', () => {
    const state = makeState()
    expect(creditsLeft(state, state.teams[0])).toBe(70)
    expect(creditsLeft(state, null)).toBe(100)
  })
})

describe('playersOfTeam', () => {
  it('filtra per squadra', () => {
    expect(playersOfTeam(makeState(), 't1')).toHaveLength(2)
  })
})

describe('rosterSize (C4)', () => {
  it('usa rosterSize se presente', () => {
    expect(rosterSize(makeState())).toBe(3)
  })
  it('senza rosterSize ricade su formationSize', () => {
    const state = makeState()
    delete state.config.rosterSize
    expect(rosterSize(state)).toBe(2)
  })
})

describe('isAuctionComplete', () => {
  it('falsa se ci sono giocatori liberi e rose incomplete', () => {
    expect(isAuctionComplete(makeState())).toBe(false)
  })
  it('vera quando tutti hanno squadra', () => {
    const state = makeState({ players: [
      { id: 'p1', name: 'A', teamId: 't1' },
      { id: 'p2', name: 'B', teamId: 't1' },
      { id: 'p3', name: 'C', teamId: 't2' },
    ] })
    expect(isAuctionComplete(state)).toBe(true)
  })
  it('vera se tutte le rose raggiungono la rosa completa', () => {
    const state = makeState({ players: [
      { id: 'p1', name: 'A', teamId: 't1' },
      { id: 'p2', name: 'B', teamId: 't1' },
      { id: 'p3', name: 'C', teamId: 't1' },
      { id: 'p4', name: 'D', teamId: 't2' },
      { id: 'p5', name: 'E', teamId: 't2' },
      { id: 'p6', name: 'F', teamId: 't2' },
    ] })
    expect(isAuctionComplete(state)).toBe(true)
  })
  it('vera se l\u2019asta è stata terminata a mano', () => {
    expect(isAuctionComplete(makeState({ auctionDone: true }))).toBe(true)
  })
})

describe('standings', () => {
  const mk = () => ({
    config: { startDate: '2026-12-24', endDate: '2026-12-25' },
    teams: [
      { id: 't1', name: 'Rossi' },
      { id: 't2', name: 'Bianchi' },
      { id: 't3', name: 'Verdi' },
    ],
    results: {
      '2026-12-24': { details: { t1: { total: 80 }, t2: { total: 90 }, t3: { total: 80 } } },
    },
  })

  it('ordina per punti decrescenti', () => {
    const { rows } = standings(mk())
    expect(rows.map((r) => r.team.name)).toEqual(['Bianchi', 'Rossi', 'Verdi'])
  })

  it('pari merito: stessa posizione per punti uguali', () => {
    const { rows } = standings(mk())
    expect(rows.find((r) => r.team.name === 'Bianchi').position).toBe(1)
    expect(rows.find((r) => r.team.name === 'Rossi').position).toBe(2)
    expect(rows.find((r) => r.team.name === 'Verdi').position).toBe(2)
  })

  it('somma solo le giornate calcolate', () => {
    const s = mk()
    s.results['2026-12-25'] = { details: { t1: { total: 50 } } }
    const { rows, computed } = standings(s)
    expect(computed).toHaveLength(2)
    expect(rows.find((r) => r.team.name === 'Rossi').points).toBe(130)
    expect(rows.find((r) => r.team.name === 'Rossi').played).toBe(2)
    expect(rows.find((r) => r.team.name === 'Bianchi').played).toBe(1)
  })
})

describe('playerStats', () => {
  const mk = () => ({
    config: { startDate: '2026-12-24', endDate: '2026-12-26' },
    teams: [{ id: 't1', name: 'Rossi' }],
    players: [],
    results: {
      '2026-12-24': { details: { t1: { players: [
        { playerId: 'p1', name: 'Papà', base: 70, ev: [], total: 80 },
        { playerId: 'p2', name: 'Mamma', base: 60, ev: [{ points: 5 }], total: 65 },
      ] } } },
      '2026-12-25': { details: { t1: { players: [
        { playerId: 'p1', name: 'Papà', base: 74, ev: [], total: 74 },
      ] } } },
      // il 26 non è calcolato: non deve contare
    },
  })

  it('calcola presenze, media voto e punti totali', () => {
    const stats = playerStats(mk())
    expect(stats).toHaveLength(2)
    const papa = stats.find((s) => s.name === 'Papà')
    expect(papa.played).toBe(2)
    expect(papa.average).toBe(72)
    expect(papa.points).toBe(154)
    const mamma = stats.find((s) => s.name === 'Mamma')
    expect(mamma.played).toBe(1)
    expect(mamma.average).toBe(60)
    expect(mamma.points).toBe(65)
  })

  it('ordina per media voto decrescente', () => {
    const stats = playerStats(mk())
    expect(stats[0].name).toBe('Papà')
  })
})

describe('leaderOf (V9)', () => {
  const mkRows = (pairs) => pairs.map(([id, name, points]) => ({ team: { id, name }, points }))

  it('null con tutti a 0 punti', () => {
    expect(leaderOf(mkRows([['a', 'Uno', 0], ['b', 'Due', 0]]))).toBeNull()
  })
  it('null in caso di parità in testa', () => {
    expect(leaderOf(mkRows([['a', 'Uno', 50], ['b', 'Due', 50], ['c', 'Tre', 10]]))).toBeNull()
  })
  it("restituisce il capolista quando è davvero staccato", () => {
    expect(leaderOf(mkRows([['a', 'Uno', 50], ['b', 'Due', 30]]))).toBe('a')
  })
  it('null con lista vuota', () => {
    expect(leaderOf([])).toBeNull()
  })
})
