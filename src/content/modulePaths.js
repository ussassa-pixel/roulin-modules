const MODULE_SLUGS = {
  mood: 'mood-temperature',
  breathing: 'breathing-circle',
  balloon: 'balloon-breathing',
  finger: 'finger-breathing',
  present: 'present-moment',
  grounding: 'grounding-54321',
  compassion: 'self-compassion',
  sound: 'sound-garden',
  sand: 'sand-garden',
  bubble: 'bubble-wrap',
  leaf: 'leaf-floating',
  drinking: 'drinking-meditation',
  butterfly: 'butterfly-hug',
  worry: 'worry-dump',
  goodthings: 'three-good-things',
  stop: 'stop',
  braindump: 'brain-dump',
  worrytree: 'worry-tree',
  balance: 'decision-balance',
  woop: 'woop',
  intention: 'implementation-intention',
  smalleststep: 'smallest-step',
  relationlens: 'relationship-lens',
  savoring: 'savoring-moment',
  compass: 'value-compass',
  dayclose: 'day-close',
  bodyrelease: 'body-release',
  vault: 'mind-vault',
  comfortdraw: 'comfort-draw',
  fortune: 'fortune-cookie',
  capsule: 'lucky-capsule',
  music: 'music-pick',
  bodywake: 'body-wake',
  morningsong: 'morning-song',
  kindness: 'kindness-note',
  stamp: 'success-stamp',
  reset: 'one-minute-reset',
  focuslaunch: 'focus-launch',
  grow: 'focus-timer',
  parking: 'thought-parking',
  follow: 'follow-dot',
  catch: 'focus-catch',
  order: 'focus-order',
  memory: 'focus-memory',
  still: 'focus-still',
  together: 'focus-together',
  ambient: 'focus-sound',
  wave: 'focus-wave',
  starcount: 'star-count',
  winddown: 'wind-down',
  bodyscan: 'body-scan',
  smash: 'smash',
  plates: 'plate-smash',
  cooldown: 'cool-down',
  nameanger: 'name-anger',
  tinymission: 'tiny-mission',
  whimsy: 'whimsy',
  squishtoy: 'squish-toy',
  clean: 'clean',
  earclean: 'ear-clean',
}

const IDS_BY_SLUG = Object.fromEntries(
  Object.entries(MODULE_SLUGS).map(([id, slug]) => [slug, id]),
)

export function moduleSlugForId(id) {
  return MODULE_SLUGS[id] ?? null
}

export function moduleIdFromCarePath(pathname) {
  const cleanPath = pathname.split('?')[0].replace(/\/+$/, '')
  const slug = decodeURIComponent(cleanPath.split('/').at(-1) ?? '')
  return IDS_BY_SLUG[slug] ?? null
}

export function moduleRouteMessage(id) {
  return {
    type: 'roulin:care-route',
    slug: id ? moduleSlugForId(id) : null,
  }
}

export function syncCareRoute(
  id,
  {
    history = window.history,
    parent = window.parent,
    embedded = window.self !== window.top,
    currentPath = window.location.pathname,
  } = {},
) {
  const message = moduleRouteMessage(id)
  const nextPath = message.slug ? `/care/app/${message.slug}` : '/care/app/'

  if (currentPath !== nextPath) {
    const method = id ? 'pushState' : 'replaceState'
    history[method]({}, '', nextPath)
  }

  if (embedded) {
    parent.postMessage(message, '*')
  }
}
