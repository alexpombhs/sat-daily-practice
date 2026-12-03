import {useMemo,useState} from 'react'
import {CalendarDays,ChevronLeft,ChevronRight} from 'lucide-react'
import AlexBox from '../atoms/AlexBox'
import AlexCalendarDay from '../atoms/AlexCalendarDay'
import AlexIconButton from '../atoms/AlexIconButton'
import AlexSurface from '../atoms/AlexSurface'
import AlexText from '../atoms/AlexText'
import AlexTooltip from '../atoms/AlexTooltip'
import {buildStudyPlanCalendarDays,type StudyPlanDayStatus} from '../../lib/studyPlanCalendar'
import {examTargetsFromSettings,type PracticePlanRecommendation} from '../../lib/practicePlan'
import type {Attempt,SessionSummary,Settings} from '../../types'

type Props={
  sessions:SessionSummary[]
  attempts:Attempt[]
  settings:Settings
  recommendation:PracticePlanRecommendation
}

const STATUS_STYLE:Record<StudyPlanDayStatus,{bg:string;border:string;color:string;label:string}>={
  ahead:{bg:'#E5F7DC',border:'#AAD99A',color:'#315F25',label:'Ahead'},
  'on-track':{bg:'#E5F1FF',border:'#A9CEF0',color:'#245F9E',label:'On schedule'},
  behind:{bg:'#FFF0E7',border:'#F0C5AD',color:'#914D2C',label:'Below target'},
  planned:{bg:'#F2E9FF',border:'#DACAF0',color:'#6B4A91',label:'Planned'},
  neutral:{bg:'#FAFAF8',border:'#E8E4DD',color:'#98A2B3',label:'Not tracked'},
}

const WEEKDAYS=['S','M','T','W','T','F','S']

function monthTitle(year:number,month:number){
  return new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric'}).format(new Date(year,month,1))
}

