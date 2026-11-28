import { CLASSES } from '../data/classes.js'

const POWER_BY_CLASS = Object.fromEntries(CLASSES.map((c) => [c.name, c]))

function PartyPanel({ party }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {party.map((hero) => {
        const pct = Math.max(0, Math.round((hero.hp / hero.maxHp) * 100))
        const down = hero.hp <= 0
        const power = POWER_BY_CLASS[hero.cls]
        return (
          <div key={hero.id} className={`fantasy-panel p-3 space-y-1 ${down ? 'opacity-40 grayscale' : ''}`}>
            <div className="font-heading tracking-wide text-ink-700">{hero.name}</div>
            <div className="text-sm italic text-ink-500">{hero.cls}</div>
            <div className="text-sm text-ink-600 tabular-nums">
              HP {Math.max(hero.hp, 0)}/{hero.maxHp}
            </div>
            <div className="h-2 rounded bg-parchment-200 ring-1 ring-inset ring-ink-400 overflow-hidden">
              <div
                className={`h-full transition-[width] duration-500 ${hero.hp < hero.maxHp ? 'bg-seal-dim' : 'bg-moss-dim'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-xs text-ink-500 border-t border-parchment-300 pt-1" title={power?.powerDesc}>
              <span className="font-semibold text-ink-600">{power?.power}</span>
              {hero.cls === 'Wizard' && <span className="ml-1 tabular-nums">({hero.charges} left)</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default PartyPanel
