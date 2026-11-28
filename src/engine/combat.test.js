import { describe, expect, it } from 'vitest'
import {
  createEncounterState,
  currentActor,
  damageEntity,
  healEntity,
  isEnemiesDefeated,
  isLiving,
  isPartyDefeated,
  pickEnemyTarget,
  pickWeakestEnemy,
  resolveAttack,
  resolveEnemyAttack,
  resolveHeroAttack,
  resolveHeroHeal,
} from './combat.js'

function makeParty() {
  return [
    { id: 'warrior', name: 'Thane', cls: 'Warrior', hp: 8, maxHp: 8 },
    { id: 'cleric', name: 'Elara', cls: 'Cleric', hp: 6, maxHp: 6 },
    { id: 'rogue', name: 'Vex', cls: 'Rogue', hp: 5, maxHp: 5 },
    { id: 'wizard', name: 'Orin', cls: 'Wizard', hp: 4, maxHp: 4, charges: 3 },
  ]
}

function makeGoblin(id, hp = 3) {
  return { id, name: `Goblin ${id}`, hp, maxHp: 3, damage: 1, needsRoll: 4 }
}

describe('damageEntity / healEntity', () => {
  it('clamps damage at 0', () => {
    expect(damageEntity({ hp: 2, maxHp: 5 }, 5).hp).toBe(0)
  })
  it('clamps healing at maxHp', () => {
    expect(healEntity({ hp: 4, maxHp: 5 }, 5).hp).toBe(5)
  })
})

describe('resolveAttack', () => {
  it('always hits when autoHit is set, with no roll', () => {
    const result = resolveAttack({ autoHit: true, damage: 2 })
    expect(result).toMatchObject({ roll: null, hit: true, damage: 2 })
  })
  it('hits when the roll meets the threshold', () => {
    const result = resolveAttack({ needsRoll: 4, damage: 2, rng: () => 0.6 })
    expect(result.hit).toBe(true)
    expect(result.damage).toBe(2)
  })
  it('misses when the roll falls short and deals no damage', () => {
    const result = resolveAttack({ needsRoll: 4, damage: 2, rng: () => 0 })
    expect(result.hit).toBe(false)
    expect(result.damage).toBe(0)
  })
})

describe('pickWeakestEnemy / pickEnemyTarget', () => {
  it('picks the lowest-HP living enemy', () => {
    const enemies = [makeGoblin('A', 3), makeGoblin('B', 1), makeGoblin('C', 0)]
    expect(pickWeakestEnemy(enemies).id).toBe('B')
  })
  it('returns null when every enemy is defeated', () => {
    expect(pickWeakestEnemy([makeGoblin('A', 0)])).toBeNull()
  })
  it('targets the Warrior first while he still stands', () => {
    const party = makeParty()
    expect(pickEnemyTarget(party).id).toBe('warrior')
  })
  it('falls back to a random living hero once the Warrior has fallen', () => {
    const party = makeParty().map((h) => (h.id === 'warrior' ? { ...h, hp: 0 } : h))
    const target = pickEnemyTarget(party, () => 0)
    expect(target.id).not.toBe('warrior')
    expect(isLiving(target)).toBe(true)
  })
})

describe('isPartyDefeated / isEnemiesDefeated', () => {
  it('is true only once every member has fallen', () => {
    const party = makeParty()
    expect(isPartyDefeated(party)).toBe(false)
    expect(isPartyDefeated(party.map((h) => ({ ...h, hp: 0 })))).toBe(true)
  })
  it('is true only once every enemy has fallen', () => {
    expect(isEnemiesDefeated([makeGoblin('A', 1)])).toBe(false)
    expect(isEnemiesDefeated([makeGoblin('A', 0), makeGoblin('B', 0)])).toBe(true)
  })
})

describe('createEncounterState', () => {
  it('orders the acting queue Rogue, Warrior, Cleric, Wizard, then the enemies', () => {
    const state = createEncounterState(makeParty(), [makeGoblin('A')])
    expect(state.queue.map((e) => e.id)).toEqual(['rogue', 'warrior', 'cleric', 'wizard', 'A'])
  })
  it('skips fallen heroes and defeated enemies', () => {
    const party = makeParty().map((h) => (h.id === 'warrior' ? { ...h, hp: 0 } : h))
    const state = createEncounterState(party, [makeGoblin('A', 0), makeGoblin('B')])
    expect(state.queue.map((e) => e.id)).toEqual(['rogue', 'cleric', 'wizard', 'B'])
  })
})

