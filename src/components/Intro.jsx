import GuideNote from './GuideNote.jsx'
import { INTRO_CLOSING, INTRO_SECTIONS } from '../data/intro.js'

/**
 * Pre-run primer. Shown before the first room so the player knows what to have
 * on the table, why this party looks the way it does, and which half of the job
 * belongs to the book rather than the app. It can be reopened mid-run from the
 * run's "How this works" link, which is the only difference `reopened` marks:
 * the same panel, closing back to the run instead of setting out.
 */
function Intro({ onBegin, reopened = false, onWatch }) {
  return (
    <div className="fantasy-panel p-5 sm:p-6 space-y-5">
      <div className="space-y-2">
        <h2 className="font-heading text-lg sm:text-xl text-ink-700">Before You Set Out</h2>
        <p className="leading-relaxed">
          This page is a rehearsal for one expedition: the same roll, read, record rhythm you will run at the table.
          Read this once, then keep the app open beside your book rather than in place of it.
        </p>
      </div>

      <div className="space-y-5">
        {INTRO_SECTIONS.map((section) => (
          <section key={section.title} className="space-y-2">
            <h3 className="font-heading text-xs tracking-widest uppercase text-moss">{section.title}</h3>
            <p className="text-sm leading-relaxed text-ink-600">{section.intro}</p>
            <ul className="list-disc pl-5 space-y-2 marker:text-ink-400">
              {section.items.map((item) => (
                <li key={item.term} className="text-sm leading-relaxed text-ink-600">
                  <span className="font-semibold text-ink-700">{item.term}</span> — {item.text}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <GuideNote title="The one rule that matters">{INTRO_CLOSING}</GuideNote>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onBegin}
          className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-amber-700 !border-amber-600 hover:bg-parchment-200"
        >
          {reopened ? '← Back to the Run' : '⚔ Set Out'}
        </button>
        {onWatch && (
          <button
            type="button"
            onClick={onWatch}
            className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
          >
            Watch a Whole Run First
          </button>
        )}
      </div>
    </div>
  )
}

export default Intro
