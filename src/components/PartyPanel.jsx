import { CLASSES } from '../data/classes.js'

const POWER_BY_CLASS = Object.fromEntries(CLASSES.map((c) => [c.name, c]))

function PartyPanel({ party }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
      {party.map((hero) => {
        const pct = Math.max(0, Math.round((hero.hp / hero.maxHp) * 100))
        const down = hero.hp <= 0
        const power = POWER_BY_CLASS[hero.cls]
        return (
          <div key={hero.id} className={`fantasy-panel p-2 sm:p-3 ${down ? 'opacity-40 grayscale' : ''}`}>
            <div className="flex gap-2 sm:block">
              {power?.image && (
                <img
                  src={`${import.meta.env.BASE_URL}${power.image}`}
                  alt=""
                  className="block h-12 w-12 shrink-0 object-cover border-2 border-ink-400 bg-parchment-200 grayscale sm:h-auto sm:w-full sm:mb-2 sm:aspect-square"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="font-heading tracking-wide text-ink-700">{hero.name}</div>
                <div className="text-xs text-ink-600 tabular-nums sm:text-sm">
                  <span className="italic text-ink-500">{hero.cls}</span> · HP {Math.max(hero.hp, 0)}/{hero.maxHp}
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
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default PartyPanel
