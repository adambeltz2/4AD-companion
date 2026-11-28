/**
 * Persistence for the run in progress. The whole session is one JSON record
 * under one key: a run is small, self-contained and not worth migrating field
 * by field, so a version mismatch simply starts fresh instead of guessing.
 *
 * Storage can be absent (private browsing, a full quota, an embedded webview),
 * so every access is guarded: losing persistence must never stop the app.
 */
const STORAGE_KEY = '4ad-companion:run'
const VERSION = 1

function getStore() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function isHero(hero) {
  return (
    hero != null &&
    typeof hero.id === 'string' &&
    typeof hero.cls === 'string' &&
    Number.isFinite(hero.hp) &&
    Number.isFinite(hero.maxHp) &&
    hero.maxHp > 0 &&
    hero.hp >= 0 &&
    (hero.charges === undefined || Number.isFinite(hero.charges))
  )
}

function isEncounter(encounter) {
  const { enemies, state } = encounter ?? {}
  return (
    Array.isArray(enemies) &&
    enemies.length > 0 &&
    enemies.every((e) => e != null && typeof e.id === 'string' && Number.isFinite(e.hp) && Number.isFinite(e.maxHp)) &&
    state != null &&
    Number.isFinite(state.round) &&
    Number.isFinite(state.queueIndex) &&
    Array.isArray(state.queue) &&
    Array.isArray(state.log)
  )
}

function isSession(saved) {
  return (
    saved != null &&
    saved.version === VERSION &&
    typeof saved.phase === 'string' &&
    Array.isArray(saved.party) &&
    saved.party.length > 0 &&
    saved.party.every(isHero) &&
    Number.isFinite(saved.roomsCleared) &&
    typeof saved.narration === 'string' &&
    typeof saved.guide === 'string' &&
    (saved.encounter == null || isEncounter(saved.encounter))
  )
}

export function saveSession({ phase, party, roomsCleared, narration, guide, encounter }) {
  const store = getStore()
  if (!store) return
  try {
    const record = { version: VERSION, phase, party, roomsCleared, narration, guide, encounter }
    store.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Quota or a disabled store: this run simply will not survive a reload.
  }
}

export function loadSession() {
  const store = getStore()
  if (!store) return null

  let raw = null
  try {
    raw = store.getItem(STORAGE_KEY)
  } catch {
    return null
  }
  if (!raw) return null

  try {
    const saved = JSON.parse(raw)
    if (isSession(saved)) return saved
  } catch {
    // Corrupt JSON falls through to the discard below.
  }

  // A record we cannot read is worse than none: drop it so the next save is
  // not competing with broken data.
  clearSession()
  return null
}

export function clearSession() {
  const store = getStore()
  if (!store) return
  try {
    store.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to do — the caller is resetting in memory either way.
  }
}
