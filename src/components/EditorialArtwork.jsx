import { atlasPosition } from '../content/editorialVisuals'

const assetBase = import.meta.env.BASE_URL === '/' ? '/care/app/' : import.meta.env.BASE_URL

const ATLAS_BY_KIND = {
  photo: `${assetBase}editorial/care-still-life-atlas.png`,
  ink: `${assetBase}editorial/care-ink-atlas.png`,
}

export function EditorialArtwork({ kind, tile, label, className = '', testId = 'editorial-artwork' }) {
  const image = ATLAS_BY_KIND[kind] ?? ATLAS_BY_KIND.ink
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
        backgroundImage: `url("${image}")`,
        backgroundPosition: atlasPosition(tile),
        backgroundSize: '400% 300%',
      }}
    />
  )
}
