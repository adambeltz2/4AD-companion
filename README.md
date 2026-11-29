# Four Against Darkness — Web Tutorial System

A lightweight, purely client-side web app that acts as an interactive
companion to the solo tabletop RPG **Four Against Darkness**. It
pits a preset party of four against a procedural dungeon: every room is
decided by a real d6 roll, and fights are resolved one real attack roll at
a time — not a scripted "choose your own adventure" branch. It's a
companion to the rulebook, not a replacement for it.

**Solo only.** One person runs all four heroes, which is the way the game is
usually learned. The app has no mode for splitting the party between players,
and the tutorial is written for a single person at the table.

Built for personal use, runs entirely in the browser (no backend/database).

**[Play the live app →](https://adambeltz2.github.io/4AD-companion/)**

## Learning Tool, Not a Rulebook
This is a rehearsal space for the dice flow, meant to sit open beside your
copy of Four Against Darkness — not in place of it. Every screen carries a
short "Rule behind it" note explaining what the step is teaching: why the
room is rolled rather than chosen, when a class power replaces a dice roll,
why the Warrior soaks enemy attacks, and which result belongs on your sheet.
Each note is stamped with the number of the primer basic it belongs to, so the
screen in front of you says which of the six steps you are practising.

The primer opens with the six basics, numbered in the order you perform them —
roll for the room, resolve what you find, fight in turn order, write the damage
down, move on, leave through the exit — states that you play all four heroes
yourself, and says plainly that the tutorial stops there: character creation, gold, advancement, extra magic and the book's
own tables belong to the book.
If you have not played a run before, **Watch a run** plays one end to end so
you can see the loop and its two endings before taking a turn yourself.

The six-entry room table and the goblin stat block here are deliberate
simplified stand-ins, not the book's own tables, so the app can never become
a substitute for the real thing. At your table, roll on the book's tables and
use this to practise the procedure and check your arithmetic.

## Tech Stack
- **React** — UI and party/combat state management
- **Vite** — dev server and static build
- **Tailwind CSS 4** — fantasy storybook styling, via `@tailwindcss/vite`

## The Common Four
A fixed, balanced starting party — no character creation step yet (see
`backlog.md`):

| Class | HP | Power |
|---|---|---|
| Warrior (Thane) | 8 | Shield Wall — draws enemy attacks while he's alive |
| Cleric (Elara) | 6 | Lay on Hands — once per fight, heal 2 HP instead of attacking |
| Rogue (Vex) | 5 | Ambush — always acts first; her opening strike always lands |
| Wizard (Orin) | 4 | Magic Missile — auto-hits, 3 charges for the whole session |

## How It Plays
1. **Roll for the Room** — a d6 roll against a 6-entry room table decides
   what's behind the next door (empty, locked door, sleeping beast,
   goblin ambush, treasure, trap).
2. **Resolve it** — some rooms resolve instantly (a trap roll, a Rogue
   picking a lock); a goblin ambush or a sleeping beast you choose to
   attack drops you into real combat.
3. **Combat** — each living hero acts in turn (Rogue, Warrior, Cleric,
   Wizard), rolling a real d6 (needs 4+) or using their class power;
   surviving enemies then roll back against the party. Repeats until one
   side is defeated.
4. **Game over** — a full party wipe ends the run, with a one-click restart.

Not sure how a run is supposed to finish? **Watch a run** (from the primer or
the status bar) plays a whole practice dungeon through the same rules — every
room type once, fights resolved roll by roll, a wandering-monster check on
every move between rooms, and the walk back out through the exit — and stops
on the ending: escaped, still inside, or wiped. It is a demonstration only;
your own party and saved progress are untouched.

## Printables
**Printables** (status-bar link) prints two pages for the table, in black and
white on A4:

- **Dungeon map grid** — 37 × 46 five-millimetre squares, a heavier rule every
  five, a header for expedition/date/rooms explored, and a key for doors,
  monsters, treasure, traps and the stairs in. The grid is vector, so it prints
  even with "background graphics" switched off.
- **Party sheet** — one block per hero with a blank name, the class power, a box
  per hit point to cross off, casting boxes for the Wizard, and an eight-row
  expedition log underneath.

## Getting Started
```bash
npm install
npm run dev      # start the Vite dev server
npm run build    # produce a static production build
npm test         # run the Vitest unit tests
```

## Project Structure
```
src/
  components/   # PartyPanel, RoomDraw, CombatView, GuideNote, MarchingOrder,
                # Intro, SimulatedRun, Resources, PrintSheets
  engine/       # combat.js, rooms.js, simulate.js — pure, unit-tested logic
  data/         # classes.js, rooms.js, monsters.js
public/
  images/       # woodcut portraits and the marching-order illustration
```

## Contributing / Development Workflow
Development follows `CLAUDE.md`:
- Work is tracked and prioritized in `backlog.md`.
- New feature ideas, edge cases, or non-critical bugs found along the way
  are logged in `backlog.md` rather than built ad hoc.
- Each notable change gets an entry in `CHANGELOG.md`.
