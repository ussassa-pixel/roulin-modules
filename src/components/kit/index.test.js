import * as kit from './index'

it('kit barrel이 모든 프리미티브를 노출한다', () => {
  for (const name of ['PrimaryButton','SecondaryButton','Choice','TextField','TextArea','DurationChips','StepScene','StepIcon','ModuleIntro','ResultCard']) {
    expect(kit[name]).toBeTypeOf('function')
  }
})
