export const ROOM_TABLE = [
  { roll: 1, type: 'empty', label: 'Empty chamber', detail: 'Dust and silence — nothing here.' },
  { roll: 2, type: 'locked_door', label: 'Locked door', detail: "A rogue's trade: pick it or leave it shut." },
  { roll: 3, type: 'sleeping_beast', label: 'Sleeping beast', detail: 'A lone goblin dozes in the corner.' },
  { roll: 4, type: 'ambush', label: 'Goblin ambush', detail: 'Two goblins spring from the shadows.' },
  { roll: 5, type: 'treasure', label: 'Treasure alcove', detail: 'Gold glints in the torchlight — no danger here.' },
  { roll: 6, type: 'trap', label: 'Trapped corridor', detail: 'The floor tiles look... off.' },
]

export function findRoom(roll) {
  return ROOM_TABLE.find((r) => r.roll === roll)
}
