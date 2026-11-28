export function rollD6(rng = Math.random) {
  return Math.floor(rng() * 6) + 1
}
