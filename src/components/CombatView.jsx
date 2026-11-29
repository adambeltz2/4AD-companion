import {
  currentActor,
  isLiving,
  resolveEnemyAttack,
  resolveHeroAttack,
  resolveHeroHeal,
} from '../engine/combat.js'
import GuideNote from './GuideNote.jsx'
import { BASIC } from '../data/intro.js'

function actionLabel(hero, isFirstAction) {
  if (hero.cls === 'Rogue' && isFirstAction) return 'Strike from the Shadows'
  if (hero.cls === 'Wizard' && hero.charges > 0) return `Cast Magic Missile (${hero.charges} left)`
  return 'Attack'
}

function guideFor(actor, isFirstAction, canHeal) {
  if (actor.kind === 'enemy') {
    return "The monsters answer now: one attack each, 4+ to hit, 1 damage. While Thane lives every enemy strike lands on him — that is Shield Wall, and it is why the Warrior stands at the front. Roll, compare, then write the damage on the party's sheet."
  }
  if (actor.entity.cls === 'Rogue' && isFirstAction) {
    return 'This opening strike lands without a roll — a class power, not a general rule. When anyone else attacks, the d6 decides.'
  }
  if (actor.entity.cls === 'Wizard' && actor.entity.charges > 0) {
    return 'Magic Missile never misses, but every cast spends one of three charges for the whole session. Burning a charge on a nearly-dead goblin is the mistake to rehearse here, not at the table.'
  }
  if (canHeal) {
    return "Lay on Hands trades this hero's attack for 2 HP of healing, once per fight. Mending the worst-wounded ally usually beats one more 4+ swing."
  }
  return "One hero, one action, one d6: 4+ hits for 2 damage — a coin flip. Your book lists each monster's own numbers; the rhythm never changes — roll, compare, record."
}

/**
 * The fight is owned by App (`encounter` = { enemies, state } from the engine)
 * so the run can be saved and resumed mid-round; this panel only renders it and
 * reports each resolved step back up.
 */
function CombatView({ party, encounter, onPartyChange, onEncounterChange, onResolved }) {
  const { enemies, state: combat } = encounter
  const actor = currentActor(combat, party, enemies)
  const isFirstAction = !combat.ambushUsed && combat.queueIndex === 0

  // Damage lands on both sides of the fight, so a step reports both halves: the
  // encounter keeps the enemy hit points and the queue, the party keeps its own.
  function apply({ state, enemies: nextEnemies = enemies, party: nextParty = party }) {
    onEncounterChange({ enemies: nextEnemies, state })
    onPartyChange(nextParty)
  }

  function handleAttack() {
    apply(resolveHeroAttack({ state: combat, party, enemies, heroId: actor.entity.id }))
  }

  function handleHeal() {
    apply(resolveHeroHeal({ state: combat, party, enemies, heroId: actor.entity.id }))
  }

  function handleEnemyAttack() {
    apply(resolveEnemyAttack({ state: combat, party, enemies, enemyId: actor.entity.id }))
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
            className={`flex-1 min-w-[8rem] border-2 border-ink-400 bg-parchment-100 ${
              e.hp <= 0 ? 'opacity-40 line-through' : ''
            }`}
          >
            <div className="flex gap-2 items-start p-2">
              {e.image && (
                <img
                  src={`${import.meta.env.BASE_URL}${e.image}`}
                  alt=""
                  className="h-14 w-14 shrink-0 border border-ink-400 object-cover grayscale"
                />
              )}
              <div>
                <div className="font-heading text-sm text-ink-700">{e.name}</div>
                <div className="text-xs text-ink-600 tabular-nums">
                  HP {Math.max(e.hp, 0)}/{e.maxHp}
                </div>
              </div>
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

      {actor && (
        <GuideNote basic={BASIC.FIGHT}>{guideFor(actor, isFirstAction, canHeal)}</GuideNote>
      )}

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
