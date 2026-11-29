import React, { useEffect, useMemo } from 'react'
import { useApp } from '../state/store'
import { standings, playerStats } from '../state/selectors'
import { formatDate } from '../lib/schedule'
import { pullState, syncEndpoint } from '../lib/sync'

// Schermata per la televisione di casa (o qualunque grande schermo):
// solo classifica, voti e media dei giocatori, aggiornata da sola ogni pochi secondi.
// Si apre con il link «Copia il link per la TV» che si trova nelle Impostazioni
// del telefono dell'organizzatore: contiene già indirizzo e nome della stanza.
export default function TvScreen() {
  const { state, update, replaceState, syncStatus } = useApp()

  // Primo avvio: prende stanza e indirizzo dalla stringa della pagina
  // (una volta sola: poi restano salvati in questo schermo) e scarica
  // subito la lega remota: la rev locale di questo schermo è sempre più
  // recente di quella remota, quindi il polling da solo non basterebbe.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const url = (params.get('url') ?? '').trim()
    const room = (params.get('room') ?? '').trim()
    if (!url || !room) return
    let cancelled = false
    ;(async () => {
      if (state.net.url !== url || state.net.room !== room || !state.net.enabled) {
        update((s) => ({ ...s, net: { ...s.net, url, room, enabled: true, role: 'guest' } }))
      }
      try {
        const remote = await pullState({ url, room })
        if (!cancelled && remote) replaceState(remote)
      } catch {
        /* il polling riprova da solo tra poco */
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const connected = state.net.enabled && Boolean(syncEndpoint(state.net))
  const { rows, computed } = useMemo(() => standings(state), [state])
  const players = useMemo(() => playerStats(state), [state])
  const lastDay = computed[computed.length - 1] ?? null

  if (!connected) {
    return (
      <div className="tv">
        <div className="tv-welcome">
          <h1>{state.config.name || 'FantaNatale'}</h1>
          <p>Per mostrare la lega su questo schermo: apri il link «per la TV»</p>
          <p>che trovi nelle Impostazioni del telefono dell'organizzatore.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="tv">
      <header className="tv-head">
        <h1>{state.config.name || 'FantaNatale'}</h1>
        <p>
          {syncStatus?.error
            ? 'ultimo aggiornamento non riuscito, riprovo da solo…'
            : `aggiornata · ${computed.length} ${computed.length === 1 ? 'giornata calcolata' : 'giornate calcolate'}`}
        </p>
      </header>

      <div className="tv-grid">
        <section className="tv-panel" aria-label="Classifica">
          <h2>Classifica</h2>
          {rows.length < 2 ? (
            <p className="tv-empty">La classifica compare quando l'organizzatore crea le squadre.</p>
          ) : computed.length === 0 ? (
            <p className="tv-empty">In attesa della prima giornata…</p>
          ) : (
            <table className="table tv-table">
              <thead>
                <tr>
                  <th>Pos.</th>
                  <th>Squadra</th>
                  <th className="num">Giocate</th>
                  <th className="num">Punti</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.team.id} className={i === 0 ? 'row-first' : ''}>
                    <td><span className={`pos-badge ${i === 0 ? 'first' : ''}`}>{r.position}</span></td>
                    <td><strong>{r.team.name}</strong></td>
                    <td className="num">{r.played}</td>
                    <td className="num"><strong>{r.points}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="tv-panel" aria-label="Voti e media dei giocatori">
          <h2>Voti e media</h2>
          {players.length === 0 ? (
            <p className="tv-empty">I voti compaiono dopo il primo calcolo della giornata.</p>
          ) : (
            <table className="table tv-table">
              <thead>
                <tr>
                  <th>Giocatore</th>
                  <th className="num">Presenze</th>
                  <th className="num">Media voto</th>
                  <th className="num">Punti</th>
                </tr>
              </thead>
              <tbody>
                {players.map((p, i) => (
                  <tr key={p.id} className={i === 0 ? 'row-first' : ''}>
                    <td><strong>{p.name}</strong></td>
                    <td className="num">{p.played}</td>
                    <td className="num"><strong>{p.average.toFixed(1)}</strong></td>
                    <td className="num">{p.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {lastDay && (
        <section className="tv-panel tv-last" aria-label="Risultati dell'ultima giornata">
          <h2>Ultima giornata: {formatDate(lastDay)}</h2>
          <div className="tv-matches">
            {state.teams
              .slice()
              .sort((a, b) => (state.results[lastDay].details[b.id]?.total ?? 0) - (state.results[lastDay].details[a.id]?.total ?? 0))
              .map((t) => (
                <span className="tv-score" key={t.id}>
                  <strong>{t.name}</strong> {state.results[lastDay].details[t.id]?.total ?? 0}
                </span>
              ))}
          </div>
        </section>
      )}
    </div>
  )
}
