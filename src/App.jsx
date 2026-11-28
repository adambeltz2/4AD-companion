import { useState } from 'react'
import PartyPanel from './components/PartyPanel.jsx'
import RoomDraw from './components/RoomDraw.jsx'
import CombatView from './components/CombatView.jsx'
import { createStartingParty } from './data/classes.js'
import { goblinAmbushEncounter, sleepingGoblinEncounter } from './data/monsters.js'
import { resolveSimpleRoom, resolveSneakPast } from './engine/rooms.js'
import { isLiving } from './engine/combat.js'

const PHASES = {
  ROOM_DRAW: 'room_draw',
  ROOM_RESULT: 'room_result',
  SLEEPING_CHOICE: 'sleeping_choice',
  COMBAT: 'combat',
  GAME_OVER: 'game_over',
}

function App() {
  const [party, setParty] = useState(() => createStartingParty())
  const [phase, setPhase] = useState(PHASES.ROOM_DRAW)
  const [combatEnemies, setCombatEnemies] = useState(null)
  const [narration, setNarration] = useState('')
  const [roomsCleared, setRoomsCleared] = useState(0)

  function handleRoomDrawn(room) {
    if (room.type === 'ambush') {
      setCombatEnemies(goblinAmbushEncounter())
      setPhase(PHASES.COMBAT)
    } else if (room.type === 'sleeping_beast') {
      setPhase(PHASES.SLEEPING_CHOICE)
    } else {
      const result = resolveSimpleRoom(room, party)
      setParty(result.party)
      setNarration(result.narration)
      setPhase(PHASES.ROOM_RESULT)
    }
  }

  function handleSneakPast() {
    const result = resolveSneakPast(party)
    setParty(result.party)
    setNarration(result.narration)
    setPhase(PHASES.ROOM_RESULT)
  }

  function handleAttackSleeper() {
    setCombatEnemies(sleepingGoblinEncounter())
    setPhase(PHASES.COMBAT)
  }

  function finishRoom() {
    setRoomsCleared((n) => n + 1)
    setNarration('')
    setCombatEnemies(null)
    setPhase(PHASES.ROOM_DRAW)
  }

  function handleCombatResolved(outcome) {
    if (outcome === 'victory') {
      finishRoom()
    } else {
      setPhase(PHASES.GAME_OVER)
    }
  }

  function restart() {
    setParty(createStartingParty())
    setCombatEnemies(null)
    setNarration('')
    setRoomsCleared(0)
    setPhase(PHASES.ROOM_DRAW)
  }

  const partyWiped = party.every((h) => !isLiving(h))

  return (
    <div className="min-h-screen parchment-bg text-ink-700 font-serif">
      <header className="px-6 pt-8 pb-5 text-center">
        <h1 className="font-heading text-2xl md:text-3xl tracking-wide text-ink-700">Four Against Darkness</h1>
        <p className="mt-1 italic text-ink-500">A Web Companion for the Tabletop Adventure</p>
        <div className="fantasy-divider mt-5 max-w-md mx-auto" role="presentation">
          <span className="fantasy-divider-mark">⚜</span>
        </div>
      </header>

      <main className="px-6 pb-10 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between text-sm text-ink-500">
          <span>
            Rooms Explored: <span className="tabular-nums font-semibold text-ink-700">{roomsCleared}</span>
          </span>
        </div>

        <PartyPanel party={party} />

        {phase === PHASES.ROOM_DRAW && !partyWiped && <RoomDraw onRoomDrawn={handleRoomDrawn} />}

        {phase === PHASES.ROOM_RESULT && (
          <div className="fantasy-panel p-5 space-y-4">
            <p className="leading-relaxed">{narration}</p>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={finishRoom}
                className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
              >
                Continue Deeper
              </button>
            </div>
          </div>
        )}

        {phase === PHASES.SLEEPING_CHOICE && (
          <div className="fantasy-panel p-5 space-y-4">
            <p className="leading-relaxed">
              A lone goblin dozes against the far wall, unaware you're there. You could slip past, or strike while it
              sleeps.
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={handleSneakPast}
                className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
              >
                Sneak Past
              </button>
              <button
                type="button"
                onClick={handleAttackSleeper}
                className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-amber-700 !border-amber-600 hover:bg-parchment-200"
              >
                Attack It
              </button>
            </div>
          </div>
        )}

        {phase === PHASES.COMBAT && combatEnemies && (
          <CombatView
            party={party}
            enemies={combatEnemies}
            onPartyChange={setParty}
            onResolved={handleCombatResolved}
          />
        )}

        {phase === PHASES.GAME_OVER && (
          <div className="fantasy-panel p-6 text-center space-y-4">
            <h2 className="font-heading text-xl text-seal">The Party Has Fallen</h2>
            <p className="text-ink-600">
              Four Against Darkness is unforgiving that way — but every defeat is a lesson for the next attempt.
            </p>
            <button
              type="button"
              onClick={restart}
              className="px-5 py-2 fantasy-panel font-heading tracking-wide text-ink-700 hover:bg-parchment-200"
            >
              ↺ Restart
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
