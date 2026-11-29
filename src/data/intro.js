/**
 * The primer shown before the first room. It exists to make the app's role
 * explicit: it rehearses the dice flow, the book runs the game. Keep the copy
 * ours — never the book's tables, stat blocks or target numbers.
 */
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
        text: 'Rooms are recorded as you explore them. Graph paper keeps the squares honest; a plain page and a rough sketch works just as well.',
      },
      {
        term: 'A sheet per hero',
        text: 'Name, class, hit points, and the one power that class brings. If you are not using printed sheets, four lines on a page is enough to start.',
      },
      {
        term: 'A decision about who is playing',
        text: 'Solo is the usual way to learn — you run all four heroes yourself. Co-op works too: split the heroes between you and take turns declaring actions out loud.',
      },
    ],
  },
  {
    title: 'Why the party is these four',
    intro:
      'The app hands you one hero of each core class, already built and named. Nothing about that choice is random.',
    items: [
      {
        term: 'One hero per job',
        text: 'Thane the Warrior is the wall — Shield Wall makes enemies swing at him first while he stands. Elara the Cleric gives damage back to the party instead of only losing it (Lay on Hands, once a fight). Vex the Rogue opens what is locked and strikes first (Ambush, an auto-hitting opening blow). Orin the Wizard answers armour with damage that never rolls to hit (Magic Missile, three charges a session).',
      },
      {
        term: 'The gaps are the point',
        text: 'Each class covers a hole the others cannot. No Warrior and every hit lands on someone fragile; no Cleric and damage only ever travels one way; no Rogue and locks eat the dice you needed for goblins; no Wizard and the last kill of a fight becomes a coin toss. A balanced four is the forgiving way to learn.',
      },
      {
        term: 'Hit points follow the job',
        text: 'Warrior 8, Cleric 6, Rogue 5, Wizard 4. The hero who is expected to absorb the blows gets the most room to absorb them — so when the party takes damage, the reason is usually the same reason it survives.',
      },
      {
        term: 'Why Orin walks at the back',
        text: 'The Wizard has the fewest hit points and, once his charges are gone, the weakest attack in the party. The marching order shown below the party is the one to copy: Vex ahead scouting, Thane in the fighting rank, Elara in the middle where she can reach anyone, Orin behind everyone. The back rank is not a demotion — it is where the party can least afford a casualty.',
      },
      {
        term: 'No character creation, on purpose',
        text: 'A fixed party removes one variable, so the first sessions teach only the part that is genuinely fiddly: the order in which dice are rolled and damage is written down. Building your own four is a later addition, not an oversight.',
      },
    ],
  },
  {
    title: 'Dice in the app, tables in the book',
    intro: 'This page is a rehearsal space. It shows the shape of each step; you repeat that shape with your own book and dice.',
    items: [
      {
        term: 'The book picks, the app rehearses',
        text: 'When the book calls for the next room, roll on its table and follow what it says. The app runs a six-entry practice table with the same rhythm — roll once, read the row, accept the result — so the habit is already in place when the book\'s richer table is in front of you.',
      },
      {
        term: 'Every action resolves the same way',
        text: 'Declare it, roll one die, read the number, apply the outcome. The app\'s "4+ to hit" is that shape and nothing more; the book supplies its own target numbers and modifiers, and those are the ones that count at your table.',
      },
      {
        term: 'What the app deliberately leaves out',
        text: 'Gold, treasure values, experience, advancement and the book\'s monster stat blocks are not modelled here. They belong on your sheet and in the book, so the app only rehearses the flow of a room and a fight.',
      },
      {
        term: 'Write it down as it happens',
        text: 'Anything the app narrates — damage taken, a hero downed, a room cleared — copy onto your own sheet the moment it lands. Recording as you go is the habit most players learn the hard way.',
      },
      {
        term: 'If the two disagree, the book wins',
        text: 'The room table and the monster numbers here are simplified stand-ins written for practice. Where they differ from your book, the book is correct and the app is the dry run.',
      },
    ],
  },
  {
    title: 'The loop once you begin',
    intro: 'Four steps, repeated until the expedition ends — the same four you will be running by hand.',
    items: [
      {
        term: 'Draw a room',
        text: 'One roll decides what is beyond the door. You never choose the next room, and neither does the app.',
      },
      {
        term: 'Resolve it',
        text: 'An empty chamber, a locked door, a trap, a choice — one roll, then an outcome you record.',
      },
      {
        term: 'Fight, when it comes to that',
        text: 'One click per hero and per enemy, in order, each with its own roll. Rounds repeat until one side is down. The app enforces the order; at the table, that order is your job.',
      },
      {
        term: 'Go deeper',
        text: 'Mark the room cleared and draw again. Every move between rooms also carries a wandering-monster roll, and the run ends two ways: the party is wiped, or you decide the expedition has taken enough and play the walk back out. Watch a Run plays both out if you want to see them before doing it yourself.',
      },
    ],
  },
]

export const INTRO_CLOSING =
  'If the app and the book ever disagree, the book is right. Keep this open beside the book, not in place of it — the point of the rehearsal is the turn you take at the table, dice in hand.'
