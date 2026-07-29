import { beforeEach, describe, expect, it, vi } from 'vitest'

// 모듈 상태(serverAlive)가 테스트 간에 새지 않도록 매번 새로 import 한다.
async function freshApi() {
  vi.resetModules()
  return import('./careApi')
}

const jsonRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
})

describe('careApi', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('서버 응답이 오면 그대로 쓰고 로컬에도 캐시한다', async () => {
    const api = await freshApi()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes({ liked: ['breathing'], favorited: [] })))

    expect(await api.fetchMyReactions()).toEqual({ liked: ['breathing'], favorited: [] })
    expect(JSON.parse(localStorage.getItem('roulin_care_reactions')).liked).toEqual(['breathing'])
  })

  it('서버가 없으면(404) 로컬 값으로 떨어진다 — 단독 배포 대응', async () => {
    const api = await freshApi()
    localStorage.setItem('roulin_care_reactions', JSON.stringify({ liked: ['sand'], favorited: ['mood'] }))
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonRes({}, 404)))

    expect(await api.fetchMyReactions()).toEqual({ liked: ['sand'], favorited: ['mood'] })
  })

  it('네트워크가 아예 죽어도 던지지 않는다', async () => {
    const api = await freshApi()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    await expect(api.fetchMyReactions()).resolves.toEqual({ liked: [], favorited: [] })
  })

  it('토글은 서버 실패와 무관하게 로컬에 낙관적으로 반영된다', async () => {
    const api = await freshApi()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

    const state = await api.setReaction('breathing', { liked: true })
    expect(state.liked).toEqual(['breathing'])
    expect(JSON.parse(localStorage.getItem('roulin_care_reactions')).liked).toEqual(['breathing'])
  })

  it('해제하면 목록에서 빠진다', async () => {
    const api = await freshApi()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

    await api.setReaction('breathing', { favorited: true })
    const state = await api.setReaction('breathing', { favorited: false })
    expect(state.favorited).toEqual([])
  })

  it('좋아요와 즐겨찾기는 서로 건드리지 않는다', async () => {
    const api = await freshApi()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

    await api.setReaction('mood', { liked: true })
    const state = await api.setReaction('mood', { favorited: true })
    expect(state).toEqual({ liked: ['mood'], favorited: ['mood'] })
  })

  it('404를 한 번 받으면 이후 호출은 네트워크를 다시 때리지 않는다', async () => {
    const api = await freshApi()
    const fetchMock = vi.fn().mockResolvedValue(jsonRes({}, 404))
    vi.stubGlobal('fetch', fetchMock)

    await api.fetchMyReactions()
    await api.fetchMyReactions()
    await api.fetchPopularIds()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('인기순은 id 배열만 돌려준다 — 숫자는 화면에 쓰지 않는다', async () => {
    const api = await freshApi()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonRes({ modules: [{ module_id: 'breathing', like_count: 9 }, { module_id: 'mood', like_count: 2 }] })
      )
    )
    expect(await api.fetchPopularIds()).toEqual(['breathing', 'mood'])
  })

  it('인기순이 실패하면 빈 배열 — 행이 조용히 숨는다', async () => {
    const api = await freshApi()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    expect(await api.fetchPopularIds()).toEqual([])
  })

  // ── 게스트 인증 ──
  // BE 인증 순서가 [Guest, Cookie]라 Bearer가 쿠키를 이긴다. 회원에게 남아 있는
  // 낡은 게스트 토큰을 같이 보내면 회원 기록이 게스트로 갈라진다.
  describe('게스트 Bearer 폴백', () => {
    it('쿠키가 통하면 게스트 토큰을 아예 보내지 않는다', async () => {
      const api = await freshApi()
      localStorage.setItem('roulin_guest_token', 'stale-guest-token')
      const fetchMock = vi.fn().mockResolvedValue(jsonRes({ liked: [], favorited: [] }))
      vi.stubGlobal('fetch', fetchMock)

      await api.fetchMyReactions()

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined()
    })

    it('쿠키가 401이면 게스트 토큰으로 한 번 더 시도한다', async () => {
      const api = await freshApi()
      localStorage.setItem('roulin_guest_token', 'guest-token')
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(jsonRes({}, 401))
        .mockResolvedValueOnce(jsonRes({ liked: ['mood'], favorited: [] }))
      vi.stubGlobal('fetch', fetchMock)

      expect(await api.fetchMyReactions()).toEqual({ liked: ['mood'], favorited: [] })
      expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer guest-token')
    })

    it('게스트로 한 번 붙으면 이후엔 곧장 Bearer로 보낸다', async () => {
      const api = await freshApi()
      localStorage.setItem('roulin_guest_token', 'guest-token')
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(jsonRes({}, 401))
        .mockResolvedValue(jsonRes({ liked: [], favorited: [] }))
      vi.stubGlobal('fetch', fetchMock)

      await api.fetchMyReactions()
      await api.fetchMyReactions()

      expect(fetchMock).toHaveBeenCalledTimes(3) // 401 + 재시도 + 두 번째 호출
      expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe('Bearer guest-token')
    })

    it('게스트 토큰이 없으면 재시도하지 않고 로컬로 간다', async () => {
      const api = await freshApi()
      const fetchMock = vi.fn().mockResolvedValue(jsonRes({}, 401))
      vi.stubGlobal('fetch', fetchMock)

      expect(await api.fetchMyReactions()).toEqual({ liked: [], favorited: [] })
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })
})
