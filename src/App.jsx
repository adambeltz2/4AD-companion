import { useEffect, useState } from 'react'
import PartyPanel from './components/PartyPanel.jsx'
import RoomDraw from './components/RoomDraw.jsx'
import CombatView from './components/CombatView.jsx'
import GuideNote from './components/GuideNote.jsx'
import MarchingOrder from './components/MarchingOrder.jsx'
import Intro from './components/Intro.jsx'
import SimulatedRun from './components/SimulatedRun.jsx'
import Resources from './components/Resources.jsx'
import PrintSheets from './components/PrintSheets.jsx'
import { createStartingParty } from './data/classes.js'
import { basicForNote, SNEAK_GUIDE } from './data/rooms.js'
import { BASIC } from './data/intro.js'
import { goblinAmbushEncounter, sleepingGoblinEncounter } from './data/monsters.js'
import { resolveSimpleRoom, resolveSneakPast } from './engine/rooms.js'
import { createEncounterState, isLiving, isPartyDefeated } from './engine/combat.js'
import { clearSession, loadSession, saveSession } from './utils/storage.js'

const PHASES = {
  ROOM_DRAW: 'room_draw',
  ROOM_RESULT: 'room_result',
  SLEEPING_CHOICE: 'sleeping_choice',
  COMBAT: 'combat',
  GAME_OVER: 'game_over',
}

/**
 * Seeds the run from the last saved session, or from a fresh party and the
 * primer. The primer is not part of a saved run: a resumed session drops the
 * player back where they left off, so there is nothing left to read first.
 */
function initialState() {
  const saved = loadSession()
  const resumable =
    saved && Object.values(PHASES).includes(saved.phase) && (saved.phase !== PHASES.COMBAT || saved.encounter)

  if (resumable) {
    const { phase, party, roomsCleared, narration, guide, encounter } = saved
    return { primer: null, phase, party, roomsCleared, narration, guide, encounter }
  }

  return {
    primer: 'initial',
    phase: PHASES.ROOM_DRAW,
    party: createStartingParty(),
    roomsCleared: 0,
    narration: '',
    guide: '',
    encounter: null,
  }
}

