import { dateRange } from '../lib/schedule'

export function creditsLeft(state, team) {
  return state.config.budget - (team?.spent ?? 0)
}

export function playersOfTeam(state, teamId) {
  return state.players.filter((p) => p.teamId === teamId)
}

export function rosterSize(state) {
  return Math.max(state.config.formationSize, state.config.rosterSize ?? state.config.formationSize)
}

export function isAuctionComplete(state) {
  const { players, teams, auctionDone } = state
  if (auctionDone) return true
  if (players.length === 0) return false
  const free = players.filter((p) => !p.teamId).length
  if (free === 0) return true
  const size = rosterSize(state)
  return teams.every((t) => playersOfTeam(state, t.id).length >= size)
}

// Classifica a punti totali con pari merito: stessa posizione per punti uguali.
// Un'unica funzione usata sia dalla schermata Classifica che dalla modalità ospite.
export function standings(state) {
  const dates = dateRange(state.config.startDate, state.config.endDate)
  const computed = dates.filter((d) => state.results[d])
  const sorted = state.teams
    .map((team) => {
      const played = computed.filter((d) => state.results[d]?.details?.[team.id])
      const points = played.reduce((sum, d) => sum + (state.results[d].details[team.id]?.total ?? 0), 0)
      return { team, played: played.length, points }
    })
    .sort((a, b) => b.points - a.points || a.team.name.localeCompare(b.team.name, 'it'))
  const rows = sorted.map((row) => {
    const first = sorted.findIndex((r) => r.points === row.points)
    return { ...row, position: first + 1 }
  })
  return { rows, computed }
}

// V9: la prima posizione si evidenzia solo se è davvero staccata e sopra zero.
// Restituisce l'id della squadra capolista "meritata", o null.
export function leaderOf(rows) {
  if (!rows.length) return null
  const first = rows[0]
  if (first.points <= 0) return null
  if (rows.length > 1 && rows[1].points === first.points) return null
  return first.team.id
}

// Statistiche individuali dai risultati salvati: presenze, media voto (punti base)
// e punti totali con bonus. Usata dalla schermata TV.
export function playerStats(state) {
  const dates = dateRange(state.config.startDate, state.config.endDate)
  const computed = dates.filter((d) => state.results[d])
  const byPlayer = new Map()
  for (const d of computed) {
    for (const detail of Object.values(state.results[d].details ?? {})) {
      for (const p of detail.players ?? []) {
        const acc = byPlayer.get(p.playerId) ?? { name: p.name, played: 0, baseSum: 0, totalSum: 0, last: null }
        acc.played += 1
        acc.baseSum += p.base ?? 0
        acc.totalSum += p.total ?? 0
        acc.last = p.total ?? 0
        byPlayer.set(p.playerId, acc)
      }
    }
  }
  return [...byPlayer.entries()]
    .map(([id, a]) => ({
      id,
      name: a.name,
      played: a.played,
      average: a.played ? Math.round((a.baseSum / a.played) * 10) / 10 : 0,
      points: a.totalSum,
      last: a.last,
    }))
    .sort((a, b) => b.average - a.average || b.points - a.points || a.name.localeCompare(b.name, 'it'))
}
