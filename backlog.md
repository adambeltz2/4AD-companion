# Backlog

## Unscheduled / Ideas
- [FEATURE] Character Creation wizard — let the player build their own
  party (class pick, starting-gold roll, equipment shop) instead of the
  fixed "common four" preset. Affected files: new `components/`, `App.jsx`.
- [FEATURE] Gold and equipment economy — treasure rooms currently have no
  mechanical effect; locked doors give no reward. Needs a gold resource
  and a shop/inventory system before this is worth building out.
- [FEATURE] `localStorage` session persistence so an in-progress run
  survives a page reload (the original pre-reboot version had this via
  `src/utils/storage.js` — reintroduce once the core loop is stable).
  Affected files: `App.jsx`.
- [FEATURE] More room types and monster variety — currently only goblins,
  and only 2 of the 6 room-table entries can trigger combat. Affected
  files: `src/data/monsters.js`, `src/data/rooms.js`.
- [FEATURE] Guide-heavy rules teaching — the original version had a
  `GuideNote` callout explaining the real FAD mechanic behind every step,
  written to assume zero prior tabletop/dice-game knowledge. Worth
  reintroducing once the new real-combat loop settles, since the mechanics
  are now closer to the actual rulebook and easier to explain accurately.
- [DEBT] No automated browser/E2E tests yet — verification so far has been
  Vitest (engine logic) plus manual Playwright smoke runs during
  development, not a committed test suite.
- [PROCESS] The original GitHub repo (`adambeltz2/RPG-Tutorial`) was
  deleted/lost outside of this app's control. This version was rebuilt
  from conversation history and a design pivot toward real dice-driven
  mechanics rather than a branching story graph — nothing here is a
  restoration of the old code, it's a fresh implementation of the same
  concept.

Everything above is deferred, not yet started. Nothing has been marked
done since the reboot — see `CHANGELOG.md` for what the initial rebuild
actually shipped.
