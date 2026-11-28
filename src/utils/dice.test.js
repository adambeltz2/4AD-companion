import { describe, expect, it } from 'vitest'
import { rollD6 } from './dice.js'

describe('rollD6', () => {
  it('stays within 1-6 with the real rng', () => {
    for (let i = 0; i < 100; i += 1) {
      const roll = rollD6()
      expect(roll).toBeGreaterThanOrEqual(1)
      expect(roll).toBeLessThanOrEqual(6)
    }
  })

  it('maps a deterministic rng to the expected face', () => {
    expect(rollD6(() => 0)).toBe(1)
    expect(rollD6(() => 0.999999)).toBe(6)
    expect(rollD6(() => 0.5)).toBe(4)
  })
})
