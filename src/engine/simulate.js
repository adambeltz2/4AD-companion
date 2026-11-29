import { ROOM_TABLE } from '../data/rooms.js'
import { goblinAmbushEncounter, sleepingGoblinEncounter, wanderingGoblinEncounter } from '../data/monsters.js'
import { createStartingParty } from '../data/classes.js'
import { rollD6 } from '../utils/dice.js'
import { resolveSimpleRoom, resolveSneakPast } from './rooms.js'
import {
  createEncounterState,
  currentActor,
  isLiving,
  isPartyDefeated,
  resolveEnemyAttack,
  resolveHeroAttack,
  resolveHeroHeal,
} from './combat.js'

/**
 * A demonstration run: the same engine functions the player drives by hand,
 * stepped through with nobody at the table. It exists to answer the question a
 * first run leaves open — what does a whole expedition look like, and how does
 * it end? — without inventing any rules the play mode does not already use.
 *
 * It plays the whole procedure, not just the rooms: a wandering-monster check
 * every time the party moves on, and the walk back out through the exit at the
 * end. Those are the two steps a table game has and a practice loop can quietly
 * omit, so the demonstration names them instead of skipping them.
 *
 * Two deliberate differences from a real run, both of them copy on screen:
 * the six rows of the practice table are dealt once each (so a demonstration
 * covers the whole table, where a real run may roll the same row twice and
 * never meet another), and the choices are made for you — the sleeping beast
 * is attacked only while the party is unhurt, and Lay on Hands is spent only
 * when a hero is nearly down.
 *
 * Nothing here touches the saved session or the player's party.
 */
const MAX_STEPS = 500
const WANDERING_ON = 1
const EXIT_NEEDS = 4
const MAX_EXIT_ATTEMPTS = 3

function dealRooms(rng) {
  const rows = [...ROOM_TABLE]
  for (let i = rows.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const swap = rows[i]
    rows[i] = rows[j]
    rows[j] = swap
  }
  return rows
}

function playEncounter(party, enemies, rng) {
  let state = createEncounterState(party, enemies)
  let heroes = party
  let foes = enemies
  let steps = 0

  while (!state.outcome && steps < MAX_STEPS) {
    const actor = currentActor(state, heroes, foes)
    if (!actor) break
    steps += 1

    if (actor.kind === 'enemy') {
      const next = resolveEnemyAttack({ state, party: heroes, enemies: foes, enemyId: actor.entity.id, rng })
      state = next.state
      heroes = next.party
      continue
    }

    const hero = actor.entity
    // The Cleric spends Lay on Hands the way the teaching note advises: not on
    // the first scratch, but when a hero is one hit from falling.
    const worstWounded = heroes
      .filter((h) => isLiving(h) && h.hp < h.maxHp)
      .sort((a, b) => a.hp - b.hp)[0]
    const mend = hero.cls === 'Cleric' && !state.layOnHandsUsed && worstWounded && worstWounded.hp <= 2

    const next = mend
      ? resolveHeroHeal({ state, party: heroes, enemies: foes, heroId: hero.id })
      : resolveHeroAttack({ state, party: heroes, enemies: foes, heroId: hero.id, rng })

    state = next.state
    heroes = next.party
    if (next.enemies) foes = next.enemies
  }

  return {
    log: state.log,
    rounds: state.round,
    outcome: state.outcome ?? 'stalemate',
    party: heroes,
    enemies: foes,
  }
}

/** One d6 each time the party leaves a room. A 1 brings wandering monsters. */
function wanderingCheck(party, rng) {
  const roll = rollD6(rng)
  if (roll !== WANDERING_ON) {
    return { kind: 'travel', roll, narration: `Rolled ${roll} — the corridor stays empty.`, fight: null, partyAfter: party }
  }

  const fight = playEncounter(party, wanderingGoblinEncounter(), rng)
  return {
    kind: 'travel',
    roll,
    narration: `Rolled ${roll} — something is already using this corridor: wandering monsters.`,
    fight,
    partyAfter: fight.party,
  }
}

/** The way out is played too: find the stair, or walk into more of the dark. */
function attemptExit(party, rng) {
  const attempts = []
  let heroes = party
  let escaped = false

  for (let i = 0; i < MAX_EXIT_ATTEMPTS; i += 1) {
    const roll = rollD6(rng)
    if (roll >= EXIT_NEEDS) {
      attempts.push({
        roll,
        narration: `Rolled ${roll} (needed ${EXIT_NEEDS}+) — there it is: the stair you came down by, still open.`,
        fight: null,
      })
      escaped = true
      break
    }

    const fight = playEncounter(heroes, wanderingGoblinEncounter(), rng)
    heroes = fight.party
    attempts.push({
      roll,
      narration: `Rolled ${roll} (needed ${EXIT_NEEDS}+) — the passage doubles back on itself, and something is using it.`,
      fight,
    })
    if (isPartyDefeated(heroes)) break
  }

  return { attempts, escaped, party: heroes }
}

export function simulateRun(rng = Math.random) {
  const rooms = dealRooms(rng)
  let party = createStartingParty()
  const steps = []
  let roomsCleared = 0

  for (let i = 0; i < rooms.length; i += 1) {
    const room = rooms[i]
    let narration = ''
    let decision = ''
    let fight = null

    if (room.type === 'ambush') {
      narration =
        'Two goblins spring from the shadows — contact is already made, so there is no avoiding this one. The room hands straight over to the fight.'
      fight = playEncounter(party, goblinAmbushEncounter(), rng)
      party = fight.party
    } else if (room.type === 'sleeping_beast') {
      const unhurt = party.every((h) => h.hp === h.maxHp)
      if (unhurt) {
        decision = 'The demonstration chooses Attack It — with nobody hurt yet, the party can afford to start the fight on its own terms.'
        narration = 'The party strikes while it sleeps.'
        fight = playEncounter(party, sleepingGoblinEncounter(), rng)
        party = fight.party
      } else {
        decision =
          'The demonstration chooses Sneak Past — with a hero already wounded, a fight is the more expensive of the two risks.'
        const sneak = resolveSneakPast(party, rng)
        narration = sneak.narration
        party = sneak.party
      }
    } else {
      const result = resolveSimpleRoom(room, party, rng)
      narration = result.narration
      party = result.party
    }

    steps.push({ kind: 'room', room, narration, decision, fight, partyAfter: party })
    roomsCleared += 1
    if (isPartyDefeated(party)) break

    // Moving on is its own turn, and the last room has no move after it: from
    // there the party is heading for the door it came in by.
    if (i < rooms.length - 1) {
      const travel = wanderingCheck(party, rng)
      steps.push(travel)
      party = travel.partyAfter
      if (isPartyDefeated(party)) break
    }
  }

  const wiped = isPartyDefeated(party)
  const exit = wiped ? null : attemptExit(party, rng)
  if (exit) party = exit.party

  let outcome = 'escaped'
  if (isPartyDefeated(party)) outcome = 'wiped'
  else if (exit && !exit.escaped) outcome = 'stranded'

  return { steps, party, roomsCleared, exit, outcome }
}
