import { INTRO_BASICS } from '../data/intro.js'

/**
 * Teaching callout. The app is meant to sit open beside the rulebook, so every
 * phase explains the mechanic it is rehearsing instead of silently resolving it.
 *
 * `basic` names which of the primer's six numbered steps the note is teaching,
 * so the number on screen is the same number the primer gave that step. The
 * label resolves the title from `INTRO_BASICS` rather than repeating it here:
 * one list, one set of words, and a note that cannot drift from the primer.
 */
function GuideNote({ title = 'Rule behind it', basic, children }) {
  const step = basic == null ? null : INTRO_BASICS[basic - 1]

  return (
    <aside className="border-l-4 border-moss bg-parchment-100 px-4 py-3 space-y-1">
      {step && (
        <p className="font-heading text-[11px] tracking-widest uppercase text-ink-500 tabular-nums">
          <span className="border border-ink-400 px-1 py-0.5 text-ink-700">{basic}</span> {step.title}
        </p>
      )}
      <p className="font-heading text-xs tracking-widest uppercase text-moss">{title}</p>
      <p className="text-sm leading-relaxed text-ink-600">{children}</p>
    </aside>
  )
}

export default GuideNote
