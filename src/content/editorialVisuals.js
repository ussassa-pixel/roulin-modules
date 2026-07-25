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

export const ANGER_TILE_BY_MODULE = {
  smash: 0,
  plates: 1,
  cooldown: 2,
  nameanger: 3,
}

export function atlasPosition(tile, columns = 4, rows = 3) {
  const tileCount = columns * rows
  const safeTile = Number.isInteger(tile) && tile >= 0 && tile < tileCount ? tile : 0
  const column = safeTile % columns
  const row = Math.floor(safeTile / columns)
  const x = columns === 1 ? 0 : (column * 100) / (columns - 1)
  const y = rows === 1 ? 0 : (row * 100) / (rows - 1)
  return `${x}% ${y}%`
}
