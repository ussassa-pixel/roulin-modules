/* eslint-disable react-refresh/only-export-components -- dev-only kit gallery entry point (not part of prod build), not an HMR component module */
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import {
  PrimaryButton, SecondaryButton, Choice, TextField, TextArea,
  DurationChips, StepScene, ModuleIntro, ResultCard,
} from '../components/kit'

function Section({ title, dark = false, children }) {
  return (
    <section className={dark ? 'p-6 bg-navy' : 'p-6 bg-cream'}>
      <p className={`text-micro mb-3 ${dark ? 'text-white/60' : 'text-r-gray-soft'}`}>{title}</p>
      <div className="max-w-md mx-auto space-y-3">{children}</div>
    </section>
  )
}

function Gallery() {
  const [chip, setChip] = useState(60)
  const [sel, setSel] = useState('same')
  return (
    <div>
      <Section title="버튼 (라이트)">
        <PrimaryButton>시작하기</PrimaryButton>
        <SecondaryButton>아니요, 지금은 어려워요</SecondaryButton>
        <PrimaryButton disabled>비활성</PrimaryButton>
        <Choice selected={sel === 'better'} onClick={() => setSel('better')}>조금 나아졌어요</Choice>
        <Choice selected={sel === 'same'} onClick={() => setSel('same')}>비슷해요</Choice>
      </Section>
      <Section title="버튼 (다크)" dark>
        <PrimaryButton dark>시작하기</PrimaryButton>
        <SecondaryButton dark>건너뛰기</SecondaryButton>
      </Section>
      <Section title="입력">
        <TextField placeholder="떠오르는 걱정 하나를 적어주세요" />
        <TextArea placeholder="다 꺼내 적어보세요" />
      </Section>
      <Section title="기간 칩">
        <DurationChips
          options={[{ value: 60, label: '1분' }, { value: 180, label: '3분', sub: '권장' }, { value: 300, label: '5분' }]}
          value={chip}
          onChange={setChip}
        />
      </Section>
      <Section title="StepScene">
        <StepScene total={3} index={1} icon="people" label="2단계" question="그 사람 자리에 서 보면 어떤가요?" hint="정답은 없어요" />
      </Section>
      <Section title="ResultCard">
        <ResultCard title="지금 손이 닿는 가지" line="오늘 한 걸음이면 돼요." />
      </Section>
      <ModuleIntro title="걱정 나무" desc={'걱정을 나무에 걸어두고,\n어디에 둘지 함께 살펴볼게요.'} onStart={() => {}} />
    </div>
  )
}

createRoot(document.getElementById('kit-root')).render(<StrictMode><Gallery /></StrictMode>)
