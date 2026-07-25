export const PHOTO_TILE_BY_SECTION = {
  calm: 0,
  sort: 9,
  life: 6,
  lift: 1,
  focus: 2,
  sleep: 4,
  anger: 3,
  fun: 7,
}

export const INK_TILE_BY_MOTIF = {
  orb: 0,
  heart: 1,
  star: 2,
  drop: 3,
  moon: 4,
  leaf: 5,
  stone: 6,
  spark: 2,
  sprout: 8,
  ring: 9,
  wave: 3,
  cloud: 11,
}

export function atlasPosition(tile) {
  const safeTile = Number.isInteger(tile) && tile >= 0 && tile < 12 ? tile : 0
  const column = safeTile % 4
  const row = Math.floor(safeTile / 4)
  return `${(column * 100) / 3}% ${row * 50}%`
}
