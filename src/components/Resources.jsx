import GuideNote from './GuideNote.jsx'
import { BASIC } from '../data/intro.js'

const PRINT_BUTTON =
  'px-4 py-2 fantasy-panel fantasy-panel-inverse font-heading tracking-wide text-sm hover:brightness-125'
const PLAIN_BUTTON = 'px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200'

/**
 * The printable half of the companion: the app rehearses the dice, these pages
 * are what the player actually writes on at the table. They are deliberately
 * plain — black rules on white paper — because they have to survive a printer.
 */
function Resources({ onPrint, onClose }) {
  return (
    <div className="fantasy-panel p-5 sm:p-6 space-y-5">
      <div className="space-y-2">
        <h2 className="font-heading text-lg sm:text-xl text-ink-700">Printables</h2>
        <p className="leading-relaxed">
          Two pages to put on the table beside the book. Neither needs colour or a particular printer — print them on
          A4 at whatever margins your printer defaults to, and write on them in pencil.
        </p>
      </div>

      <section className="space-y-2 border-t border-ink-400/40 pt-4">
        <h3 className="font-heading text-xs tracking-widest uppercase text-moss">Dungeon map grid</h3>
        <p className="text-sm leading-relaxed text-ink-600">
          One page of 5 mm squares — 37 across, 46 down, with a heavier rule every five — plus a header for the
          expedition, the date and the rooms explored. Draw the room you came in by first. The exit is the door you
          entered through, and a party that never mapped it is a party that can fail an exit roll it should have walked
          straight through.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="button" onClick={() => onPrint('map')} className={PRINT_BUTTON}>
            Print the Map Grid
          </button>
        </div>
      </section>

      <section className="space-y-2 border-t border-ink-400/40 pt-4">
        <h3 className="font-heading text-xs tracking-widest uppercase text-moss">Party sheet</h3>
        <p className="text-sm leading-relaxed text-ink-600">
          One block per hero — Warrior, Cleric, Rogue, Wizard — each with a blank name, the class power written out,
          a box per hit point to cross off, and three castings marked for the Wizard. Below them, an eight-row
          expedition log, so the rooms you cleared and the damage you took are still there when the run is over.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="button" onClick={() => onPrint('party')} className={PRINT_BUTTON}>
            Print the Party Sheet
          </button>
        </div>
      </section>

      <GuideNote title="Why paper, when this page does the arithmetic" basic={BASIC.RECORD}>
        Writing damage down by hand is the habit the app is trying to build: a run is only real once the numbers are on
        a sheet you can hand to the next player. The app can be closed; the sheet is what the next expedition starts
        from.
      </GuideNote>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <button type="button" onClick={() => onPrint('both')} className={PRINT_BUTTON}>
          Print Both
        </button>
        <button type="button" onClick={onClose} className={PLAIN_BUTTON}>
          ← Back to the Run
        </button>
      </div>
    </div>
  )
}

export default Resources
