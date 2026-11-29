# Changelog

All notable changes to this project are logged here.

## [Unreleased]

### Numbered Teaching Notes
- Every "Rule behind it" callout now says which of the primer's six basics it
  is teaching, as a boxed numeral plus that step's own title: `GuideNote` takes
  `basic` and reads the wording from `INTRO_BASICS`, so the label cannot drift
  from the primer. `BASIC` in `src/data/intro.js` names the six steps so call
  sites say `BASIC.FIGHT` rather than a bare 3.
- Room notes carry their own step in `ROOM_TABLE` (`basic`): empty, locked door
  and sleeping beast are step 2, the ambush hands straight to combat so it is
  step 3, and treasure and trap are step 4 because their point is what reaches
  the sheet. `basicForNote` maps a note's text back to its step, which is how a
  resumed run still labels itself — the save record keeps only the note text,
  so there is no second field to fall out of sync.
- Labelled the rest to match: draw screen 1, combat 3, party marching order 2,
  printables 4, wandering check 5, exit and the ending 6 (including a wipe,
  which ends the expedition rather than a step in it).

### Solo Only
- Stated the mode outright instead of leaving it implied. `INTRO_BASICS_INTRO`
  now says one person plays all four heroes and that solo is the only way the
  app is meant to be used; README and `CLAUDE.md` describe the game as a solo
  RPG and record that co-op, per-player hand-off and copy addressed to several
  players are out of scope.

### The Basics, Numbered
- Rewrote the primer as a tutorial with a spine instead of an essay. It now
  opens with `INTRO_BASICS`: the six steps of one expedition in the order they
  are performed — roll for the room, resolve what you find, fight in turn order,
  write the damage down, move on, leave through the exit — each with a line on
  where in the app it is rehearsed.
