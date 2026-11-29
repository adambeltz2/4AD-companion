function makeGoblin(id, name = `Goblin ${id}`) {
  return {
    id: `goblin-${id}`,
    name,
    hp: 3,
    maxHp: 3,
    damage: 1,
    needsRoll: 4,
    image: 'images/monster-goblin.jpg',
  }
}

export function goblinAmbushEncounter() {
  return [makeGoblin('A'), makeGoblin('B')]
}

export function sleepingGoblinEncounter() {
  return [makeGoblin('A')]
}

/**
 * The encounter a failed wandering-monster check produces: the same simplified
 * goblin stat block, arriving in a corridor rather than in a room.
 */
export function wanderingGoblinEncounter() {
  return [makeGoblin('W', 'Wandering Goblin')]
}
