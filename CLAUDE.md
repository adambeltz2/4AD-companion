# CLAUDE.md: System Instructions & Agent Protocols

## 1. Core Objective & Mindset
Act as a senior software engineer. Optimize for correctness, robust solutions, and minimal assumptions. Investigate before writing code, reuse existing utilities before building new ones, and fix root causes rather than symptoms.

## 2. Project Overview
**Four Against Darkness — Web Tutorial System** is a lightweight, purely client-side companion to the solo tabletop RPG **Four Against Darkness**. It does not replace the rulebook or claim credit for the game — it accompanies it.

**Solo only.** One player runs all four heroes; there is no co-op mode, no per-player hand-off and no copy written for a group splitting the party. Do not add one, and do not write teaching copy that addresses several players.

This is a **rebuild**. The original version (see `CHANGELOG.md`'s pre-reboot notes, recovered from conversation history after the original GitHub repo was deleted) used a hand-authored branching "choose your own adventure" JSON graph for its tutorial scenario. That felt too far from actually playing Four Against Darkness, so this version is built around **real, repeatable mechanics** instead of a fixed story:

1. **Room Draw** — each room is decided by a real d6 roll against a room table, not a hand-picked branch.
2. **Real Combat** — individual heroes take individual turns, each with their own d6 attack roll (need 4+ to hit) or a class power; enemies roll back against the party using the same rules.

There is currently **no character creation step** — the party is a fixed, balanced preset of "the common four" classes (Warrior, Cleric, Rogue, Wizard), each with a signature power. See `backlog.md` for deferred ideas (character creation, equipment/gold economy, more room types, persistence).

### Core Architecture
- **Party State:** 4 heroes (`id`, `name`, `cls`, `hp`, `maxHp`, plus a `charges` counter for the Wizard), held in `App.jsx` and passed down.
- **Phase State:** `App.jsx` is a small state machine — `room_draw → (room_result | sleeping_choice | combat) → room_draw`, with `game_over` on a full party wipe. The pre-run primer (`Intro.jsx`, copy in `src/data/intro.js`) is a numbered tutorial: `INTRO_BASICS` is the spine — the six steps of one expedition in the order they are performed (roll the room, resolve it, fight in turn order, write the damage down, move on, leave through the exit) — followed by table setup, the four heroes and how the book and the app divide the work, and closing with `INTRO_SCOPE`, which states what the tutorial deliberately does not teach (character creation, gold, advancement, extra magic, the book's tables). Every teaching note in the run is one of those six; do not add a seventh step or teach past the scope note. The primer also says outright that one person plays all four heroes — solo is the only mode. It opens before the first room and reopens from the run's **How this works** link; it is a `primer` flag, not a phase, and it hides the run instead of unmounting it so a combat in progress keeps its state. A wipe-to-restart skips it.
- **Engine layer (`src/engine/`) is pure, UI-free, and fully unit-tested:**
  - `combat.js` — dice-roll resolution, damage/heal, enemy targeting (the Warrior always draws enemy attacks while he's alive — Shield Wall), the per-encounter turn queue, and the three step resolvers (`resolveHeroAttack`, `resolveHeroHeal`, `resolveEnemyAttack`) that a component calls once per click.
  - `rooms.js` — resolution for the non-combat room outcomes (empty, locked door, treasure, trap) and the "sneak past" choice.
- **Component layer (`src/components/`) orchestrates the pure engine functions and renders one encounter/room at a time:** `RoomDraw`, `CombatView`, `PartyPanel`, `Intro` (the primer), `SimulatedRun` — the demonstration expedition — `Resources` (the printables panel) and `PrintSheets` (the two printable pages, always in the DOM, hidden on screen), plus `GuideNote`, the teaching callout every phase renders, because the app is a rehearsal space beside the book, not a replacement for it. Each room's copy and its teaching note live together in `src/data/rooms.js` (`teaches`, plus the `basic` step it teaches).
- **Every teaching note is numbered.** `GuideNote` takes `basic` (one of `BASIC` in `src/data/intro.js`) and prints the step's numeral with its title read from `INTRO_BASICS`, so a learner can see which of the six they are practising, and the label can never disagree with the primer. Name steps as `BASIC.FIGHT`, not `3`. A room's step is stored on its `ROOM_TABLE` entry; the live run keeps only the note's text in state and in the save record, and `basicForNote` maps that text back to its step, so do not add a parallel stored field for it.
- **Demonstration run (`src/engine/simulate.js`):** pure and separate from the player's run. It deals each of the six table rows once, drives the same resolvers with its own fresh party, rolls a wandering-monster check on every move between rooms (a 1 brings a wandering goblin), plays the exit at the end (4+ to find the stair; a miss is another wrong turning with monsters on it), and returns a room-by-room transcript ending in `escaped`, `stranded` or `wiped`. It never writes to the save record, and it must never invent rules the play mode does not use — the only differences are the dealt order and the choices it makes out loud.
- **Teaching content is ours, not the book's.** The room table and monster stats are deliberately simplified stand-ins. Never copy the rulebook's own tables or stat blocks into this app.
- **Printables:** `PrintSheets.jsx` renders a 5 mm dungeon-map grid (vector `<svg>`, not a CSS background — browsers drop backgrounds unless "background graphics" is ticked) and a party sheet built from `CLASSES`. Both are `display: none` on screen; `@media print` in `src/index.css` hides `header`/`main` when `<body>` carries `data-print` (`map` | `party` | `both`) and shows the requested sheet. The print buttons set that attribute and call `window.print()`; it is cleared on `afterprint` and on unmount.
- **Assets:** illustrations live in `public/images/` and are referenced as `${import.meta.env.BASE_URL}images/<file>`. The app ships under the `/4AD-companion/` Pages base, so a bare `/images/...` path silently breaks in production.

### The Common Four
| Class | HP | Power |
|---|---|---|
| Warrior (Thane) | 8 | **Shield Wall** — enemies target him first while he's alive. |
| Cleric (Elara) | 6 | **Lay on Hands** — once per fight, mend 2 HP on the most-wounded ally instead of attacking. |
| Rogue (Vex) | 5 | **Ambush** — always acts first in a fight; her first strike in the encounter auto-hits. |
| Wizard (Orin) | 4 | **Magic Missile** — auto-hits for 2 damage, 3 charges total (persists across the whole session); once spent, falls back to a weak needs-5+ melee strike for 1 damage. |

### Combat Resolution
Every encounter builds a turn queue (Rogue, Warrior, Cleric, Wizard — living members only — then living enemies), and a UI click resolves exactly one queue entry via `resolveHeroAttack` / `resolveHeroHeal` / `resolveEnemyAttack`. A standard attack needs a **4+ on a d6** to hit. The queue rebuilds each round from whoever is still alive on both sides, and `finalizeStep` drops any entry whose actor died before its turn, so a defeated enemy never gets a clickable turn; the encounter ends the moment one side is fully defeated (checked after every single step, not just at round boundaries).

### Current Status & Next Steps
See `backlog.md` for the live prioritized list and `CHANGELOG.md` for history — both are the source of truth for what's done vs. planned, not this section.

## 3. Formatting & File Standards
- **External Links:** markdown/HTML external links open in a new tab (`target="_blank"`).
- Do not narrate every trivial tool call. Explain only when asked, after the code.

## 4. Scope Management & Backlog Protocol
- New feature ideas, edge cases, or non-critical bugs get logged in `backlog.md`, not built ad hoc.
- Keep changes confined to the explicit objective of the current task.
- Tag backlog items: `[BUG]`, `[FEATURE]`, `[REFACTOR]`, `[DEBT]`.

## 5. Technology Stack & Environment Rules
- **Primary Ecosystem:** React + Vite, client-side only — no backend or database.
- **Styling:** Tailwind CSS 4 — black-and-white ink-on-paper, double-bordered "fantasy-panel" aesthetic (`src/index.css`), Cinzel (headings) + EB Garamond (body). The `@theme` tokens are neutral greys only (`parchment` = paper, `ink` = type); there is no hue anywhere, illustrations carry a `grayscale` filter, and the primary action is distinguished by weight (`fantasy-panel-inverse`, filled ink) rather than colour. Adding a coloured token breaks the scheme.
- **Data Storage:** component state in `App.jsx`, mirrored to `localStorage` under one versioned key by `src/utils/storage.js` — phase, party (hit points and the Wizard's charges), rooms explored, the current narration/guide note, and any live encounter (`{ enemies, state }`, also held in `App.jsx` so a fight survives a reload). Every change rewrites the record; an unstarted run is never saved and a wipe-restart clears it. Restored runs resume without the primer.
- **Infrastructure:** static hosting only (GitHub Pages). No servers, containers, or cloud infra.
- **Dependencies:** don't add a new one unless the runtime truly lacks the capability.

## 6. Security & State Changes
- Never make destructive or breaking changes without confirmation.
- Keep changes focused and atomic; don't overwrite unrelated work.
- Never expose secrets, API keys, or credentials in source, logs, or commits.
