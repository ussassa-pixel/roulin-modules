import '@testing-library/jest-dom'

// Node 22+가 실험적 Web Storage를 내장했고 Node 26에서는 기본 활성이다. 이때
// `localStorage`는 `--localstorage-file` 없이 실행하면 **undefined로 해결**되는데,
// 전역이 이미 존재하므로 vitest의 jsdom 환경이 jsdom 구현으로 덮어쓰지 않고 건너뛴다
// (Node 내장 전역은 훼손하지 않는 게 vitest 정책). 결과적으로 sessionStorage는 되는데
// localStorage만 undefined가 되고, 스토리지를 쓰는 모듈의 테스트가 통째로 터진다.
//
// NODE_OPTIONS=--no-experimental-webstorage로 고치지 않은 이유: 그 플래그가 없던 Node
// 버전은 알 수 없는 옵션에 abort하므로 CI를 깨뜨릴 수 있다.
// (roulin-fe src/test/setup.ts에 같은 폴리필이 있다 — 동작을 맞춰 둔다.)
if (typeof globalThis.localStorage === 'undefined') {
  class MemoryStorage {
    #entries = new Map()
    get length() {
      return this.#entries.size
    }
    key(index) {
      return [...this.#entries.keys()][index] ?? null
    }
    getItem(key) {
      return this.#entries.get(String(key)) ?? null
    }
    setItem(key, value) {
      this.#entries.set(String(key), String(value))
    }
    removeItem(key) {
      this.#entries.delete(String(key))
    }
    clear() {
      this.#entries.clear()
    }
  }
  Object.defineProperty(globalThis, 'localStorage', {
    value: new MemoryStorage(),
    configurable: true,
    writable: true,
  })
}
