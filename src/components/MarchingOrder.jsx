import GuideNote from './GuideNote.jsx'
import { BASIC } from '../data/intro.js'

const ORDER = [
  { name: 'Vex', role: 'Rogue', duty: 'Scouting ahead of the party' },
  { name: 'Thane', role: 'Warrior', duty: 'Front rank — takes the first blow' },
  { name: 'Elara', role: 'Cleric', duty: 'Middle — within reach of everyone' },
  { name: 'Orin', role: 'Wizard', duty: 'Rear — the least armoured walks last' },
]

/**
 * Marching order is the one party decision that happens before every door, so
 * it gets a picture and an explicit read of why each hero stands where he does.
 */
function MarchingOrder() {
  return (
    <div className="fantasy-panel p-3 sm:p-5 space-y-2 sm:space-y-4">
      <h2 className="font-heading text-xs sm:text-sm tracking-widest uppercase text-ink-500 text-center">
        Marching Order
      </h2>
      <div className="border-2 border-ink-400 overflow-hidden bg-parchment-200">
        <img
          src={`${import.meta.env.BASE_URL}images/marching-order.jpg`}
          alt="The party in single file through a stone corridor: Vex the rogue scouting ahead, Thane the warrior behind her with his shield, Elara the cleric in the middle, and Orin the wizard last with his staff."
          className="block w-full h-16 object-cover object-center grayscale sm:h-auto sm:aspect-[16/9]"
        />
      </div>
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
        {ORDER.map((member, i) => (
          <li key={member.name} className="border border-parchment-300 bg-parchment-100 px-1.5 py-1 sm:px-2 sm:py-1.5">
            <span className="font-heading text-xs sm:text-sm text-ink-700">
              {i + 1}. {member.name}
            </span>
            <span className="block text-[11px] sm:text-xs italic text-ink-500">{member.role}</span>
            <span className="block text-[11px] sm:text-xs leading-snug text-ink-500">{member.duty}</span>
          </li>
        ))}
      </ol>
      <GuideNote basic={BASIC.RESOLVE}>
        Marching order is a live decision at the table, not a formality — whoever walks first meets the room first.
        Vex scouts so the party is rarely surprised, Thane holds the fighting rank, which is exactly what lets Shield
        Wall protect everyone behind him, and Orin stays at the back because four hit points do not belong in a
        doorway. Say the order out loud before you open a door, and change it when someone is badly wounded.
      </GuideNote>
    </div>
  )
}

export default MarchingOrder
