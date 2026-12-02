import {describe,expect,it} from 'vitest'
import {DEFAULT_SETTINGS} from './storage'

describe('default practice settings',()=>{
  it('provides cloud settings defaults without browser persistence',()=>{
    expect(DEFAULT_SETTINGS).toMatchObject({
      mode:'both',
      questionsPerSession:10,
      showExplanations:true,
      shuffle:true,
      practiceTest:'all',
      selectionMode:'adaptive',
      failedOnly:false,
      failedEverOnly:false,
      targetPracticeSets:8,
      targetCoveragePercent:100,
      fallbackMinutesPerQuestion:2,
    })
  })

  it('does not invent an exam date when none has been configured',()=>{
    expect(DEFAULT_SETTINGS.targetExamDate).toBeUndefined()
    expect(DEFAULT_SETTINGS.examTargets).toBeUndefined()
  })
})
