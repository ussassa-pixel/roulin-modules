// falsy를 걸러 className을 공백으로 잇는 최소 유틸.
export function cn(...args) {
  return args.filter(Boolean).join(' ')
}
