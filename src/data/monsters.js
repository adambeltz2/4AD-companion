function makeGoblin(id) {
  return {
    id: `goblin-${id}`,
    name: `Goblin ${id}`,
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
