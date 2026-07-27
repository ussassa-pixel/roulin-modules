import { describe, expect, test, vi } from 'vitest'
import { SECTIONS } from './sections'
import {
  moduleIdFromCarePath,
  moduleSlugForId,
  moduleRouteMessage,
  syncCareRoute,
} from './modulePaths'

describe('care module paths', () => {
  test('지금 마음 온도는 읽기 쉬운 고정 경로를 사용한다', () => {
    expect(moduleSlugForId('mood')).toBe('mood-temperature')
    expect(moduleIdFromCarePath('/care/app/mood-temperature')).toBe('mood')
  })

  test('모든 런처 모듈에 서로 다른 상세 경로가 있다', () => {
    const ids = SECTIONS.flatMap((section) => section.ids)
    const slugs = ids.map(moduleSlugForId)

    expect(slugs).not.toContain(null)
    expect(new Set(slugs).size).toBe(ids.length)
  })

  test('쿼리와 끝 슬래시가 있어도 상세 경로를 해석한다', () => {
    expect(moduleIdFromCarePath('/care/app/worry-tree/?from=skill')).toBe('worrytree')
  })

  test('부모 앱에 보낼 경로 메시지를 만든다', () => {
    expect(moduleRouteMessage('mood')).toEqual({
      type: 'roulin:care-route',
      slug: 'mood-temperature',
    })
    expect(moduleRouteMessage(null)).toEqual({
      type: 'roulin:care-route',
      slug: null,
    })
  })

  test('모듈 선택 시 iframe 주소와 부모 앱 주소를 함께 갱신한다', () => {
    const history = { pushState: vi.fn(), replaceState: vi.fn() }
    const parent = { postMessage: vi.fn() }

    syncCareRoute('mood', {
      history,
      parent,
      embedded: true,
      currentPath: '/care/app/',
    })

    expect(history.pushState).toHaveBeenCalledWith({}, '', '/care/app/mood-temperature')
    expect(parent.postMessage).toHaveBeenCalledWith(
      { type: 'roulin:care-route', slug: 'mood-temperature' },
      '*',
    )
  })

  test('모듈 종료 시 launcher 경로로 교체한다', () => {
    const history = { pushState: vi.fn(), replaceState: vi.fn() }

    syncCareRoute(null, {
      history,
      parent: { postMessage: vi.fn() },
      embedded: false,
      currentPath: '/care/app/mood-temperature',
    })

    expect(history.replaceState).toHaveBeenCalledWith({}, '', '/care/app/')
  })
})
