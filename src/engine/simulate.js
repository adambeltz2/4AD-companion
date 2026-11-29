import { ROOM_TABLE } from '../data/rooms.js'
import { goblinAmbushEncounter, sleepingGoblinEncounter } from '../data/monsters.js'
import { createStartingParty } from '../data/classes.js'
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

export function simulateRun(rng = Math.random) {
  let party = createStartingParty()
  const steps = []

  for (const room of dealRooms(rng)) {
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

    steps.push({ room, narration, decision, fight, partyAfter: party })
    if (isPartyDefeated(party)) break
  }

  const outcome = isPartyDefeated(party) ? 'wiped' : 'cleared'
  return { steps, party, outcome }
}
