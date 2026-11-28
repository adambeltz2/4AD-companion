import { describe, expect, it } from 'vitest'
import { resolveSimpleRoom, resolveSneakPast } from './rooms.js'

function makeParty({ withRogue = true } = {}) {
  const party = [
    { id: 'warrior', name: 'Thane', cls: 'Warrior', hp: 8, maxHp: 8 },
    { id: 'cleric', name: 'Elara', cls: 'Cleric', hp: 6, maxHp: 6 },
    { id: 'wizard', name: 'Orin', cls: 'Wizard', hp: 4, maxHp: 4, charges: 3 },
  ]
  if (withRogue) party.splice(2, 0, { id: 'rogue', name: 'Vex', cls: 'Rogue', hp: 5, maxHp: 5 })
  return party
}

describe('resolveSimpleRoom', () => {
  it('leaves the party untouched in an empty chamber', () => {
    const party = makeParty()
    const result = resolveSimpleRoom({ type: 'empty' }, party)
    expect(result.party).toBe(party)
  })

  it('leaves the party untouched in a treasure alcove', () => {
    const party = makeParty()
    const result = resolveSimpleRoom({ type: 'treasure' }, party)
    expect(result.party).toBe(party)
  })

  it('opens a locked door automatically when a living Rogue is present, with no roll', () => {
    const party = makeParty({ withRogue: true })
    const result = resolveSimpleRoom({ type: 'locked_door' }, party, () => {
      throw new Error('rng should not be called when the Rogue can just pick the lock')
    })
    expect(result.narration).toMatch(/Vex/)
  })

  it('rolls for a locked door when no living Rogue is present', () => {
    const party = makeParty({ withRogue: false })
    const success = resolveSimpleRoom({ type: 'locked_door' }, party, () => 0.9)
    expect(success.narration).toMatch(/swings open/)
    const failure = resolveSimpleRoom({ type: 'locked_door' }, party, () => 0)
    expect(failure.narration).toMatch(/lock holds/)
  })

  it('damages a random living hero on a failed trap roll, and no one on a success', () => {
    const party = makeParty()
    const safe = resolveSimpleRoom({ type: 'trap' }, party, () => 0.9)
    expect(safe.party).toBe(party)
    const hit = resolveSimpleRoom({ type: 'trap' }, party, () => 0)
    const totalDamage = party.reduce((sum, h, i) => sum + (h.hp - hit.party[i].hp), 0)
    expect(totalDamage).toBe(1)
  })
})

describe('resolveSneakPast', () => {
  it('leaves the party untouched on a successful sneak', () => {
    const party = makeParty()
    const result = resolveSneakPast(party, () => 0.9)
    expect(result.party).toBe(party)
  })

  it('damages a random living hero for 1 on a failed sneak', () => {
    const party = makeParty()
    const result = resolveSneakPast(party, () => 0)
    const totalDamage = party.reduce((sum, h, i) => sum + (h.hp - result.party[i].hp), 0)
    expect(totalDamage).toBe(1)
  })
})