function App() {
  const [initial] = useState(initialState)
  const [party, setParty] = useState(initial.party)
  const [phase, setPhase] = useState(initial.phase)
  // A demonstration expedition, played by the app itself. It sits over the run
  // the same way the primer does and leaves the run's state untouched.
  const [simulating, setSimulating] = useState(false)
  // The printables panel: the two sheets that leave the screen and go on the
  // table. It opens over the run like the primer and changes no run state.
  const [resources, setResources] = useState(false)
  // The primer opens before the first room and can be reopened from the
  // status bar: 'initial' | 'reopen' | null. It is a flag rather than a phase
  // so the run stays mounted behind it — mid-fight, the encounter is live
  // state, and unmounting would hand the enemies their hit points back.
  const [primer, setPrimer] = useState(initial.primer)
  // The fight in progress: { enemies, state } straight from the combat engine,
  // held here rather than inside CombatView so a save or a reload has one place
  // to read the encounter from.
  const [encounter, setEncounter] = useState(initial.encounter)
  const [narration, setNarration] = useState(initial.narration)
  const [guide, setGuide] = useState(initial.guide)
  const [roomsCleared, setRoomsCleared] = useState(initial.roomsCleared)

  // A run that has not done anything yet has nothing worth resuming, so it is
  // never written: a reload then reaches the primer rather than dropping the
  // player into a dungeon they never entered (this is also what makes restart
  // leave no record behind).
  const pristine = !encounter && !narration && !guide && roomsCleared === 0 && phase === PHASES.ROOM_DRAW

  // Every change is a save point — the record is small enough that rewriting it
  // whole beats tracking which field moved.
  useEffect(() => {
    if (primer || pristine) return
    saveSession({ phase, party, roomsCleared, narration, guide, encounter })
  }, [phase, party, roomsCleared, narration, guide, encounter, primer, pristine])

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

  // Both printable sheets are always in the DOM and hidden on screen, so
  // printing is a class on <body> rather than a render: the browser can take
  // its snapshot before React has re-rendered anything.
  function printSheet(target) {
    document.body.dataset.print = target
    window.setTimeout(() => window.print(), 60)
  }

  // Closing the panel clears the target too, so a later Ctrl+P prints the app
  // rather than a sheet nobody asked for.
  function closeResources() {
    delete document.body.dataset.print
    setResources(false)
  }

  // The browser tells us when the dialog closes; on the way out of the panel we
  // clear it ourselves so a stray Ctrl+P never prints a hidden sheet.
  useEffect(() => {
    function clearPrint() {
      delete document.body.dataset.print
    }
    window.addEventListener('afterprint', clearPrint)
    return () => {
      window.removeEventListener('afterprint', clearPrint)
      clearPrint()
    }
  }, [])

  function beginCombat(enemies) {
    setEncounter({ enemies, state: createEncounterState(party, enemies) })
    setPhase(PHASES.COMBAT)
  }

  function handleRoomDrawn(room) {
    setGuide(room.teaches ?? '')
    if (room.type === 'ambush') {
      beginCombat(goblinAmbushEncounter())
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
    beginCombat(sleepingGoblinEncounter())
  }

  function finishRoom() {
    if (isPartyDefeated(party)) {
      setPhase(PHASES.GAME_OVER)
      return
    }
    setRoomsCleared((n) => n + 1)
    setNarration('')
    setGuide('')
    setEncounter(null)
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
    clearSession()
    setParty(createStartingParty())
    setEncounter(null)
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
          A Solo Web Companion for the Tabletop Adventure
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
          {!primer && !simulating && !resources && (
            <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => setSimulating(true)}
                className="font-heading text-xs tracking-widest uppercase underline decoration-dotted underline-offset-4 hover:text-ink-700"
              >
                Watch a run
              </button>
              <button
                type="button"
                onClick={() => setResources(true)}
                className="font-heading text-xs tracking-widest uppercase underline decoration-dotted underline-offset-4 hover:text-ink-700"
              >
                Printables
              </button>
              <button
                type="button"
                onClick={() => setPrimer('reopen')}
                className="font-heading text-xs tracking-widest uppercase underline decoration-dotted underline-offset-4 hover:text-ink-700"
              >
                How this works
              </button>
            </div>
          )}
        </div>

        {simulating ? (
          <SimulatedRun onClose={() => setSimulating(false)} />
        ) : resources ? (
          <Resources onPrint={printSheet} onClose={closeResources} />
        ) : (
          primer && <Intro onBegin={closePrimer} reopened={primer === 'reopen'} onWatch={() => setSimulating(true)} />
        )}

        {/* Hidden, not unmounted: the primer and the demonstration can be opened
            at any point in the run, and a fight's damage belongs to the run, not
            to the panel. */}
        <div className={primer || simulating || resources ? 'hidden' : 'space-y-3 sm:space-y-6'}>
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
              {guide && <GuideNote basic={basicForNote(guide)}>{guide}</GuideNote>}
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
              {guide && <GuideNote basic={basicForNote(guide)}>{guide}</GuideNote>}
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
                  className="px-4 py-2 fantasy-panel fantasy-panel-inverse font-heading tracking-wide text-sm hover:brightness-125"
                >
                  Attack It
                </button>
              </div>
            </div>
          )}

          {phase === PHASES.COMBAT && encounter && (
            <CombatView
              party={party}
              encounter={encounter}
              onPartyChange={setParty}
              onEncounterChange={setEncounter}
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
              <GuideNote basic={BASIC.EXIT}>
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

      {/* On screen these are hidden; the print stylesheet swaps the app for
          whichever sheet was asked for. */}
      <PrintSheets />
    </div>
  )
}

export default App
