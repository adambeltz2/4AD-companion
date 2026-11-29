import { describe, expect, it } from 'vitest'
import { ROOM_TABLE } from '../data/rooms.js'
import { simulateRun } from './simulate.js'

// A small deterministic generator, so a demonstration can be replayed exactly.
function seeded(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function runs(count = 30) {
  return Array.from({ length: count }, (_, i) => simulateRun(seeded(i + 1)))
}

describe('simulateRun', () => {
  it('meets each row of the practice table at most once', () => {
    for (const run of runs()) {
      const rolls = run.steps.map((step) => step.room.roll)
      expect(new Set(rolls).size).toBe(rolls.length)
      expect(run.steps.length).toBeLessThanOrEqual(ROOM_TABLE.length)
    }
  })

  it('keeps a clearable run inside the table it was dealt', () => {
    const cleared = runs().filter((run) => run.outcome === 'cleared')
    expect(cleared.length).toBeGreaterThan(0)
    for (const run of cleared) {
      expect(run.steps.map((step) => step.room.roll).sort()).toEqual(ROOM_TABLE.map((room) => room.roll))
    }
  })

  it('never leaves a hero outside their hit point range or spells below zero', () => {
    for (const run of runs()) {
      for (const hero of run.party) {
        expect(hero.hp).toBeGreaterThanOrEqual(0)
        expect(hero.hp).toBeLessThanOrEqual(hero.maxHp)
        if (hero.cls === 'Wizard') expect(hero.charges).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('plays an ambush as a real fight and stops the run when the party is wiped', () => {
    for (const run of runs()) {
      for (const step of run.steps) {
        if (step.room.type !== 'ambush') continue
        expect(step.fight.log.length).toBeGreaterThan(0)
        expect(['victory', 'defeat']).toContain(step.fight.outcome)
      }
      if (run.outcome === 'wiped') {
        expect(run.party.every((hero) => hero.hp === 0)).toBe(true)
        expect(run.steps.at(-1).fight?.outcome ?? 'defeat').toBe('defeat')
      }
    }
  })
})
