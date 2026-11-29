import { useState } from 'react'
import { EXIT_CHECKLIST, EXIT_GUIDE, WANDERING_GUIDE } from '../data/rooms.js'
import { BASIC } from '../data/intro.js'
import { simulateRun } from '../engine/simulate.js'
import GuideNote from './GuideNote.jsx'

const ENDINGS = {
  escaped: {
    title: 'The end: the party walks out',
    text: 'This is what finishing looks like — the expedition stops because you decided it had taken enough, not because the dice ran out of rooms. What you cleared is on your sheet; what is still down there is the next expedition\'s problem.',
  },
  stranded: {
    title: 'The end: still inside',
    text: 'Three wrong turnings and the light is going. A run can finish with everyone alive and nobody out — which is the argument for mapping each room as you enter it, because the way in is the only way out.',
  },
  wiped: {
    title: 'The end: the party falls',
    text: 'This is how most first expeditions finish. Nothing restores hit points between rooms or on the way out, so every fight, every trap and every wandering monster is spent from the same small pool — and the pool runs out before the dungeon does.',
  },
}

function FightLog({ fight }) {
  return (
    <div className="space-y-1 border-l-2 border-ink-300 pl-3">
      <p className="font-heading text-xs tracking-widest uppercase text-ink-400">
        Round by round · {fight.rounds} {fight.rounds === 1 ? 'round' : 'rounds'} ·{' '}
        {fight.outcome === 'victory' ? 'victory' : 'the party falls'}
      </p>
      {fight.log.map((line, i) => (
        <p key={i} className="text-sm leading-relaxed text-ink-600">
          {line}
        </p>
      ))}
    </div>
  )
}

/**
 * A whole expedition played by the app, room by room, including the parts a
 * practice loop can quietly skip: the wandering-monster roll on every move and
 * the walk back out through the exit. Same teaching notes as the live run, and
 * it never writes to the saved session or the party on the page.
 */
function SimulatedRun({ onClose }) {
  const [run, setRun] = useState(() => simulateRun())
  const ending = ENDINGS[run.outcome]
  const standing = run.party.filter((h) => h.hp > 0).length
  const wizard = run.party.find((h) => h.cls === 'Wizard')
  const fights =
    run.steps.filter((step) => step.fight).length + (run.exit?.attempts.filter((attempt) => attempt.fight).length ?? 0)
  const firstTravel = run.steps.findIndex((step) => step.kind === 'travel')

  const stats = [
    { label: 'Rooms cleared', value: run.roomsCleared },
    { label: 'Heroes standing', value: `${standing}/4` },
    { label: 'Fights', value: fights },
    { label: 'Spells left', value: wizard?.charges ?? 0 },
  ]

  return (
    <div className="fantasy-panel p-5 sm:p-6 space-y-5">
      <div className="space-y-2">
        <h2 className="font-heading text-lg sm:text-xl text-ink-700">A Run, Start to Finish</h2>
        <p className="leading-relaxed">
          The app plays a whole expedition itself: same dice, same order, same endings. It deals the six rows of the
          practice table once each, so every room type is seen at least once here — where your own run might roll the
          same door twice and never meet another. Between rooms it rolls for wandering monsters, and at the end it walks
          the party back out through the exit, because those are steps at the table too. Nothing here changes your party
          or your saved progress.
        </p>
      </div>

      <div className="space-y-4">
        {run.steps.map((step, i) =>
          step.kind === 'room' ? (
            <section key={`room-${step.room.roll}`} className="space-y-2 border-t border-ink-400/40 pt-4">
              <h3 className="font-heading text-sm text-ink-700">
                Room {run.steps.slice(0, i + 1).filter((s) => s.kind === 'room').length} · {step.room.label}
              </h3>
              <p className="leading-relaxed">{step.narration}</p>
              {step.decision && <p className="text-sm italic text-ink-500">{step.decision}</p>}
              {step.fight && <FightLog fight={step.fight} />}
              <GuideNote basic={step.room.basic}>{step.room.teaches}</GuideNote>
            </section>
          ) : (
            <section key={`travel-${i}`} className="space-y-2 border-t border-ink-300/60 pt-3">
              <h3 className="font-heading text-xs tracking-widest uppercase text-ink-400">
                Moving on · wandering monsters
              </h3>
              <p className="leading-relaxed">{step.narration}</p>
              {step.fight && <FightLog fight={step.fight} />}
              {i === firstTravel && (
                <GuideNote title="Where this roll comes from" basic={BASIC.MOVE}>
                  {WANDERING_GUIDE}
                </GuideNote>
              )}
            </section>
          ),
        )}
      </div>

      {run.exit && (
        <section className="space-y-3 border-t border-ink-400/40 pt-4">
          <div className="space-y-1">
            <h3 className="font-heading text-sm text-ink-700">Exiting</h3>
            <p className="text-sm italic text-ink-500">
              The party has had enough. {run.roomsCleared} {run.roomsCleared === 1 ? 'room is' : 'rooms are'} the
              expedition — now the way back.
            </p>
          </div>
          {run.exit.attempts.map((attempt, i) => (
            <div key={i} className="space-y-2">
              <p className="leading-relaxed">{attempt.narration}</p>
              {attempt.fight && <FightLog fight={attempt.fight} />}
            </div>
          ))}
          <GuideNote title="What leaving actually takes" basic={BASIC.EXIT}>
            {EXIT_GUIDE}
          </GuideNote>
          <div className="border-l-4 border-ink-400/50 bg-parchment-100 px-4 py-3 space-y-1">
            <p className="font-heading text-xs tracking-widest uppercase text-moss">Before you close the book</p>
            <ul className="list-disc pl-5 space-y-1 marker:text-ink-400">
              {EXIT_CHECKLIST.map((item) => (
                <li key={item} className="text-sm leading-relaxed text-ink-600">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="space-y-3 border-t border-ink-400/40 pt-4">
        <h3 className="font-heading text-base text-ink-700">{ending.title}</h3>
        <p className="leading-relaxed">{ending.text}</p>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-center">
          {stats.map(({ label, value }) => (
            <div key={label} className="border-2 border-ink-400 bg-parchment-100 px-2 py-2">
              <dt className="font-heading text-xs tracking-widest uppercase text-ink-400">{label}</dt>
              <dd className="font-heading text-lg text-ink-700 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <GuideNote title="What the ending is teaching" basic={BASIC.EXIT}>
          A run does not stop at a set number of rooms — it stops when the party is wiped, or when you decide the
          expedition has taken enough and find your way out. Watching one end is the cheapest way to learn where that
          line sits: count the hit points you have left before you open the next door.
        </GuideNote>
      </section>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => setRun(simulateRun())}
          className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
        >
          ↻ Roll a Different Run
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 fantasy-panel fantasy-panel-inverse font-heading tracking-wide text-sm hover:brightness-125"
        >
          ← Back to the Run
        </button>
      </div>
    </div>
  )
}

export default SimulatedRun
