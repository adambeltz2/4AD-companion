import { useState } from 'react'
import PartyPanel from './components/PartyPanel.jsx'
import RoomDraw from './components/RoomDraw.jsx'
import CombatView from './components/CombatView.jsx'
import GuideNote from './components/GuideNote.jsx'
import MarchingOrder from './components/MarchingOrder.jsx'
import Intro from './components/Intro.jsx'
import { createStartingParty } from './data/classes.js'
import { SNEAK_GUIDE } from './data/rooms.js'
import { goblinAmbushEncounter, sleepingGoblinEncounter } from './data/monsters.js'
import { resolveSimpleRoom, resolveSneakPast } from './engine/rooms.js'
import { isLiving, isPartyDefeated } from './engine/combat.js'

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
  // The primer opens before the first room and can be reopened from the
  // status bar: 'initial' | 'reopen' | null. It is a flag rather than a phase
  // so the run stays mounted behind it — mid-fight, the encounter's damage
  // lives in CombatView, and unmounting it would hand the enemies their
  // hit points back.
  const [primer, setPrimer] = useState('initial')
  const [combatEnemies, setCombatEnemies] = useState(null)
  const [narration, setNarration] = useState('')
  const [guide, setGuide] = useState('')
  const [roomsCleared, setRoomsCleared] = useState(0)

  // A room can kill the party outside combat (a trap, a failed sneak). Without
  // this check the run would sit on a "Continue Deeper" button with every hero
  // down, so every non-combat resolution lands on the game-over screen instead.
  function settleRoomResult(nextParty, narrationText) {
    setParty(nextParty)
    setNarration(narrationText)
    setPhase(isPartyDefeated(nextParty) ? PHASES.GAME_OVER : PHASES.ROOM_RESULT)
  }

  function closePrimer() {
    setPrimer(null)
  }

  function handleRoomDrawn(room) {
    setGuide(room.teaches ?? '')
    if (room.type === 'ambush') {
      setCombatEnemies(goblinAmbushEncounter())
      setPhase(PHASES.COMBAT)
    } else if (room.type === 'sleeping_beast') {
      setPhase(PHASES.SLEEPING_CHOICE)
    } else {
      const result = resolveSimpleRoom(room, party)
      settleRoomResult(result.party, result.narration)
    }
  }

  function handleSneakPast() {
    const result = resolveSneakPast(party)
    setGuide(SNEAK_GUIDE)
    settleRoomResult(result.party, result.narration)
  }

  function handleAttackSleeper() {
    setCombatEnemies(sleepingGoblinEncounter())
    setPhase(PHASES.COMBAT)
  }

  function finishRoom() {
    if (isPartyDefeated(party)) {
      setPhase(PHASES.GAME_OVER)
      return
    }
    setRoomsCleared((n) => n + 1)
    setNarration('')
    setGuide('')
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
    setGuide('')
    setRoomsCleared(0)
    setPrimer(null)
    setPhase(PHASES.ROOM_DRAW)
  }

  const partyWiped = party.every((h) => !isLiving(h))

  return (
    <div className="min-h-screen parchment-bg text-ink-700 font-serif">
      <header className="px-4 pt-4 pb-3 text-center sm:px-6 sm:pt-8 sm:pb-5">
        <h1 className="font-heading text-xl sm:text-2xl md:text-3xl tracking-wide text-ink-700">
          Four Against Darkness
        </h1>
        <p className="mt-0.5 sm:mt-1 text-sm sm:text-base italic text-ink-500">
          A Web Companion for the Tabletop Adventure
        </p>
        <div className="fantasy-divider mt-3 sm:mt-5 max-w-md mx-auto hidden sm:block" role="presentation">
          <span className="fantasy-divider-mark">⚜</span>
        </div>
        <p className="mt-2 sm:mt-4 text-xs italic text-ink-400">
          A practice dungeon for rehearsing the dice flow — keep your own copy of the book open at the table.
        </p>
      </header>

      <main className="px-4 sm:px-6 pb-10 max-w-3xl mx-auto flex flex-col space-y-3 sm:space-y-6">
        <div className="flex items-center justify-between gap-3 text-sm text-ink-500">
          <span>
            Rooms Explored: <span className="tabular-nums font-semibold text-ink-700">{roomsCleared}</span>
          </span>
          {!primer && (
            <button
              type="button"
              onClick={() => setPrimer('reopen')}
              className="font-heading text-xs tracking-widest uppercase underline decoration-dotted underline-offset-4 hover:text-ink-700"
            >
              How this works
            </button>
          )}
        </div>

        {primer && <Intro onBegin={closePrimer} reopened={primer === 'reopen'} />}

        {/* Hidden, not unmounted: the primer can be reopened at any point in the
            run, and a combat's hit points are state inside CombatView. */}
        <div className={primer ? 'hidden' : 'space-y-3 sm:space-y-6'}>
          <PartyPanel party={party} />

          {/* Reference art, so on a phone it sits after the current phase: the next
              action stays reachable instead of being pushed off the first screen. */}
          <div className="order-last sm:order-none">
            <MarchingOrder />
          </div>

          {phase === PHASES.ROOM_DRAW && !partyWiped && <RoomDraw onRoomDrawn={handleRoomDrawn} />}

          {phase === PHASES.ROOM_RESULT && (
            <div className="fantasy-panel p-5 space-y-4">
              <p className="leading-relaxed">{narration}</p>
              {guide && <GuideNote>{guide}</GuideNote>}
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
              {guide && <GuideNote>{guide}</GuideNote>}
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
              {narration && <p className="text-ink-600">{narration}</p>}
              <p className="text-ink-600">
                Four Against Darkness is unforgiving that way — but every defeat is a lesson for the next attempt.
              </p>
              <GuideNote>
                A wipe ends the run, not the campaign — a fallen party is simply the end of that expedition. Note what
                killed you; the next party is how you spend the lesson.
              </GuideNote>
              <button
                type="button"
                onClick={restart}
                className="px-5 py-2 fantasy-panel font-heading tracking-wide text-ink-700 hover:bg-parchment-200"
              >
                ↺ Restart
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
