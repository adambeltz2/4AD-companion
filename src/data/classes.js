export const CLASSES = [
  {
    name: 'Warrior',
    baseHp: 8,
    power: 'Shield Wall',
    powerDesc: 'Stands at the front — while he still stands, enemies strike him first.',
    image: 'images/hero-warrior.jpg',
  },
  {
    name: 'Cleric',
    baseHp: 6,
    power: 'Lay on Hands',
    powerDesc: 'Once per fight, mend 2 HP on a wounded ally instead of attacking.',
    image: 'images/hero-cleric.jpg',
  },
  {
    name: 'Rogue',
    baseHp: 5,
    power: 'Ambush',
    powerDesc: 'Scouts ahead of the party — if she strikes first in a fight, her attack always lands.',
    image: 'images/hero-rogue.jpg',
  },
  {
    name: 'Wizard',
    baseHp: 4,
    power: 'Magic Missile',
    powerDesc: "A bolt that never misses — but only 3 castings before the day's magic is spent.",
    image: 'images/hero-wizard.jpg',
  },
]

const NAMES = { Warrior: 'Thane', Cleric: 'Elara', Rogue: 'Vex', Wizard: 'Orin' }

export function createStartingParty() {
  return CLASSES.map((c) => ({
    id: c.name.toLowerCase(),
    name: NAMES[c.name],
    cls: c.name,
    hp: c.baseHp,
    maxHp: c.baseHp,
    ...(c.name === 'Wizard' ? { charges: 3 } : {}),
  }))
}
