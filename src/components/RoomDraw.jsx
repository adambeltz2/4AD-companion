import { useState } from 'react'
import { ROOM_TABLE } from '../data/rooms.js'
import { BASIC } from '../data/intro.js'
import { rollD6 } from '../utils/dice.js'
import GuideNote from './GuideNote.jsx'

function RoomDraw({ onRoomDrawn }) {
  const [roll, setRoll] = useState(null)

  function draw() {
    setRoll(rollD6())
  }

  function enter() {
    onRoomDrawn(ROOM_TABLE.find((r) => r.roll === roll))
  }

  return (
    <div className="fantasy-panel p-5 space-y-4 flex flex-col">
      <p className="leading-relaxed">
        A new door creaks open ahead. What lies beyond is decided here, not picked in advance.
      </p>
      {/* The action sits second in the DOM so a phone reaches it before the
          reference table; sm:order-4 restores the desktop reading order. */}
      {roll == null ? (
        <div className="flex justify-center sm:order-4">
          <button
            type="button"
            onClick={draw}
            className="px-4 py-2 fantasy-panel font-heading tracking-wide text-sm text-ink-700 hover:bg-parchment-200"
          >
            🎲 Roll for the Room
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 sm:order-4">
          <p className="text-sm text-ink-600">
            Rolled a <span className="font-heading text-ink-700">{roll}</span> —{' '}
            {ROOM_TABLE.find((r) => r.roll === roll).label}.
          </p>
          <button
            type="button"
            onClick={enter}
            className="px-4 py-2 fantasy-panel fantasy-panel-inverse font-heading tracking-wide text-sm hover:brightness-125"
          >
            Enter the Room
          </button>
        </div>
      )}
      <GuideNote title="The habit being taught" basic={BASIC.ROOM}>
        You never pick your next room — you roll one d6 and read the row. This table is six simplified entries written
        for practice, not the book's own: at your table, roll on the book's table and use this one to rehearse the
        rhythm, which is always roll once, read the row, accept what it says.
      </GuideNote>
      <table className="w-full text-sm">
        <tbody>
          {ROOM_TABLE.map((r) => (
            <tr key={r.roll} className={roll === r.roll ? 'bg-parchment-200' : ''}>
              <td className="font-heading text-ink-500 w-8 text-center py-1 align-top">{r.roll}</td>
              <td className="py-1 text-ink-600 align-top">
                <span className="font-semibold text-ink-700">{r.label}</span> — {r.detail}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default RoomDraw
