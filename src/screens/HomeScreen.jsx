import React from 'react'
import { useApp } from '../state/store'
import { creditsLeft, isAuctionComplete } from '../state/selectors'
import { Card, Pill, Button } from '../ui/parts'
import { dateRange, formatDate, isToday, scheduleForDate } from '../lib/schedule'
import { IconTeams, IconAuction, IconCalendar, IconTrophy } from '../ui/icons'
import { Crest } from '../ui/crest'
import InstallCard from './InstallCard'

export default function HomeScreen({ onNavigate }) {
  const { state } = useApp()
  const { config, teams, players, results } = state
  const dates = dateRange(config.startDate, config.endDate)
  const computed = dates.filter((d) => results[d])
  const nextDate = dates.find((d) => !results[d]) ?? null
  const dayIndex = nextDate ? dates.indexOf(nextDate) : -1
  const pairs = nextDate && teams.length >= 2 ? scheduleForDate(teams.map((t) => t.id), nextDate, dayIndex) : []
  const auctionReady = teams.length >= 2 && players.length > 0
  const isTodayNext = nextDate && isToday(nextDate)

  // V10: una sola azione dominante, le altre come azioni rapide
  const primary = !auctionReady
    ? { id: 'setup', label: 'Prepara la lega', sub: 'squadre e giocatori' }
    : !state.auctionDone
      ? { id: 'auction', label: isAuctionComplete(state) ? 'Torna all’asta' : 'Fai l’asta', sub: 'assegna i familiari' }
      : { id: 'lineups', label: 'Schiera le formazioni', sub: `giornata ${dayIndex + 1} di ${dates.length}` }
  const quick = [
    ...(state.auctionDone ? [{ id: 'auction', label: 'Asta', Icon: IconAuction }] : []),
    { id: 'lineups', label: 'Formazioni', Icon: IconTeams },
    { id: 'matchdays', label: 'Giornate', Icon: IconCalendar },
    { id: 'standings', label: 'Classifica', Icon: IconTrophy },
  ].filter((q) => q.id !== primary.id)

  return (
    <main>
      <div className="page-head">
        <h1>{config.name || 'FantaNatale'}</h1>
        <p>
          {config.host ? `Giornate calcolate da ${config.host}` : 'Imposta chi calcola le giornate'}
          {' · '}{formatDate(config.startDate)} – {formatDate(config.endDate)}
        </p>
      </div>

      <Card title={`Prossima giornata${nextDate ? ` ${dayIndex + 1}/${dates.length}` : ''}`} actions={isTodayNext ? <Pill tone="gold">oggi</Pill> : null}>
        {!nextDate ? (
          <p className="note">Tutte le giornate sono state calcolate: la lega è finita.</p>
        ) : teams.length < 2 ? (
          <p className="note">Crea almeno due squadre nelle Impostazioni per vedere gli abbinamenti.</p>
        ) : (
          <>
            <p className="next-date">{formatDate(nextDate)}</p>
            <div>
              {pairs.map(([homeId, awayId], i) => {
                const home = teams.find((t) => t.id === homeId)
                const away = awayId ? teams.find((t) => t.id === awayId) : null
                const hIdx = teams.findIndex((t) => t.id === homeId)
                const aIdx = awayId ? teams.findIndex((t) => t.id === awayId) : -1
                return (
                  <div className="match" key={i}>
                    <span className="side"><Crest team={home} index={hIdx} size="sm" /> {home?.name ?? '—'}</span>
                    <span className="score vs">vs</span>
                    <span className="side right">{away ? (<><Crest team={away} index={aIdx} size="sm" /> {away.name}</>) : 'riposo'}</span>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </Card>

      <Button variant="primary" size="big" className="primary-cta" onClick={() => onNavigate(primary.id)}>
        {primary.label}
      </Button>

      <div className="quick-grid">
        {quick.map(({ id, label, Icon }) => (
          <button key={id} type="button" className="quick-btn" onClick={() => onNavigate(id)}>
            <Icon />
            <span className="q-label">{label}</span>
          </button>
        ))}
      </div>

      {computed.length > 0 && (
        <Card title="Stato della lega">
          <p className="note">
            {computed.length} {computed.length === 1 ? 'giornata calcolata' : 'giornate calcolate'} su {dates.length}
            {players.length ? ` · ${players.length} giocatori in giro` : ''}
          </p>
        </Card>
      )}

      {!auctionReady && (
        <Card title="Da fare per iniziare">
          <p className="note">
            {teams.length < 2 ? 'Crea le squadre' : 'Aggiungi i giocatori'} e poi fai l'asta.
            Tocca l'ingranaggio in alto a destra per le Impostazioni.
          </p>
          <div className="btn-row">
            <Button onClick={() => onNavigate('setup')}>Apri Impostazioni</Button>
          </div>
        </Card>
      )}

      {creditsSummary(state)}

      <InstallCard />
    </main>
  )
}

function creditsSummary(state) {
  if (!state.auctionDone || state.teams.length === 0) return null
  const rows = state.teams.map((t) => ({ name: t.name, left: creditsLeft(state, t) }))
  return (
    <Card title="Crediti rimasti">
      <div className="team-credits">
        {rows.map((r) => (
          <div className="team-card" key={r.name}>
            <div className="name">{r.name}</div>
            <div className="credits">{r.left}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}
