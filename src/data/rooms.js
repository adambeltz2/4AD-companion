import { BASIC } from './intro.js'

export const ROOM_TABLE = [
  {
    roll: 1,
    basic: BASIC.RESOLVE,
    type: 'empty',
    label: 'Empty chamber',
    detail: 'Dust and silence — nothing here.',
    teaches:
      'Most rooms cost a single roll and nothing else. Take the result, mark the room on your map and move on — an empty room is normal pacing, not a wasted turn.',
  },
  {
    roll: 2,
    basic: BASIC.RESOLVE,
    type: 'locked_door',
    label: 'Locked door',
    detail: "A rogue's trade: pick it or leave it shut.",
    teaches:
      "Obstacles resolve one of two ways: a hero with the right skill simply succeeds, or you roll a d6 and need 4, 5 or 6. Vex's trade skips the dice entirely — which is why a party carries a specialist, and why losing her costs more than her blade.",
  },
  {
    roll: 3,
    basic: BASIC.RESOLVE,
    type: 'sleeping_beast',
    label: 'Sleeping beast',
    detail: 'A lone goblin dozes in the corner.',
    teaches:
      'Some encounters are a decision, not a rule: walk past, or start the fight on your own terms. Sneaking is a 4+ roll and costs 1 HP if it fails; attacking means a full combat, but you choose when it begins. Say the choice out loud before you roll — that is how it is played at the table.',
  },
  {
    roll: 4,
    basic: BASIC.FIGHT,
    type: 'ambush',
    label: 'Goblin ambush',
    detail: 'Two goblins spring from the shadows.',
    teaches:
      'An ambush means contact is already made — there is no avoiding the encounter, so the room hands straight over to combat order. This is the entry on the table you cannot decline.',
  },
  {
    roll: 5,
    basic: BASIC.RECORD,
    type: 'treasure',
    label: 'Treasure alcove',
    detail: 'Gold glints in the torchlight — no danger here.',
    teaches:
      'Treasure belongs on your sheet, not just in the narration. This practice dungeon has no gold economy yet, so nothing changes on the party card — the habit worth building is noting the find the moment the room resolves.',
  },
  {
    roll: 6,
    basic: BASIC.RECORD,
    type: 'trap',
    label: 'Trapped corridor',
    detail: 'The floor tiles look... off.',
    teaches:
      'Traps follow the same shape as everything else: one d6, 4+ and you are clear, 1–3 and a specific hero loses 1 HP. The part players forget is naming who was hurt — damage that never reaches the sheet is damage that never happened.',
  },
]

export const WANDERING_GUIDE =
  'Moving on is a turn of its own: one d6 every time the party leaves a room, and a 1 means wandering monsters find you before the next door. At the table this is the roll most often forgotten, and it is why a short expedition can still cost a hero — the corridor is not a safe place, only a room without furniture.'

export const EXIT_GUIDE =
  'The way out is played, not assumed: you decide the expedition has taken enough, then you still have to find the stair you came down by. A 4+ on one d6 and you are out; a miss is another wrong turning with wandering monsters on it, so leaving is a decision with a cost, not a button.'

export const EXIT_CHECKLIST = [
  'Every room you cleared, marked on the map.',
  'The treasure you found and where it went on the sheet.',
  'Hit points exactly as they stand — no quietly healing on the way out.',
  'Spells and powers spent, so the next expedition starts honest.',
]

export const SNEAK_GUIDE =
  'Sneaking is a gamble with a small price: 4+ and the room stays quiet, 1–3 and the sleeper lashes out for 1 damage on a random hero. Deciding before the roll, and sticking to it, is the actual skill being practised.'

export function findRoom(roll) {
  return ROOM_TABLE.find((r) => r.roll === roll)
}

/**
 * Which basic a piece of teaching copy belongs to, looked up from the copy
 * itself. The live run keeps only the note's text in state and in the save
 * record, so this is what lets a resumed session still label its note with the
 * right step without a second stored field to fall out of sync.
 */
export function basicForNote(note) {
  const room = ROOM_TABLE.find((r) => r.teaches === note)
  if (room) return room.basic
  if (note === SNEAK_GUIDE) return BASIC.RESOLVE
  if (note === WANDERING_GUIDE) return BASIC.MOVE
  if (note === EXIT_GUIDE) return BASIC.EXIT
  return null
}
