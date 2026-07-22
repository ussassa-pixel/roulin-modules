// 모듈 결과/마무리 화면 표준: heading 제목 + 보조 라인 + children(강조·CTA 등).
export function ResultCard({ title, line, children }) {
  return (
    <div className="max-w-md w-full flex flex-col items-center text-center animate-fade-in">
      <h2 className="font-serif text-heading text-navy" style={{ fontWeight: 600 }}>{title}</h2>
      {line && <p className="text-caption text-r-gray leading-relaxed mt-1.5">{line}</p>}
      {children}
    </div>
  )
}
