import { rollD6 } from '../utils/dice.js'
import { damageEntity, isLiving } from './combat.js'

function pickRandomLiving(party, rng = Math.random) {
  const living = party.filter(isLiving)
  if (living.length === 0) return null
  return living[Math.floor(rng() * living.length)]
}

export function resolveSimpleRoom(room, party, rng = Math.random) {
  switch (room.type) {
    case 'empty':
      return {
        narration: 'You search the chamber, but it has already been picked clean. Nothing to find here.',
        party,
      }
    case 'treasure':
      return {
        narration:
          "A glint of gold catches your eye, but there's no threat to weigh against taking it. The party moves on, a little richer for it.",
        party,
      }
    case 'locked_door': {
      const hasRogue = party.some((h) => h.cls === 'Rogue' && isLiving(h))
      if (hasRogue) {
        return {
          narration: "Vex has the lock open before anyone else finishes reading the room. The door swings wide.",
          party,
        }
      }
      const roll = rollD6(rng)
      const success = roll >= 4
      return {
        narration: success
          ? `Rolled ${roll} (needed 4+) — someone works the lock loose. The door swings open.`
          : `Rolled ${roll} (needed 4+) — the lock holds. You leave it behind and move on.`,
        party,
      }
    }
    case 'trap': {
      const roll = rollD6(rng)
      const success = roll >= 4
      if (success) {
        return {
          narration: `Rolled ${roll} (needed 4+) — the party spots the pressure plate and steps clear.`,
          party,
        }
      }
      const victim = pickRandomLiving(party, rng)
      const newParty = victim ? party.map((h) => (h.id === victim.id ? damageEntity(h, 1) : h)) : party
      return {
        narration: `Rolled ${roll} (needed 4+) — the trap triggers.${victim ? ` ${victim.name} takes 1 damage.` : ''}`,
        party: newParty,
      }
    }
    default:
      return { narration: '', party }
  }
}

export function resolveSneakPast(party, rng = Math.random) {
  const roll = rollD6(rng)
  const success = roll >= 4
  if (success) {
    return { narration: `Rolled ${roll} (needed 4+) — the party slips past without waking it.`, party }
  }
  const victim = pickRandomLiving(party, rng)
  const newParty = victim ? party.map((h) => (h.id === victim.id ? damageEntity(h, 1) : h)) : party
  return {
    narration: `Rolled ${roll} (needed 4+) — it stirs just as you pass, lashing out once.${
      victim ? ` ${victim.name} takes 1 damage.` : ''
    }`,
    party: newParty,
  }
}
