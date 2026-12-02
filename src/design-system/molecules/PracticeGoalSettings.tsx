import {useEffect,useState} from 'react'
import {validTargetScore} from '../../lib/settingsPersistence'
import AlexAccordion from '../atoms/AlexAccordion'
import AlexBox from '../atoms/AlexBox'
import AlexNumberField from '../atoms/AlexNumberField'
import AlexText from '../atoms/AlexText'
import AlexTextField from '../atoms/AlexTextField'
import ExamTargetList from './ExamTargetList'
import PracticeSettingField from './PracticeSettingField'
import SettingsFieldGroup from './SettingsFieldGroup'
import type {ExamTarget,Settings} from '../../types'

type Props={settings:Settings;onChange:(settings:Partial<Settings>)=>void}

function normalizedTargets(settings:Settings):ExamTarget[]{
  if(settings.examTargets!==undefined)return settings.examTargets
  return settings.targetExamDate?[{label:'Exam',date:settings.targetExamDate}]:[]
}

export default function PracticeGoalSettings({settings,onChange}:Props){
  const examTargets=normalizedTargets(settings)
  const [scoreDraft,setScoreDraft]=useState(settings.targetScore?.toString()??'')
  useEffect(()=>setScoreDraft(settings.targetScore?.toString()??''),[settings.targetScore])
  function commitScore(){
    const score=Number(scoreDraft)
    if(validTargetScore(score)){
      if(score!==settings.targetScore)onChange({targetScore:score})
    }else setScoreDraft(settings.targetScore?.toString()??'')
  }

  function saveExamTargets(next:ExamTarget[]){
    // Keep order and draft date values while editing; sorting/remounting date inputs
    // on every keystroke prevents historical years such as 2025 being entered.
    const updated=next.map(target=>({...target}))
    const validDate=updated.find(target=>/^20\d{2}-\d{2}-\d{2}$/.test(target.date))?.date
    onChange({examTargets:updated,targetExamDate:validDate})
  }

  return <AlexBox sx={{display:'grid',gap:2}}>
    <SettingsFieldGroup>
      <PracticeSettingField
        label="Test dates"
        helperText="Add each PSAT or SAT date. Test days are rest days and are not counted as missed practice."
        control={<ExamTargetList targets={examTargets} onChange={saveExamTargets}/>}
      />
      <PracticeSettingField
        label="Target score"
        helperText="Your practice estimate is compared with this goal. Enter a valid score and press Enter or leave the field to save."
        control={<AlexTextField fullWidth size="small" type="number" label="Target score" value={scoreDraft} inputProps={{min:400,max:1600,step:10}} placeholder="e.g. 1400" onChange={event=>setScoreDraft(event.target.value)} onBlur={commitScore} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();commitScore()}}}/>}
      />
    </SettingsFieldGroup>

    <AlexAccordion
      summary={<AlexBox>
        <AlexText sx={{fontSize:14,fontWeight:600,color:'#08275B'}}>Advanced planning settings</AlexText>
        <AlexText sx={{fontSize:12.5,color:'#667085',mt:.15}}>Optional controls for coverage and pace estimates</AlexText>
      </AlexBox>}
    >
      <SettingsFieldGroup>
        <PracticeSettingField
          label="Question coverage"
          helperText="Percent of the available question bank you want to work through."
          control={<AlexNumberField fullWidth label="Coverage %" value={settings.targetCoveragePercent??100} min={1} max={100} onChange={targetCoveragePercent=>onChange({targetCoveragePercent})}/>}
        />
        <PracticeSettingField
          label="Fallback pace"
          helperText="Used until there is enough timing history to estimate your actual pace."
          control={<AlexNumberField fullWidth label="Minutes per question" value={settings.fallbackMinutesPerQuestion??2} min={.25} max={20} inputProps={{step:.25}} onChange={fallbackMinutesPerQuestion=>onChange({fallbackMinutesPerQuestion})}/>}
        />
      </SettingsFieldGroup>
    </AlexAccordion>
  </AlexBox>
}
