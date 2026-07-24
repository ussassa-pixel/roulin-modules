import { sectionOf } from './sections'

// 모듈 카드 젬의 모티프(모양). 틴트는 섹션 색(gemFor에서 도출).
// Tier 2 인트로에 배정한 모티프는 그대로 재사용, 나머지도 전원 배정.
// 같은 섹션 안에서 인접 카드가 같은 모티프가 되지 않게 배치.
export const MODULE_MOTIF = {
  // 가라앉히기
  mood: 'drop', breathing: 'orb', balloon: 'heart', finger: 'spark', present: 'orb',
  grounding: 'star', compassion: 'heart', sound: 'wave', sand: 'stone', bubble: 'drop',
  leaf: 'leaf', drinking: 'moon', butterfly: 'heart', worry: 'cloud', goodthings: 'star', stop: 'spark',
  // 생각 정리 · 행동
  braindump: 'cloud', worrytree: 'leaf', balance: 'stone', woop: 'star', intention: 'ring', smalleststep: 'sprout',
  // 관계 · 가치 · 하루
  relationlens: 'ring', savoring: 'spark', compass: 'star', dayclose: 'moon', bodyrelease: 'wave', vault: 'stone',
  // 리추얼 · 기분 전환
  comfortdraw: 'spark', mom: 'heart', fortune: 'star', capsule: 'orb', music: 'wave',
  bodywake: 'sprout', morningsong: 'spark', kindness: 'heart', stamp: 'star', reset: 'ring',
  // 집중이 안 될 때
  focuslaunch: 'spark', grow: 'sprout', parking: 'stone', follow: 'orb', catch: 'spark',
  order: 'ring', memory: 'cloud', still: 'orb', together: 'heart', ambient: 'cloud', wave: 'wave',
  // 잠이 안 올 때
  starcount: 'star', winddown: 'moon', bodyscan: 'cloud',
  // 화가 날 때
  smash: 'spark', plates: 'star', cooldown: 'drop', nameanger: 'cloud',
  // 그냥 재밌는 것
  tinymission: 'star', whimsy: 'cloud', squishtoy: 'orb', clean: 'sprout', earclean: 'drop',
}

const FALLBACK = { motif: 'orb', tint: '#A8A294' }

export function gemFor(id) {
  const s = sectionOf(id)
  const motif = MODULE_MOTIF[id]
  if (!s || !motif) return FALLBACK
  return { motif, tint: s.color.edge }
}
