# Changelog

All notable changes to this project are logged here.

## [Unreleased]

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
