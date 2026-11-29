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
      const rooms = run.steps.filter((step) => step.kind === 'room')
      const rolls = rooms.map((step) => step.room.roll)
      expect(new Set(rolls).size).toBe(rolls.length)
      expect(rooms.length).toBeLessThanOrEqual(ROOM_TABLE.length)
    }
  })

  it('keeps a run that escapes inside the whole table it was dealt', () => {
    const escaped = runs().filter((run) => run.outcome === 'escaped')
    expect(escaped.length).toBeGreaterThan(0)
    for (const run of escaped) {
      const rolls = run.steps.filter((step) => step.kind === 'room').map((step) => step.room.roll)
      expect(rolls.sort()).toEqual(ROOM_TABLE.map((room) => room.roll))
    }
  })

  it('checks for wandering monsters on every move between rooms', () => {
    for (const run of runs()) {
      const travel = run.steps.filter((step) => step.kind === 'travel')
      const rooms = run.steps.filter((step) => step.kind === 'room').length
      expect(travel.length).toBeLessThanOrEqual(Math.max(rooms - 1, 0))
      for (const step of travel) {
        expect(step.roll).toBeGreaterThanOrEqual(1)
        expect(step.roll).toBeLessThanOrEqual(6)
        expect(Boolean(step.fight)).toBe(step.roll === 1)
      }
    }
    // Over this many moves the dice have to have brought something once.
    expect(runs().some((run) => run.steps.some((step) => step.kind === 'travel' && step.fight))).toBe(true)
  })

  it('plays the way out and reports how the expedition ended', () => {
    for (const run of runs()) {
      if (run.outcome === 'wiped') {
        expect(run.party.every((hero) => hero.hp === 0)).toBe(true)
        continue
      }

      expect(run.exit).not.toBeNull()
      expect(run.exit.attempts.length).toBeGreaterThan(0)
      for (const attempt of run.exit.attempts) {
        expect(attempt.roll).toBeGreaterThanOrEqual(1)
        expect(attempt.roll).toBeLessThanOrEqual(6)
        expect(Boolean(attempt.fight)).toBe(attempt.roll < 4)
      }
      const last = run.exit.attempts.at(-1)
      expect(run.exit.escaped).toBe(last.roll >= 4)
      expect(run.outcome).toBe(run.exit.escaped ? 'escaped' : 'stranded')
      if (run.exit.escaped) expect(last.fight).toBeNull()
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

  it('plays an ambush as a real fight with a decided outcome', () => {
    for (const run of runs()) {
      for (const step of run.steps) {
        if (step.kind !== 'room' || step.room.type !== 'ambush') continue
        expect(step.fight.log.length).toBeGreaterThan(0)
        expect(['victory', 'defeat']).toContain(step.fight.outcome)
      }
    }
  })
})
