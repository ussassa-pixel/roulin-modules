import { useCallback, useEffect, useState } from 'react'
import { fetchMyReactions, setReaction } from './careApi'

// 좋아요·즐겨찾기 상태를 앱 한 곳에서 들고 있는다.
// 카드(즐겨찾기)와 종료 후 시트(좋아요)가 같은 상태를 봐야 하고, 토글 결과가
// 런처 상단의 '내가 담아둔 것' 행에 곧바로 반영돼야 하기 때문.
export function useReactions() {
  const [state, setState] = useState({ liked: [], favorited: [] })

  useEffect(() => {
    let alive = true
    fetchMyReactions().then((s) => {
      if (alive) setState(s)
    })
    return () => {
      alive = false
    }
  }, [])

  const toggle = useCallback(async (moduleId, patch) => {
    const next = await setReaction(moduleId, patch)
    setState(next)
  }, [])

  return {
    likedIds: new Set(state.liked),
    favoritedIds: new Set(state.favorited),
    favoriteOrder: state.favorited, // 담은 순서를 행에서 그대로 쓴다
    toggle,
  }
}
