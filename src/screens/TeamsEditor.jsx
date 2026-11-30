import { useState } from 'react'
import { useApp, newId } from '../state/store'
import { Button, Card, TextInput, Empty } from '../ui/parts'
import { useDialog } from '../ui/dialog'
import BottomSheet from '../ui/sheet'
import { Crest, TEAM_COLORS } from '../ui/crest'

// Nome predefinito libero: "Squadra 1", "Squadra 2"… senza duplicati (B7)
export function freeTeamName(teams) {
  const used = new Set(teams.map((t) => t.name.trim().toLowerCase()))
  for (let n = 1; n < 100; n++) {
    const name = `Squadra ${n}`
    if (!used.has(name.toLowerCase())) return name
  }
  return `Squadra ${Date.now()}`
}

export default function TeamsEditor() {
  const { state, update } = useApp()
  const dialog = useDialog()
  const [sheet, setSheet] = useState(null)
  const hasResults = Object.keys(state.results).length > 0

  // Salva i colori della divisa della squadra
  const setColor = (id, colors) => update((s) => ({
    ...s,
    teams: s.teams.map((t) => (t.id === id ? { ...t, color1: colors.c1, color2: colors.c2, pattern: colors.pattern } : t)),
  }))

  const addTeam = async () => {
    if (hasResults) {
      const ok = await dialog.confirm(
        'Ci sono giornate già calcolate: aggiungendo una squadra gli accoppiamenti cambiano. Continuare?',
        { danger: true, confirmLabel: 'Aggiungi comunque' },
      )
      if (!ok) return
    }
    update((s) => ({ ...s, teams: [...s.teams, { id: newId(), name: freeTeamName(s.teams), spent: 0 }] }))
  }

  const rename = (id, value) => {
    const clean = value.trim()
    if (!clean) {
      dialog.alert('Il nome della squadra non può restare vuoto.')
      return
    }
    if (state.teams.some((t) => t.id !== id && t.name.trim().toLowerCase() === clean.toLowerCase())) {
      dialog.alert('Esiste già una squadra con questo nome.')
      return
    }
    update((s) => ({ ...s, teams: s.teams.map((t) => (t.id === id ? { ...t, name: clean } : t)) }))
  }

  const remove = async (id) => {
    const team = state.teams.find((t) => t.id === id)
    if (!team) return
    const ok = await dialog.confirm(
      `Rimuovere ${team.name}? I suoi giocatori tornano liberi e gli accoppiamenti già calcolati possono cambiare.`,
      { danger: true, confirmLabel: 'Rimuovi' },
    )
    if (!ok) return
    update((s) => ({
      ...s,
      teams: s.teams.filter((t) => t.id !== id),
      players: s.players.map((p) => (p.teamId === id ? { ...p, teamId: null, price: undefined } : p)),
      lineups: Object.fromEntries(Object.entries(s.lineups).map(([day, per]) => [day, Object.fromEntries(Object.entries(per).filter(([tid]) => tid !== id))])),
      auctionLot: s.auctionLot && (s.auctionLot.bidderId === id || s.players.find((p) => p.id === s.auctionLot.playerId)?.teamId === id) ? null : s.auctionLot,
    }))
  }

  return (
    <Card title={`Squadre (${state.teams.length})`} actions={<Button onClick={addTeam}>Aggiungi squadra</Button>}>
      {state.teams.length === 0 && <Empty>Aggiungi almeno due squadre: i nomi li scegli tu.</Empty>}
      <div className="rows">
        {state.teams.map((t, i) => (
          <div className="row" key={t.id}>
            <Crest team={t} index={i} size="md" />
            <TextInput className="grow" value={t.name} onChange={(value) => rename(t.id, value)} aria-label={`Nome squadra`} />
            <button
              type="button"
              className="row-menu-btn"
              aria-label={`Azioni per la squadra ${t.name}`}
              aria-haspopup="dialog"
              onClick={() => setSheet({ teamId: t.id })}
            >
              ⋯
            </button>
          </div>
        ))}
      </div>
      {sheet && (
        <TeamSheet
          team={state.teams.find((t) => t.id === sheet.teamId)}
          close={() => setSheet(null)}
          onRemove={remove}
          onColor={setColor}
        />
      )}
    </Card>
  )
}

// Menu "⋯" di una squadra: colori della divisa e rimozione (V2/V10)
function TeamSheet({ team, close, onRemove, onColor }) {
  return (
    <BottomSheet title={`Divisa di ${team.name}`} onClose={close}>
      <div className="field">
        <span className="field-label">Scegli i colori</span>
        <div className="color-row">
          {TEAM_COLORS.map((c) => {
            const active = (team.color1 || '') === c.c1 && (team.color2 || '') === c.c2
            return (
              <button
                key={`${c.c1}-${c.c2}-${c.pattern}`}
                type="button"
                className="color-swatch"
                style={{ background: `linear-gradient(135deg, ${c.c1} 55%, ${c.c2} 55%)` }}
                aria-pressed={active}
                aria-label={`Divisa ${c.c1} con ${c.c2}`}
                onClick={() => onColor(team.id, c)}
              />
            )
          })}
        </div>
      </div>
      <Button variant="danger" onClick={async () => { close(); await onRemove(team.id) }}>
        Rimuovi squadra
      </Button>
      <Button variant="ghost" onClick={close}>Chiudi</Button>
    </BottomSheet>
  )
}
