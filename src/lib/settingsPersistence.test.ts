import {describe,expect,it,vi} from 'vitest'
import {mergeSettingsPatch,persistSettingsPatch,validTargetScore} from './settingsPersistence'
import type {Settings} from '../types'

describe('durable user settings',()=>{
  const saved={targetScore:1500,targetExamDate:'2026-12-05',questionsPerSession:6}
  it('preserves target score through date and session-size changes and reload serialization',()=>{
    const changed=mergeSettingsPatch(saved,{targetExamDate:'2026-12-12',questionsPerSession:8})
    expect(JSON.parse(JSON.stringify(changed))).toEqual({...saved,targetExamDate:'2026-12-12',questionsPerSession:8})
  })
  it('does not erase a saved score for blank or invalid input',()=>{
    for(const targetScore of [undefined,0,15,150,1505,1700,NaN]){
      expect(mergeSettingsPatch(saved,{targetScore}).targetScore).toBe(1500)
    }
  })
  it('allows a deliberate valid score change',()=>{
    expect(validTargetScore(1550)).toBe(true)
    expect(mergeSettingsPatch(saved,{targetScore:1550})).toEqual({...saved,targetScore:1550})
  })
  it('does not write anything when there are no changes',async()=>{
    const read=vi.fn(async()=>null)
    const write=vi.fn(async()=>true)
    await persistSettingsPatch({},read,write)
    expect(read).not.toHaveBeenCalled()
    expect(write).not.toHaveBeenCalled()
  })
  it('retries stale writes against fresh cloud settings without losing another device score edit',async()=>{
    let snapshot={settings:saved as Partial<Settings>,version:'1'}
    let calls=0
    await persistSettingsPatch({questionsPerSession:8},async()=>snapshot,async(expected,next)=>{
      if(++calls===1){
        snapshot={settings:{...saved,targetScore:1550},version:'2'}
        return false
      }
      expect(expected?.version).toBe('2')
      snapshot={settings:next,version:'3'}
      return true
    })
    expect(snapshot.settings).toEqual({...saved,targetScore:1550,questionsPerSession:8})
    expect(calls).toBe(2)
  })
  it('reports failed writes rather than claiming the score was saved',async()=>{
    await expect(persistSettingsPatch({targetScore:1550},async()=>null,async()=>{throw new Error('offline')})).rejects.toThrow('offline')
  })
})
