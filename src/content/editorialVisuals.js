import { SECTIONS } from './sections'

export const PHOTO_TILE_BY_SECTION = {
  // 런처 최상단 개인화 행 2종(실제 섹션이 아니라 동적으로 만들어지는 행)
  mine: 5,
  popular: 8,
  calm: 0,
  sort: 9,
  life: 6,
  lift: 1,
  focus: 2,
  sleep: 4,
  anger: 3,
  fun: 7,
}

const MODULE_ART_BY_ID = Object.fromEntries(
  SECTIONS.flatMap((section) => (
    section.ids.map((id, tile) => [
      id,
      {
        kind: section.key === 'anger' ? 'anger' : `modules-${section.key}`,
        tile,
      },
    ])
  )),
)

export function moduleArtworkFor(id) {
  return MODULE_ART_BY_ID[id] ?? { kind: 'ink', tile: 0 }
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
