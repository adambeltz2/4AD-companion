/**
 * Teaching callout. The app is meant to sit open beside the rulebook, so every
 * phase explains the mechanic it is rehearsing instead of silently resolving it.
 */
function GuideNote({ title = 'Rule behind it', children }) {
  return (
    <aside className="border-l-4 border-moss bg-parchment-100 px-4 py-3 space-y-1">
      <p className="font-heading text-xs tracking-widest uppercase text-moss">{title}</p>
      <p className="text-sm leading-relaxed text-ink-600">{children}</p>
    </aside>
  )
}

export default GuideNote