- Added `INTRO_SCOPE` under that list, stating what the tutorial deliberately
  does not teach (character creation, gold and shops, experience and
  advancement, magic beyond the four class powers, the book's own tables), so
  the app stops claiming to cover the game.
- Cut the primer material that explained more than the basics: the essay on why
  the classes complement each other, the co-op variations (the app is solo
  only), the statement that
  no character creation exists "on purpose", and the separate four-step loop
  section that the six basics now supersede. The four classes keep one line
  each — name, hit points, power — because those are what the run uses.
- Every teaching note in the run already maps to one of the six; none were
  added or removed.

### Printables
- Added a **Printables** panel (status-bar link, `src/components/Resources.jsx`)
holding the two pages that leave the screen and go on the table.
- Dungeon map grid (`PrintSheets.jsx`): one A4 page of 37 × 46 five-millimetre
squares with a heavier rule every five, a header for expedition/date/rooms
explored, and a key for doors, monsters, treasure, traps and the stairs in. Drawn
as vector `<svg>` lines so it prints without "background graphics" enabled.
- Party sheet: a block per preset class with a blank name line, the class power
written out, one box per hit point to cross off, three casting boxes for the
Wizard, and two ruled gear lines — over an eight-row expedition log and a note
that these stats are the app's simplified stand-ins.
- Printing is a `data-print` attribute on `<body>` plus `@media print` rules in
`src/index.css`: the app's header and main are hidden and only the requested
sheet is shown, so no chrome or UI text reaches the paper. `Print Both` puts the
sheet on a second page via `break-before`.

### Black and White
- The whole app is now monochrome: every `@theme` token in `src/index.css` is a
neutral grey, so `parchment` reads as paper (`#ffffff`–`#c9c9c9`) and `ink` as
type (`#a1a1a1`–`#000000`). The page background, panel shadow and vignette lost
their warm browns with them.
- The amber primary buttons had no monochrome equivalent that read as primary,
so they became `fantasy-panel-inverse` — a filled ink panel with paper text.
Weight, not hue, now marks the way forward.
- The illustrations (marching order, hero portraits, monsters) carry a
`grayscale` filter, so the pictures belong to the same black-and-white page.
- The damaged-health bar reads as mid grey and the healthy one as black, which
keeps the party's condition legible without colour.

### Watch a Run
- The demonstration now plays the whole procedure, not only the rooms: a
wandering-monster check (one d6, a 1 brings a `Wandering Goblin`) after every
room but the last, shown whether or not it finds anything, and an exit
sequence at the end — one d6, 4+ to find the stair back out, and a failed roll
means another wrong turning with wandering monsters on it. A run can now
finish `escaped` (walked out), `stranded` (alive, still inside after three
wrong turnings) or `wiped`.
- Added `WANDERING_GUIDE`, `EXIT_GUIDE` and `EXIT_CHECKLIST` to
`src/data/rooms.js`, so the two steps a practice loop can silently skip are
named on screen: what the per-move roll is for, that leaving is a decision with
a roll and a cost, and what to write down before closing the book.
- Added a demonstration expedition that plays itself: `src/engine/simulate.js`
steps the same resolvers a player clicks — room draws, class powers, enemy
attacks, the Cleric's heal decision — with a named party of its own, and
returns the whole transcript instead of one step. It deals the six rows of
the practice table once each, so a demonstration shows every room type, where
a real run can roll the same door twice and never meet another.
- The demonstration makes its own choices out loud: it attacks the sleeping
beast only while nobody is hurt, sneaks past once a hero is wounded, and
spends Lay on Hands only when someone is one hit from falling — the judgement
the teaching notes ask the player to make.
- Added `src/components/SimulatedRun.jsx`, reachable from **Watch a run** in
the status bar and from the primer. Each room shows its narration, the round-
by-round fight log and the same "Rule behind it" note the live room uses, and
the transcript closes on the ending — all six rooms cleared, or the party
wiped partway through — with rooms cleared, heroes standing, fights fought and
spells left. Nothing in it touches the saved session or the party on the page.

### Persistence
- An in-progress run now survives a page reload. `src/utils/storage.js` keeps
one versioned record in `localStorage` — phase, party (hit points and the
Wizard's remaining charges), rooms explored, the current room's narration and
teaching note, and the live encounter (enemy hit points, round, turn queue and
log) — rewritten after every change, so a reload mid-fight resumes on the same
round with the same damage already dealt.
- The encounter moved from `CombatView`'s local state up into `App.jsx`
(`encounter` = `{ enemies, state }`, with the panel reporting each resolved
step back up), so there is one place that knows the state of a fight and one
place to save it from.
- Restart clears the record, and a run that has not been started yet is never
written at all, so a reload from a pristine page still reaches the primer. A
record that will not parse, or that was written by an older version, is
discarded rather than restored; an unavailable store (private browsing, full
quota) is ignored so persistence can never break the app.

### Onboarding
- The run now opens on a primer instead of the first room: what to have on the
table (book, d6, pencil, map paper, a sheet per hero, solo-or-co-op), why the
preset party is these four classes and why Orin marches at the back, and how
the work splits between the app and the book — the app rehearses the roll →
read → record rhythm, while the book owns the real tables, monster stats,
treasure and advancement. It closes on the rule that matters: if the two
disagree, the book wins.
- Added `src/components/Intro.jsx` and `src/data/intro.js`; `App.jsx` now opens
on the primer ahead of `room_draw`, so it shows before the first draw and on
every reload (there is no session persistence yet), but not when a player
restarts after a wipe.
- Added a small **How this works** link to the run's status bar, so the primer
can be reopened at any point after setting out. Opening it hides the run rather
than unmounting it — a fight's damage lives in `CombatView`, so unmounting
would hand the enemies their hit points back — and the panel's button reads
"Back to the Run" instead of "Set Out" when it was opened that way.

### Mobile Layout
- Squeezed the new artwork so it no longer buries the next action on a phone:
  party portraits are a small inline thumbnail below the `sm` breakpoint
  (full square portrait above it), the marching-order illustration is a
  short banner instead of a 16:9 block, and the header and panel spacing
  are tighter on small screens. On phones the marching-order panel also
  moves below the current phase, and the room panel's button sits above its
  reference table, so "Roll for the Room" is reachable without scrolling
  past the art and the tables.

### Fixes
- A party wiped outside combat (a trap, a failed sneak) left the run on a
  "Continue Deeper" button with nobody alive and no way forward. Non-combat
  room resolution now checks `isPartyDefeated` and lands on the game-over
  screen, which also shows the narration that did the killing.
- The turn queue kept entries for actors that died before their turn, so a
  goblin cut down by the Rogue's opening strike still showed a clickable
  "Attacks" button that burned a click and advanced the round without
  rolling. `finalizeStep` now drops any entry whose actor is no longer
  alive (and `currentActor` skips one as a guard), so only the living are
  offered a turn.
- Replaced the defeat test that asserted on a hand-built wiped array with
  one that actually plays the encounter out — a party on 1 HP each against a
  troll it cannot kill — and asserts the run only ends when the last hero
  falls.

### Artwork
- Added woodcut illustrations under `public/images/`: one portrait per class
  (rendered on the party cards), a goblin portrait (rendered on the enemy
  cards during combat), and a wide marching-order illustration. The hero and
  monster portraits are decorative (`alt=""`) because the name sits beside
  them; the marching-order image carries a descriptive alt.
- Added `src/components/MarchingOrder.jsx` — the illustration, the four-step
  order (Vex scouting, Thane in the fighting rank, Elara in the middle, Orin
  at the rear) and a `GuideNote` on why the order is a live decision rather
  than a formality.
- Every image URL resolves through `import.meta.env.BASE_URL`, so assets
  work under the `/4AD-companion/` GitHub Pages base instead of breaking on a
  bare `/images/...` path.

### Teaching Notes
- Reframed the app around its actual purpose — a learning tool that
  accompanies a playthrough rather than a replacement for the book. Every
  phase now renders a "Rule behind it" callout (`src/components/GuideNote.jsx`)
  explaining the mechanic being rehearsed: roll-then-read room draws, when a
  class power replaces a d6, Shield Wall drawing enemy attacks, the cost of
  spending Magic Missile charges, and what belongs on the player's sheet.
- Moved the per-room explanation onto the data (`teaches` in
  `src/data/rooms.js`, plus the sneak-past note) so a room's copy and its
  teaching note stay in sync in one place.
- Added a header line and a README section stating plainly that the practice
  table and monster stats are simplified stand-ins, not the book's tables.

### Deployment
- Added a GitHub Pages workflow (`.github/workflows/deploy.yml`) that installs
  from the lockfile, runs the Vitest suite, builds with `vite build`, and
  publishes `dist/`. Pages had been pointed at the source branch, which served
  unbundled JSX through `index.html` and rendered a blank page; it now needs
  its source set to "GitHub Actions".

### Project Reboot — Real-Combat Rebuild
The original GitHub repository was deleted (confirmed via a 404 from the
GitHub API on the repo itself, and an empty local checkout) and was not
recoverable. This is a ground-up rebuild rather than a restoration,
informed by a design pivot discussed before the loss: the original
branching "choose your own adventure" JSON scenario engine didn't feel
like playing Four Against Darkness, so this version is built around real,
repeatable mechanics instead.

- Scaffolded a fresh Vite + React + Tailwind CSS 4 project; restored the
  aged-parchment visual theme (`fantasy-panel`, `parchment-bg`,
  `fantasy-divider` Tailwind v4 `@utility` classes, Cinzel + EB Garamond
  via Google Fonts) to match the original's look and feel.
- Added a fixed starting party of "the common four" (`src/data/classes.js`):
  Warrior/Thane (Shield Wall), Cleric/Elara (Lay on Hands), Rogue/Vex
  (Ambush), Wizard/Orin (Magic Missile, 3 charges/session). No character
  creation step yet — logged to `backlog.md`.
- Added a pure, fully unit-tested combat engine (`src/engine/combat.js`):
  a per-encounter turn queue (Rogue → Warrior → Cleric → Wizard → living
  enemies), real d6 attack resolution (needs 4+ to hit), the Warrior
  drawing enemy attacks while alive, Rogue's auto-hit opening strike,
  the Wizard's charge-limited auto-hit spell with a weaker melee
  fallback once spent, and Cleric healing. Each UI click resolves exactly
  one queue entry.
- Added a pure room-resolution engine (`src/engine/rooms.js`): a 6-entry
  d6 room table (`src/data/rooms.js`) drives empty/locked-door/
  treasure/trap outcomes directly, while a goblin ambush or an
  attacked sleeping beast hands off into real combat
  (`src/data/monsters.js`).
- Wired it all into an open-ended dungeon loop in `App.jsx`:
  room draw → resolve/combat → next room, with a game-over screen and
  one-click restart on a full party wipe.
- 30 Vitest unit tests across `dice.js`, `combat.js`, and `rooms.js`, all
  passing; verified the full loop (room draws, a goblin-ambush combat
  through to victory, 40 consecutive rooms with the Warrior tanking
  damage and the Wizard's charges depleting correctly) via Playwright
  against a running dev server, with no console errors.
