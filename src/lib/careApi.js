// 좋아요·즐겨찾기 저장 — 서버(roulin-be) 우선, 안 되면 로컬.
//
// 프로덕션에서 이 앱은 roulin-fe의 Vercel rewrite를 통해 서빙되므로 브라우저에는
// 같은 오리진으로 보인다 → /api/roulin/... 호출에 기존 httpOnly 쿠키가 그대로 실린다
// (게스트 토큰도 마찬가지). CORS나 postMessage 토큰 전달이 필요 없다.
//
// 다만 이 앱은 roulin-modules.vercel.app 으로 **단독 접속**도 된다. 그때는 /api/roulin이
// 404다. 그래서 모든 호출은 실패 시 조용히 로컬 저장으로 떨어진다 — 단독 데모에서
// 하트가 죽어 보이는 것보다 낫다. 로컬은 캐시 겸 폴백으로 항상 함께 갱신한다.

const BASE = '/api/roulin/care/modules'
const LS_KEY = 'roulin_care_reactions'
// roulin-fe가 게스트 토큰을 두는 자리. 임베드 시 같은 오리진이라 그대로 읽힌다.
const GUEST_TOKEN_KEY = 'roulin_guest_token'
const TIMEOUT_MS = 4000

let serverAlive = null // null=미확인, true/false=확인됨
let useGuestBearer = false // 쿠키로 401을 받은 뒤에만 켜진다 (아래 설명)

function guestToken() {
  try {
    return localStorage.getItem(GUEST_TOKEN_KEY)
  } catch {
    return null
  }
}

function readLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}')
    return {
      liked: Array.isArray(raw.liked) ? raw.liked : [],
      favorited: Array.isArray(raw.favorited) ? raw.favorited : [],
    }
  } catch {
    return { liked: [], favorited: [] }
  }
}

function writeLocal(state) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* 사파리 프라이빗 모드 등 — 조용히 넘어간다 */
  }
}

function toggleLocal(moduleId, { liked, favorited }) {
  const state = readLocal()
  const apply = (list, on) => {
    const set = new Set(list)
    if (on) set.add(moduleId)
    else set.delete(moduleId)
    return [...set]
  }
  if (liked !== undefined) state.liked = apply(state.liked, liked)
  if (favorited !== undefined) state.favorited = apply(state.favorited, favorited)
  writeLocal(state)
  return state
}

async function send(path, options, withGuestBearer) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  const headers = { 'Content-Type': 'application/json' }
  if (withGuestBearer) {
    const t = guestToken()
    if (!t) return null // 보낼 토큰이 없다
    headers.Authorization = `Bearer ${t}`
  }
  try {
    return await fetch(`${BASE}${path}`, {
      credentials: 'include',
      headers,
      signal: ctrl.signal,
      ...options,
    })
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 쿠키 먼저, 401이면 게스트 Bearer로 한 번 더.
 *
 * ⚠️ 게스트 토큰을 처음부터 같이 보내면 안 된다. BE의 인증 순서가
 * [GuestJWTAuthentication, JWTCookieAuthentication]라 **Bearer가 쿠키를 이긴다.**
 * roulin-fe의 `GuestSession.clear()`는 실제 코드에서 호출되는 곳이 없어서, 로그인한
 * 회원에게도 예전 게스트 토큰이 localStorage에 남아 있을 수 있다. 그대로 보내면
 * 회원의 좋아요가 게스트 정체성으로 갈라진다. 쿠키가 통하면 Bearer는 쓰지 않는다.
 */
async function request(path, options = {}) {
  if (serverAlive === false) throw new Error('server unavailable')

  let res = await send(path, options, useGuestBearer)
  if (res && res.status === 401 && !useGuestBearer) {
    const retry = await send(path, options, true)
    if (retry) {
      res = retry
      if (retry.ok) useGuestBearer = true // 이 세션은 게스트다 — 이후엔 바로 Bearer
    }
  }

  // 404는 서버 자체가 없다는 뜻(단독 배포). 401은 쓸 수 있는 신원이 없다는 뜻.
  // 둘 다 이후 호출을 포기하고 로컬로 간다.
  if (!res || res.status === 404 || res.status === 401 || res.status === 403) {
    serverAlive = false
    throw new Error(`unavailable ${res ? res.status : 'no-identity'}`)
  }
  if (!res.ok) throw new Error(`http ${res.status}`)
  serverAlive = true
  return res.json()
}

/** 내 좋아요·즐겨찾기 목록. 서버가 없으면 로컬 값을 그대로 돌려준다. */
export async function fetchMyReactions() {
  try {
    const data = await request('/reactions/')
    writeLocal(data) // 로컬을 서버 상태로 맞춰 둔다(다음 오프라인 진입 대비)
    return data
  } catch {
    return readLocal()
  }
}

/**
 * 좋아요/즐겨찾기 토글. 낙관적으로 로컬을 먼저 갱신하고 서버에 보낸다.
 * @returns {Promise<{liked:string[], favorited:string[]}>} 갱신된 전체 상태
 */
export async function setReaction(moduleId, patch) {
  const optimistic = toggleLocal(moduleId, patch)
  try {
    await request(`/${moduleId}/reaction/`, { method: 'PUT', body: JSON.stringify(patch) })
  } catch {
    /* 서버 실패 — 로컬 상태는 이미 반영돼 있다 */
  }
  return optimistic
}

/**
 * 인기 모듈 id 목록(좋아요 많은 순).
 * 숫자는 일부러 내리지 않는다 — 표본이 적을 때 "3명이 좋아함"이 보이면
 * 순위를 실제보다 의미 있게 읽게 된다. 순서만 쓴다.
 */
export async function fetchPopularIds(limit = 12) {
  try {
    const data = await request(`/popular/?limit=${limit}`)
    return (data.modules || []).map((m) => m.module_id)
  } catch {
    return []
  }
}
