import type {Settings} from '../types'

export type SettingsPatch=Partial<Settings>

// A temporary blank or invalid score is not permission to erase a saved goal.
export function validTargetScore(value:unknown):value is number{
  return typeof value==='number'&&Number.isInteger(value)&&value>=400&&value<=1600&&value%10===0
}

export function settingsPatch(previous:Settings,next:Settings):SettingsPatch{
  const patch:SettingsPatch={}
  for(const key of Object.keys(next) as (keyof Settings)[]){
    if(key==='targetScore'&&!validTargetScore(next.targetScore))continue
    if(JSON.stringify(previous[key])!==JSON.stringify(next[key])){
      Object.assign(patch,{[key]:next[key]})
    }
  }
  return patch
}

export function mergeSettingsPatch(current:Partial<Settings>,patch:SettingsPatch):Partial<Settings>{
  const safe={...patch}
  if(!validTargetScore(safe.targetScore))delete safe.targetScore
  return {...current,...safe}
}

type Snapshot={settings:Partial<Settings>;version:string}|null
export async function persistSettingsPatch(
  patch:SettingsPatch,
  read:()=>Promise<Snapshot>,
  write:(snapshot:Snapshot,next:Partial<Settings>)=>Promise<boolean>,
){
  if(!Object.keys(patch).length)return
  for(let attempt=0;attempt<5;attempt++){
    const snapshot=await read()
    if(await write(snapshot,mergeSettingsPatch(snapshot?.settings??{},patch)))return
  }
  throw new Error('Settings changed elsewhere. Retry saving your changes.')
}
