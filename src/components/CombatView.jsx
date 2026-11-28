import { useState } from 'react'
import {
  createEncounterState,
  currentActor,
  isLiving,
  resolveEnemyAttack,
  resolveHeroAttack,
  resolveHeroHeal,
} from '../engine/combat.js'

function actionLabel(hero, isFirstAction) {
  if (hero.cls === 'Rogue' && isFirstAction) return 'Strike from the Shadows'
  if (hero.cls === 'Wizard' && hero.charges > 0) return `Cast Magic Missile (${hero.charges} left)`
  return 'Attack'
}

function CombatView({ party, enemies: initialEnemies, onPartyChange, onResolved }) {
  const [enemies, setEnemies] = useState(initialEnemies)
  const [combat, setCombat] = useState(() => createEncounterState(party, initialEnemies))

  const actor = currentActor(combat, party, enemies)
  const isFirstAction = !combat.ambushUsed && combat.queueIndex === 0

  function handleAttack() {
    const result = resolveHeroAttack({ state: combat, party, enemies, heroId: actor.entity.id })
    setCombat(result.state)
    setEnemies(result.enemies)
    onPartyChange(result.party)
  }

  function handleHeal() {
    const result = resolveHeroHeal({ state: combat, party, enemies, heroId: actor.entity.id })
    setCombat(result.state)
    onPartyChange(result.party)
  }

  function handleEnemyAttack() {
    const result = resolveEnemyAttack({ state: combat, party, enemies, enemyId: actor.entity.id })
    setCombat(result.state)
    onPartyChange(result.party)
  }

  const canHeal =
    actor?.kind === 'hero' &&
    actor.entity.cls === 'Cleric' &&
    !combat.layOnHandsUsed &&
    party.some((h) => isLiving(h) && h.hp < h.maxHp)

  return (
    <div className="fantasy-panel p-5 space-y-4">
      <div className="font-heading text-xs tracking-widest text-ink-400 uppercase text-center">
        Round {combat.round}
      </div>

      <div className="flex gap-3 flex-wrap">
        {enemies.map((e) => (
          <div
            key={e.id}
            className={`flex-1 min-w-[8rem] border-2 border-ink-400 bg-parchment-100 px-3 py-2 ${
              e.hp <= 0 ? 'opacity-40 line-through' : ''
            }`}
          >
            <div className="font-heading text-sm text-ink-700">{e.name}</div>
            <div className="text-xs text-ink-600 tabular-nums">
              HP {Math.max(e.hp, 0)}/{e.maxHp}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2 text-ink-700">
        {combat.log.map((line, i) => (
          <p key={i} className="leading-relaxed">
            {line}
          </p>
        ))}
      </div>

      {actor?.kind === 'hero' && (
        <div className="flex justify-center items-center gap-3 flex-wrap">
          <span className="text-sm italic text-ink-500">{actor.entity.name}'s turn —</span>
          <button
            type="button"
            onClick={handleAttack}
            className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
          >
            {actionLabel(actor.entity, isFirstAction)}
          </button>
          {canHeal && (
            <button
              type="button"
              onClick={handleHeal}
              className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-moss hover:bg-parchment-200"
            >
              Lay on Hands
            </button>
          )}
        </div>
      )}

      {actor?.kind === 'enemy' && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleEnemyAttack}
            className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-seal hover:bg-parchment-200"
          >
            {actor.entity.name} Attacks
          </button>
        </div>
      )}

      {combat.outcome && (
        <div className="flex flex-col items-center gap-3 pt-2">
          <p className="font-heading text-sm tracking-wide text-moss">
            {combat.outcome === 'victory' ? '⚜ Victory — the room is clear ⚜' : 'The party has fallen.'}
          </p>
          <button
            type="button"
            onClick={() => onResolved(combat.outcome)}
            className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
          >
            Continue
          </button>
        </div>
      )}
    </div>
  )
}

export default CombatView
