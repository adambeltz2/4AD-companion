import { CLASSES } from '../data/classes.js'

const CELL = 5 // mm per square
const COLS = 37 // 185 mm across an A4 page at 12 mm margins
const ROWS = 46 // 230 mm down, leaving room for the header and the key
const HEAVY_EVERY = 5 // a darker rule every 25 mm

/**
 * The map grid is drawn as vector lines rather than a background image, so it
 * prints on any printer at any setting — browsers drop CSS backgrounds unless
 * "background graphics" is ticked, which would hand the player a blank page.
 */
function MapGrid() {
  const width = COLS * CELL
  const height = ROWS * CELL
  const lines = []

  for (let i = 0; i <= COLS; i += 1) {
    const heavy = i % HEAVY_EVERY === 0
    lines.push(
      <line key={`v${i}`} x1={i * CELL} y1={0} x2={i * CELL} y2={height} strokeWidth={heavy ? 0.45 : 0.15} />,
    )
  }
  for (let j = 0; j <= ROWS; j += 1) {
    const heavy = j % HEAVY_EVERY === 0
    lines.push(
      <line key={`h${j}`} x1={0} y1={j * CELL} x2={width} y2={j * CELL} strokeWidth={heavy ? 0.45 : 0.15} />,
    )
  }

  return (
    <svg
      className="sheet-map-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`A blank dungeon map: ${ROWS} rows of ${COLS} ${CELL} millimetre squares, with a heavier rule every ${HEAVY_EVERY} squares.`}
    >
      <g stroke="#000" strokeLinecap="square">
        {lines}
      </g>
      <rect x={0} y={0} width={width} height={height} fill="none" stroke="#000" strokeWidth={0.5} />
    </svg>
  )
}

export function MapSheet() {
  return (
    <section className="print-sheet sheet-map">
      <h2>Dungeon Map</h2>
      <p className="sheet-sub">
        A page of {CELL} mm squares, with a heavier rule every {HEAVY_EVERY}. Draw the first room where the party came
        in, then follow the doors you roll. The way back out is that same door, which is why the map is the page the
        exit lives on.
      </p>
      <div className="sheet-fields">
        <span>Expedition</span>
        <span>Date</span>
        <span>Rooms explored</span>
      </div>
      <MapGrid />
      <div className="sheet-key">
        <span>▢ door</span>
        <span>✕ monster</span>
        <span>$ treasure</span>
        <span>⚑ trap</span>
        <span>↑ stairs in</span>
        <span>✓ cleared</span>
      </div>
    </section>
  )
}

export function PartySheet() {
  return (
    <section className="print-sheet sheet-party">
      <h2>Party Sheet</h2>
      <p className="sheet-sub">
        One block per hero. Cross off a box for every hit point lost and keep the number written down — nothing here
        heals between rooms, so the boxes are the whole story of the expedition.
      </p>
      <div className="sheet-fields">
        <span>Expedition</span>
        <span>Date</span>
        <span>Rooms cleared</span>
      </div>

      <div className="party-blocks">
        {CLASSES.map((cls) => (
          <article key={cls.name} className="hero-block">
            <h3>
              {cls.name}
              <span className="hero-name-line" aria-hidden="true" />
            </h3>
            <p className="hero-power">
              <strong>{cls.power}</strong> — {cls.powerDesc}
            </p>
            <div className="hp-row">
              <span className="hp-label">HP {cls.baseHp}</span>
              <span className="hp-track">
                {Array.from({ length: cls.baseHp }, (_, i) => (
                  <span key={i} className="hp-box" />
                ))}
              </span>
            </div>
            {cls.name === 'Wizard' && (
              <div className="hp-row">
                <span className="hp-label">Castings</span>
                <span className="hp-track">
                  {Array.from({ length: 3 }, (_, i) => (
                    <span key={i} className="hp-box" />
                  ))}
                </span>
              </div>
            )}
            <p className="hero-ruled-label">Gear and notes</p>
            <div className="hero-ruled" />
            <div className="hero-ruled" />
          </article>
        ))}
      </div>

      <h3 className="sheet-log-title">Expedition log</h3>
      <table className="log-table">
        <thead>
          <tr>
            <th className="log-room">Room</th>
            <th>What was behind the door</th>
            <th className="log-damage">Damage taken</th>
            <th>Found / notes</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 8 }, (_, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td />
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>

      <p className="sheet-note">
        A practice sheet for use beside Four Against Darkness. The classes, hit points and powers printed here are
        this app's simplified preset party, not the book's own rules.
      </p>
    </section>
  )
}

/**
 * Both sheets sit in the page at all times but are hidden on screen; the print
 * stylesheet shows only the one the player asked for.
 */
export default function PrintSheets() {
  return (
    <>
      <MapSheet />
      <PartySheet />
    </>
  )
}
