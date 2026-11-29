/**
 * The primer shown before the first room. It exists to make the app's role
 * explicit: it rehearses the dice flow, the book runs the game. Keep the copy
 * ours — never the book's tables, stat blocks or target numbers.
 *
 * The six basics are the spine of the whole tutorial: they are the complete
 * loop of one expedition, in the order it is performed, and every teaching note
 * elsewhere in the app is one of them. Anything past them (character creation,
 * gold, advancement, spell lists, the book's tables) is deliberately out of
 * scope, and the primer says so rather than teaching a little of everything.
 */
/**
 * The six basics by name. Every teaching note in the run is stamped with one
 * of these, so a learner can see which step the screen in front of them is
 * practising. Name the step rather than writing its number at the call site.
 */
export const BASIC = {
  ROOM: 1,
  RESOLVE: 2,
  FIGHT: 3,
  RECORD: 4,
  MOVE: 5,
  EXIT: 6,
}

export const INTRO_BASICS_INTRO =
  'Six steps are the whole game at this level, in the order you perform them. You play all four heroes yourself — solo is the only way this app is meant to be used — and everything else here supports one of those six steps.'

export const INTRO_BASICS = [
  {
    title: 'Roll for the room',
    text: 'One d6 decides what is behind the next door. You never pick the room, and neither does the app: roll once, read the row, accept what it says.',
    where: 'In the app: Roll for the Room.',
  },
  {
    title: 'Resolve what you find',
    text: 'An empty chamber, a locked door, a sleeping beast, an ambush, treasure or a trap. Each has one outcome, and it is recorded before anything else happens.',
    where: 'In the app: the room result panel.',
  },
  {
    title: 'Fight in turn order',
    text: 'Rogue, Warrior, Cleric, Wizard, then the monsters. One action each, one die for it: a class power where it applies, otherwise 4+ to hit for 2 damage.',
    where: 'In the app: the combat panel, one click per turn.',
  },
  {
    title: 'Write the damage down',
    text: 'Every hit goes on the hero sheet the moment it is rolled. Nothing heals between rooms — not the Cleric, not a rest, not the app.',
    where: 'In the app: the party panel mirrors your sheet.',
  },
  {
    title: 'Move on',
    text: 'Leaving a room is a turn of its own: one d6, and a 1 means wandering monsters find you on the way. Expeditions are lost to this roll as often as to the room.',
    where: 'In the app: Watch a run, between rooms.',
  },
  {
    title: 'Leave through the exit',
    text: 'The expedition ends when you decide it has taken enough — and then you still have to find the stair you came in by: 4+ on one d6, and a miss is another wrong turning with monsters on it.',
    where: 'In the app: Watch a run, at the end.',
  },
]

export const INTRO_SCOPE =
  'This tutorial teaches those six and stops. Character creation, gold and shops, experience and advancement, magic beyond the four class powers, and the book\'s own tables are out of scope on purpose: learn them from the book, and rehearse the order you roll in here.'

export const INTRO_SECTIONS = [
  {
    title: 'Before your first room',
    intro: 'Nothing here replaces a turn at the table. Have these within reach before you press anything.',
    items: [
      {
        term: 'Your copy of the book, open',
        text: 'It holds the real tables — rooms, monsters, treasure and advancement. The app never copies them, so at the table the book is the only authority.',
      },
      {
        term: 'One d6, a pencil and an eraser',
        text: 'Almost everything in this game resolves on a single six-sided die. The app rolls its own for practice; at the table, you roll yours.',
      },
      {
        term: 'Paper for a map',
        text: 'Every room is drawn as you enter it. Graph paper keeps the squares honest, and the map is how you find the exit again — Printables has a grid.',
      },
      {
        term: 'A sheet per hero',
        text: 'Name, class, hit points and the one power that class brings. Four lines on a page is enough to start; Printables has a party sheet.',
      },
    ],
  },
  {
    title: 'The four heroes you are given',
    intro:
      'One of each core class, already built and named. The lesson is the order they act in, not how they were made.',
    items: [
      {
        term: 'Thane, the Warrior — 8 HP',
        text: 'Shield Wall: while he stands, enemy strikes land on him first. He is why the fighting rank holds.',
      },
      {
        term: 'Elara, the Cleric — 6 HP',
        text: 'Lay on Hands: once a fight, mend 2 HP on a wounded ally instead of attacking.',
      },
      {
        term: 'Vex, the Rogue — 5 HP',
        text: 'Ambush: she acts first, and her opening strike lands without a roll.',
      },
      {
        term: 'Orin, the Wizard — 4 HP',
        text: 'Magic Missile: 2 damage that never rolls to hit, three charges for the whole session. Once they are spent, his strike is the weakest in the party.',
      },
    ],
  },
  {
    title: 'Dice in the app, tables in the book',
    intro: 'This page is a rehearsal space. It shows the shape of each step; you repeat that shape with your own book and dice.',
    items: [
      {
        term: 'The book picks, the app rehearses',
        text: 'When the book calls for the next room, roll on its table and follow what it says. The app runs a six-entry practice table with the same rhythm — roll once, read the row, accept the result.',
      },
      {
        term: 'Every action resolves the same way',
        text: 'Declare it, roll one die, read the number, apply the outcome. The app\'s "4+ to hit" is that shape and nothing more; the book supplies its own target numbers and modifiers, and those count at your table.',
      },
      {
        term: 'Write it down as it happens',
        text: 'Damage taken, a hero downed, a room cleared — copy it onto your own sheet the moment it lands. Recording as you go is the habit most players learn the hard way.',
      },
      {
        term: 'If the two disagree, the book wins',
        text: 'The room table and the monster numbers here are simplified stand-ins written for practice. Where they differ from your book, the book is correct and the app is the dry run.',
      },
    ],
  },
]

export const INTRO_CLOSING =
  'If the app and the book ever disagree, the book is right. Keep this open beside the book, not in place of it — the point of the rehearsal is the turn you take at the table, dice in hand.'
