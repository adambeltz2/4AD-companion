import { rollD6 } from '../utils/dice.js'

const HERO_ACT_ORDER = ['Rogue', 'Warrior', 'Cleric', 'Wizard']

export function isLiving(entity) {
  return entity.hp > 0
}

export function damageEntity(entity, amount) {
  return { ...entity, hp: Math.max(0, entity.hp - amount) }
}

export function healEntity(entity, amount) {
  return { ...entity, hp: Math.min(entity.maxHp, entity.hp + amount) }
}

export function resolveAttack({ needsRoll = 4, damage = 2, autoHit = false, rng = Math.random }) {
  if (autoHit) {
    return { roll: null, hit: true, damage, needsRoll, autoHit: true }
  }
  const roll = rollD6(rng)
  const hit = roll >= needsRoll
  return { roll, hit, damage: hit ? damage : 0, needsRoll, autoHit: false }
}

export function pickWeakestEnemy(enemies) {
  const living = enemies.filter(isLiving)
  if (living.length === 0) return null
  return living.reduce((weakest, e) => (e.hp < weakest.hp ? e : weakest))
}

export function pickEnemyTarget(party, rng = Math.random) {
  const warrior = party.find((h) => h.cls === 'Warrior' && isLiving(h))
  if (warrior) return warrior
  const living = party.filter(isLiving)
  if (living.length === 0) return null
  return living[Math.floor(rng() * living.length)]
}

export function isPartyDefeated(party) {
  return party.every((h) => !isLiving(h))
}

export function isEnemiesDefeated(enemies) {
  return enemies.every((e) => !isLiving(e))
}

function buildQueue(party, enemies) {
  const heroEntries = party
    .filter(isLiving)
    .slice()
    .sort((a, b) => HERO_ACT_ORDER.indexOf(a.cls) - HERO_ACT_ORDER.indexOf(b.cls))
    .map((h) => ({ kind: 'hero', id: h.id }))
  const enemyEntries = enemies.filter(isLiving).map((e) => ({ kind: 'enemy', id: e.id }))
  return [...heroEntries, ...enemyEntries]
}

function entryEntity(entry, party, enemies) {
  return entry.kind === 'hero' ? party.find((h) => h.id === entry.id) : enemies.find((e) => e.id === entry.id)
}

function isEntryLiving(entry, party, enemies) {
  const entity = entryEntity(entry, party, enemies)
  return Boolean(entity) && isLiving(entity)
}

export function createEncounterState(party, enemies) {
  return {
    round: 1,
    queue: buildQueue(party, enemies),
    queueIndex: 0,
    ambushUsed: false,
    layOnHandsUsed: false,
    log: [],
    outcome: null,
  }
}

export function currentActor(state, party, enemies) {
  if (state.outcome) return null
  // Walk past anything no longer on its feet. finalizeStep prunes the queue, so
  // this is a guard against a stale entry rather than the normal path.
  for (let i = state.queueIndex; i < state.queue.length; i++) {
    const entry = state.queue[i]
    if (isEntryLiving(entry, party, enemies)) {
      return { kind: entry.kind, entity: entryEntity(entry, party, enemies) }
    }
  }
  return null
}

function finalizeStep(state, party, enemies, logLine, flagPatch) {
  const log = logLine ? [...state.log, logLine] : state.log

  let outcome = null
  if (isPartyDefeated(party)) outcome = 'defeat'
  else if (isEnemiesDefeated(enemies)) outcome = 'victory'

  // Only the entries after the one that just acted still owe a turn, and any
  // actor that died in the meantime is dropped here: a defeated enemy must
  // never come back as a clickable turn, and a fallen hero must never act.
  let queue = state.queue.slice(state.queueIndex + 1).filter((entry) => isEntryLiving(entry, party, enemies))
  let round = state.round

  if (!outcome && queue.length === 0) {
    queue = buildQueue(party, enemies)
    round += 1
  }

  return { ...state, ...flagPatch, log, queue, queueIndex: 0, round, outcome }
}