export default function StudyPlanCalendar({sessions,attempts,settings,recommendation}:Props){
  const today=new Date()
  const todayKey=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`
  const [view,setView]=useState(()=>({year:today.getFullYear(),month:today.getMonth()}))
  const examTargets=useMemo(()=>examTargetsFromSettings(settings),[settings.examTargets,settings.targetExamDate])
  const examDates=useMemo(()=>examTargets.map(target=>target.date),[examTargets])
  const examLabelByDate=useMemo(()=>new Map(examTargets.map(target=>[target.date,target.label])),[examTargets])
  const days=useMemo(()=>buildStudyPlanCalendarDays({
    year:view.year,
    month:view.month,
    sessions,
    attempts,
    dailyQuestionGoal:recommendation.dailyQuestionGoal,
    recommendedSessionsPerDay:recommendation.recommendedSessionsPerDay,
    questionsPerSession:recommendation.questionsPerSession,
    today,
    examDate:settings.targetExamDate,
    examDates,
  }),[view.year,view.month,sessions,attempts,recommendation.dailyQuestionGoal,recommendation.recommendedSessionsPerDay,recommendation.questionsPerSession,settings.targetExamDate,examDates])

  const firstWeekday=new Date(view.year,view.month,1).getDay()
  const targetQuestions=recommendation.dailyQuestionGoal
  function moveMonth(delta:number){
    const next=new Date(view.year,view.month+delta,1)
    setView({year:next.getFullYear(),month:next.getMonth()})
  }

  return <AlexSurface
    component="section"
    sx={{
      p:{xs:2,lg:'clamp(12px,1.6dvh,16px)'},
      border:'1px solid #DED5C8',
      borderRadius:'18px',
      boxShadow:'0 2px 3px rgba(23,56,46,.035), 0 7px 18px rgba(23,56,46,.045)',
      bgcolor:'#fff',
      minWidth:0,
      height:'auto',
      minHeight:0,
      display:'flex',
      flexDirection:'column',
    }}
  >
    <AlexBox sx={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:1.25,mb:{xs:1.15,xl:.65}}}>
      <AlexBox sx={{display:'flex',alignItems:'center',gap:.75,minWidth:0}}>
        <CalendarDays size={16} color="#216650"/>
        <AlexText sx={{fontSize:14,fontWeight:750,lineHeight:1.2,color:'#17382E'}}>Practice calendar</AlexText>
      </AlexBox>
      <AlexText sx={{fontSize:10.5,fontWeight:600,color:'#626D63',whiteSpace:'nowrap'}}>
        {targetQuestions>0?`${targetQuestions} questions/day`:'Flexible pace'}
      </AlexText>
    </AlexBox>

    <AlexBox sx={{display:'flex',alignItems:'center',justifyContent:'space-between',mb:{xs:1,xl:.55}}}>
      <AlexIconButton label="Previous month" onClick={()=>moveMonth(-1)}><ChevronLeft size={16}/></AlexIconButton>
      <AlexText sx={{fontSize:11.5,fontWeight:600,letterSpacing:'.045em',color:'#17382E',textTransform:'uppercase'}}>
        {monthTitle(view.year,view.month)}
      </AlexText>
      <AlexIconButton label="Next month" onClick={()=>moveMonth(1)}><ChevronRight size={16}/></AlexIconButton>
    </AlexBox>

    <AlexBox sx={{
      display:'grid',
      gridTemplateColumns:'repeat(7,minmax(0,1fr))',
      columnGap:.2,
      width:'92%',
      mx:'auto',
      mb:{xs:.7,xl:.35},
    }}>
      {WEEKDAYS.map((day,index)=><AlexText key={`${day}-${index}`} sx={{textAlign:'center',fontSize:9,fontWeight:600,color:'#626D63'}}>{day}</AlexText>)}
    </AlexBox>

    <AlexBox sx={{
      display:'grid',
      gridTemplateColumns:'repeat(7,minmax(0,1fr))',
      gridAutoRows:{xs:'minmax(40px,1fr)',lg:'minmax(clamp(28px,3.6dvh,40px),1fr)'},
      columnGap:.2,
      rowGap:{xs:.35,xl:.2},
      width:'92%',
      mx:'auto',
      flex:'1 1 auto',
      minHeight:0,
      alignItems:'center',
      alignContent:'stretch',
      overflow:'visible',
    }}>
      {Array.from({length:firstWeekday},(_,index)=><AlexBox key={`empty-${index}`} aria-hidden="true"/>)}
      {days.map(day=>{
        const style=STATUS_STYLE[day.status]
        const isToday=day.date===todayKey
        const examLabel=examLabelByDate.get(day.date)
        const isExamDate=Boolean(examLabel)
        const hasTrackedGoal=targetQuestions>0&&(day.status==='ahead'||day.status==='on-track'||day.status==='behind')
        const title=[
          isExamDate?`${examLabel} · Exam day · No practice expected`:style.label,
          day.questionCount>0
            ?`${day.questionCount}${day.targetQuestionCount>0?` of ${day.targetQuestionCount}`:''} questions`
            :hasTrackedGoal?'0 questions · No practice recorded':'',
        ].filter(Boolean).join(' · ')
        return <AlexTooltip
          key={day.date}
          title={title}
          arrow
          placement="top"
          enterDelay={100}
          enterNextDelay={50}
          leaveDelay={80}
          describeChild
          slotProps={{popper:{sx:{zIndex:1600}}}}
        >
          <AlexCalendarDay
            day={day.day}
            variant={isExamDate?'star':'circle'}
            backgroundColor={style.bg}
            borderColor={style.border}
            textColor={day.status==='neutral'?'#7A8495':'#17382E'}
            isToday={isToday}
            marker={day.questionCount>0?'check':hasTrackedGoal&&day.status==='behind'?'close':undefined}
            tabIndex={0}
            title={title}
            aria-label={`${day.date}: ${title}`}
          />
        </AlexTooltip>
      })}
    </AlexBox>

  </AlexSurface>
}
