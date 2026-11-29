import { useState } from 'react'
import { simulateRun } from '../engine/simulate.js'
import GuideNote from './GuideNote.jsx'

const ENDINGS = {
  cleared: {
    title: 'The end: all six rooms cleared',
    text: 'Every row of the practice table met, and nobody left behind in it. This is the ending to aim for — and rare enough that it is worth noting what made it work: damage spread across the party, charges spent late rather than early, and a Cleric who healed instead of swinging.',
  },
  wiped: {
    title: 'The end: the party falls',
    text: 'This is how most first expeditions finish. Nothing restores hit points between rooms here, so every fight and every trap is spent from the same small pool — and the pool runs out before the table does.',
  },
  stalemate: {
    title: 'The end: the fight would not settle',
    text: 'The dice stalled, which is the one ending the app cannot narrate honestly. Pick up the fight at the table and finish it by hand.',
  },
}

/**
 * A whole expedition played by the app, shown room by room with the same
 * teaching notes the run uses. It is a demonstration, not the player's run:
 * it never writes to the saved session and it does not touch the party on the
 * page, so it can be watched before setting out or in the middle of a fight.
 */
function SimulatedRun({ onClose }) {
  const [run, setRun] = useState(() => simulateRun())
  const ending = ENDINGS[run.outcome]
  const standing = run.party.filter((h) => h.hp > 0).length
  const wizard = run.party.find((h) => h.cls === 'Wizard')
  const fights = run.steps.filter((step) => step.fight).length

  const stats = [
    { label: 'Rooms cleared', value: run.steps.length },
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
          same door twice and never meet another. Nothing in this demonstration changes your party or your saved
          progress.
        </p>
      </div>

      <div className="space-y-4">
        {run.steps.map((step, i) => (
          <section key={step.room.roll} className="space-y-2 border-t border-ink-400/40 pt-4">
            <h3 className="font-heading text-sm text-ink-700">
              Room {i + 1} · {step.room.label}
            </h3>
            <p className="leading-relaxed">{step.narration}</p>
            {step.decision && <p className="text-sm italic text-ink-500">{step.decision}</p>}
            {step.fight && (
              <div className="space-y-1 border-l-2 border-ink-300 pl-3">
                <p className="font-heading text-xs tracking-widest uppercase text-ink-400">
                  Round by round · {step.fight.rounds} {step.fight.rounds === 1 ? 'round' : 'rounds'} ·{' '}
                  {step.fight.outcome === 'victory' ? 'victory' : 'the party falls'}
                </p>
                {step.fight.log.map((line, j) => (
                  <p key={j} className="text-sm leading-relaxed text-ink-600">
                    {line}
                  </p>
                ))}
              </div>
            )}
            <GuideNote>{step.room.teaches}</GuideNote>
          </section>
        ))}
      </div>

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
        <GuideNote title="What the ending is teaching">
          A run does not stop at a set number of rooms — it stops when the party is wiped, or when you decide the
          expedition has taken enough. Watching one end is the cheapest way to learn where that line sits: count the
          hit points you have left before you open the next door.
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
          className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-amber-700 !border-amber-600 hover:bg-parchment-200"
        >
          ← Back to the Run
        </button>
      </div>
    </div>
  )
}

export default SimulatedRun
