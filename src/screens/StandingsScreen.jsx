import React from 'react'
import { useApp } from '../state/store'
import { standings, leaderOf } from '../state/selectors'
import { Card, Empty, PageTitle } from '../ui/parts'
import { formatDate } from '../lib/schedule'
import { Crest } from '../ui/crest'

export default function StandingsScreen() {
  const { state } = useApp()
  const { teams } = state
  const { rows, computed } = standings(state)

  if (teams.length < 2) {
    return (
      <main>
        <PageTitle title="Classifica" />
        <Card><Empty>La classifica compare quando ci sono almeno due squadre.</Empty></Card>
      </main>
    )
  }

  return (
    <main>
      <PageTitle title="Classifica" subtitle={`${computed.length} giornate calcolate`} />

      <Card title="Punti totali">
        {computed.length === 0 ? (
          <Empty>Nessuna giornata calcolata: vai a Giornate e premi «Calcola giornata».</Empty>
        ) : (
          <>
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th className="sticky-col">Pos</th>
                    <th className="col-squadra">Squadra</th>
                    <th className="num">G</th>
                    <th className="num">Pt</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const isLeader = leaderOf(rows) === r.team.id
                    const tIndex = teams.findIndex((t) => t.id === r.team.id)
                    return (
                      <tr key={r.team.id} className={isLeader ? 'row-first' : ''}>
                        <td className="sticky-col"><span className={`pos-badge ${isLeader ? 'first' : ''}`}>{r.position}</span></td>
                        <td className="col-squadra">
                          <span className="cell-squadra">
                            <Crest team={r.team} index={tIndex} size="sm" />
                            <span className="team-name" title={r.team.name}>{r.team.name}</span>
                          </span>
                        </td>
                        <td className="num">{r.played}</td>
                        <td className="num"><strong>{r.points}</strong></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="note">
              Regolamento: vince chi totalizza più punti nell'intero periodo. Le sfide del giorno mostrano
              chi supera chi, ma la classifica conta solo i punti. Chi riposa schiera comunque la formazione
              e prende i suoi punti. A pari merito la posizione è la stessa.
            </p>
          </>
        )}
      </Card>

      {computed.length > 0 && (
        <Card title="Risultati di ogni giornata">
          <div className="rows">
            {computed.map((d) => (
              <div className="row" key={d}>
                <strong className="index">{formatDate(d)}</strong>
                <span className="grow">
                  {teams
                    .slice()
                    .sort((a, b) => (state.results[d].details[b.id]?.total ?? 0) - (state.results[d].details[a.id]?.total ?? 0))
                    .map((t) => `${t.name} ${state.results[d].details[t.id]?.total ?? 0}`)
                    .join(' · ')}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </main>
  )
}
