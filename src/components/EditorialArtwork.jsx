import { atlasPosition } from '../content/editorialVisuals'

const assetBase = import.meta.env.BASE_URL === '/' ? '/care/app/' : import.meta.env.BASE_URL

const ATLAS_BY_KIND = {
  photo: {
    image: `${assetBase}editorial/care-still-life-atlas.png`,
    columns: 4,
    rows: 3,
  },
  ink: {
    image: `${assetBase}editorial/care-ink-atlas.png`,
    columns: 4,
    rows: 3,
  },
  anger: {
    image: `${assetBase}editorial/care-anger-atlas-v2.png`,
    columns: 2,
    rows: 2,
  },
}

export function EditorialArtwork({ kind, tile, label, className = '', testId = 'editorial-artwork' }) {
  const atlas = ATLAS_BY_KIND[kind] ?? ATLAS_BY_KIND.ink
  const accessibility = label
    ? { role: 'img', 'aria-label': label }
    : { 'aria-hidden': 'true' }

  return (
    <div
      {...accessibility}
      data-art-kind={kind}
      data-testid={testId}
      className={`bg-white bg-no-repeat ${className}`}
      style={{
        backgroundImage: `url("${atlas.image}")`,
        backgroundPosition: atlasPosition(tile, atlas.columns, atlas.rows),
        backgroundSize: `${atlas.columns * 100}% ${atlas.rows * 100}%`,
      }}
    />
  )
}