function narrateHeroAction(hero, target, result) {
  if (result.autoHit) {
    const flavor =
      hero.cls === 'Rogue' ? 'strikes before the enemy even knows she is there' : 'channels a bolt that cannot miss'
    return `${hero.name} ${flavor}. ${target.name} takes ${result.damage} damage.`
  }
  return result.hit
    ? `${hero.name} rolls ${result.roll} (needed ${result.needsRoll}+) — a hit! ${target.name} takes ${result.damage} damage.`
    : `${hero.name} rolls ${result.roll} (needed ${result.needsRoll}+) — the attack misses.`
}

function narrateEnemyAction(enemy, target, result) {
  return result.hit
    ? `${enemy.name} rolls ${result.roll} (needed ${result.needsRoll}+) — a hit! ${target.name} takes ${result.damage} damage.`
    : `${enemy.name} rolls ${result.roll} (needed ${result.needsRoll}+) — the attack misses.`
}

export function resolveHeroAttack({ state, party, enemies, heroId, rng = Math.random }) {
  const hero = party.find((h) => h.id === heroId)
  const target = pickWeakestEnemy(enemies)
  if (!hero || !target) {
    return { state: finalizeStep(state, party, enemies, '', {}), party, enemies }
  }

  const isFirstAction = !state.ambushUsed && state.queueIndex === 0
  let autoHit = false
  let needsRoll = 4
  let damage = 2

  if (hero.cls === 'Rogue' && isFirstAction) {
    autoHit = true
  } else if (hero.cls === 'Wizard' && hero.charges > 0) {
    autoHit = true
  } else if (hero.cls === 'Wizard') {
    needsRoll = 5
    damage = 1
  }

  const result = resolveAttack({ needsRoll, damage, autoHit, rng })
  const newEnemies = enemies.map((e) => (e.id === target.id && result.hit ? damageEntity(e, result.damage) : e))
  const newParty =
    hero.cls === 'Wizard' && autoHit && hero.charges > 0
      ? party.map((h) => (h.id === hero.id ? { ...h, charges: h.charges - 1 } : h))
      : party

  const logLine = narrateHeroAction(hero, target, result)
  const nextState = finalizeStep(state, newParty, newEnemies, logLine, {
    ambushUsed: isFirstAction ? true : state.ambushUsed,
  })
  return { state: nextState, party: newParty, enemies: newEnemies }
}

export function resolveHeroHeal({ state, party, enemies, heroId }) {
  const hero = party.find((h) => h.id === heroId)
  const wounded = party
    .filter((h) => isLiving(h) && h.hp < h.maxHp)
    .sort((a, b) => a.hp - b.hp)[0]
  if (!hero || !wounded) {
    return { state: finalizeStep(state, party, enemies, '', {}), party }
  }
  const newParty = party.map((h) => (h.id === wounded.id ? healEntity(h, 2) : h))
  const logLine = `${hero.name} lays hands on ${wounded.name}, mending 2 HP.`
  const nextState = finalizeStep(state, newParty, enemies, logLine, { layOnHandsUsed: true })
  return { state: nextState, party: newParty }
}

export function resolveEnemyAttack({ state, party, enemies, enemyId, rng = Math.random }) {
  const enemy = enemies.find((e) => e.id === enemyId)
  if (!enemy || !isLiving(enemy)) {
    return { state: finalizeStep(state, party, enemies, '', {}), party }
  }
  const target = pickEnemyTarget(party, rng)
  if (!target) {
    return { state: finalizeStep(state, party, enemies, '', {}), party }
  }
  const result = resolveAttack({ needsRoll: enemy.needsRoll, damage: enemy.damage, rng })
  const newParty = party.map((h) => (h.id === target.id && result.hit ? damageEntity(h, result.damage) : h))
  const logLine = narrateEnemyAction(enemy, target, result)
  const nextState = finalizeStep(state, newParty, enemies, logLine, {})
  return { state: nextState, party: newParty }
}