describe('resolveHeroAttack', () => {
  it("gives the Rogue an automatic hit as the encounter's first action", () => {
    const party = makeParty()
    const enemies = [makeGoblin('A')]
    const state = createEncounterState(party, enemies)
    const result = resolveHeroAttack({ state, party, enemies, heroId: 'rogue' })
    expect(result.state.log[0]).toMatch(/strikes before/)
    expect(result.enemies[0].hp).toBe(1)
    expect(result.state.ambushUsed).toBe(true)
  })

  it('lets the Wizard auto-hit for free while spell charges remain, then consumes one', () => {
    const party = makeParty().map((h) => (h.id === 'rogue' ? { ...h, hp: 0 } : h))
    const enemies = [makeGoblin('A')]
    const state = createEncounterState(party, enemies)
    const result = resolveHeroAttack({ state, party, enemies, heroId: 'wizard', rng: () => 0 })
    const wizard = result.party.find((h) => h.id === 'wizard')
    expect(wizard.charges).toBe(2)
    expect(result.enemies[0].hp).toBe(1)
  })

  it('forces the Wizard to roll a weaker melee attack once spell charges run out', () => {
    const party = makeParty().map((h) => (h.id === 'wizard' ? { ...h, charges: 0 } : h))
    const enemies = [makeGoblin('A')]
    const state = createEncounterState(party, enemies)
    const miss = resolveHeroAttack({ state, party, enemies, heroId: 'wizard', rng: () => 0 })
    expect(miss.enemies[0].hp).toBe(3)
    const hit = resolveHeroAttack({ state, party, enemies, heroId: 'wizard', rng: () => 0.9 })
    expect(hit.enemies[0].hp).toBe(2)
  })

  it('declares victory once the last enemy falls', () => {
    const party = makeParty()
    const enemies = [makeGoblin('A', 2)]
    const state = createEncounterState(party, enemies)
    const result = resolveHeroAttack({ state, party, enemies, heroId: 'rogue' })
    expect(result.state.outcome).toBe('victory')
  })
})

describe('resolveHeroHeal', () => {
  it('mends the most wounded living ally and marks the power spent', () => {
    const party = makeParty().map((h) => (h.id === 'rogue' ? { ...h, hp: 1 } : h))
    const enemies = [makeGoblin('A')]
    const state = createEncounterState(party, enemies)
    const result = resolveHeroHeal({ state, party, enemies, heroId: 'cleric' })
    expect(result.party.find((h) => h.id === 'rogue').hp).toBe(3)
    expect(result.state.layOnHandsUsed).toBe(true)
    expect(result.state.outcome).toBeNull()
  })
})

describe('resolveEnemyAttack', () => {
  it("targets the Warrior while he still stands, even against a wounded party", () => {
    const party = makeParty()
    const enemies = [makeGoblin('A')]
    const state = createEncounterState(party, enemies)
    const result = resolveEnemyAttack({ state, party, enemies, enemyId: 'A', rng: () => 0.9 })
    expect(result.party.find((h) => h.id === 'warrior').hp).toBe(7)
  })

  it('declares defeat once the last hero has actually fallen', () => {
    const enemies = [{ id: 'A', name: 'Troll', hp: 40, maxHp: 40, damage: 1, needsRoll: 4 }]
    let party = makeParty().map((h) => ({ ...h, hp: 1 }))
    let state = createEncounterState(party, enemies)

    let guard = 0
    while (!state.outcome && guard++ < 40) {
      const actor = currentActor(state, party, enemies)
      if (actor.kind === 'enemy') {
        const result = resolveEnemyAttack({ state, party, enemies, enemyId: actor.entity.id, rng: () => 0.9 })
        party = result.party
        state = result.state
      } else {
        // The heroes swing and miss on purpose, so the fight cannot end in victory.
        const result = resolveHeroAttack({ state, party, enemies, heroId: actor.entity.id, rng: () => 0 })
        party = result.party
        state = result.state
      }
    }

    expect(party.every((h) => !isLiving(h))).toBe(true)
    expect(state.outcome).toBe('defeat')
  })
})

describe('turn queue', () => {
  it('never hands a turn to an enemy killed earlier in the round', () => {
    const party = makeParty()
    const enemies = [makeGoblin('A', 2), makeGoblin('B', 3)]
    const opening = resolveHeroAttack({
      state: createEncounterState(party, enemies),
      party,
      enemies,
      heroId: 'rogue',
    })

    // The Rogue's opening strike kills A before the enemies ever act.
    expect(opening.enemies.find((e) => e.id === 'A').hp).toBe(0)
    expect(opening.state.queue.map((e) => e.id)).not.toContain('A')

    let state = opening.state
    let currentParty = opening.party
    let currentEnemies = opening.enemies
    const acted = []

    while (!state.outcome) {
      const actor = currentActor(state, currentParty, currentEnemies)
      if (!actor) break
      expect(isLiving(actor.entity)).toBe(true)
      acted.push(actor.entity.id)
      if (actor.kind === 'hero') {
        const result = resolveHeroAttack({
          state,
          party: currentParty,
          enemies: currentEnemies,
          heroId: actor.entity.id,
          rng: () => 0,
        })
        state = result.state
        currentParty = result.party
        currentEnemies = result.enemies
      } else {
        const result = resolveEnemyAttack({
          state,
          party: currentParty,
          enemies: currentEnemies,
          enemyId: actor.entity.id,
          rng: () => 0,
        })
        state = result.state
        currentParty = result.party
      }
    }

    expect(acted).not.toContain('A')
    expect(acted).toContain('B')
  })
})

describe('currentActor', () => {
  it('returns null once the encounter has resolved', () => {
    const party = makeParty()
    const enemies = [makeGoblin('A', 2)]
    const state = createEncounterState(party, enemies)
    const result = resolveHeroAttack({ state, party, enemies, heroId: 'rogue' })
    expect(currentActor(result.state, result.party, result.enemies)).toBeNull()
  })
})
