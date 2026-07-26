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
    image: `${assetBase}editorial/care-anger-atlas-v3.png`,
    columns: 2,
    rows: 2,
  },
  'modules-calm': {
    image: `${assetBase}editorial/care-modules-calm-v1.png`,
    columns: 4,
    rows: 4,
  },
  'modules-sort': {
    image: `${assetBase}editorial/care-modules-sort-v1.png`,
    columns: 4,
    rows: 4,
  },
  'modules-life': {
    image: `${assetBase}editorial/care-modules-life-v1.png`,
    columns: 4,
    rows: 4,
  },
  'modules-lift': {
    image: `${assetBase}editorial/care-modules-lift-v1.png`,
    columns: 4,
    rows: 4,
  },
  'modules-focus': {
    image: `${assetBase}editorial/care-modules-focus-v1.png`,
    columns: 4,
    rows: 4,
  },
  'modules-sleep': {
    image: `${assetBase}editorial/care-modules-sleep-v1.png`,
    columns: 4,
    rows: 4,
  },
  'modules-fun': {
    image: `${assetBase}editorial/care-modules-fun-v1.png`,
    columns: 4,
    rows: 4,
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
