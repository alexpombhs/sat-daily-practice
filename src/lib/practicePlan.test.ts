import {describe,expect,it} from 'vitest'
import {buildPracticePlanRecommendation,examTargetsFromSettings} from './practicePlan'
import type {PerformanceAnalytics} from './performanceAnalytics'
import {QUESTION_BANK} from './questionBank'
import type {Attempt,Settings} from '../types'

const baseSettings:Settings={
  mode:'both',questionsPerSession:10,showExplanations:true,shuffle:true,
  targetExamDate:'2099-01-01',targetPracticeSets:8,targetCoveragePercent:100,fallbackMinutesPerQuestion:2,targetScore:1400,
}

const performance=(score:number|null,focus:'english'|'math'='math'):PerformanceAnalytics=>({
  accuracy:70,averageMs:60000,sessions:3,questionsSeen:20,totalQuestions:QUESTION_BANK.length,
  sections:[],questions:[],sessionMetrics:[],scoreTrend:[],latestScoreEstimate:score,weeklyScoreChange:null,scorePredictionBasis:null,scoreEstimateConfidence:null,
  recommendation:{subject:focus,label:focus==='math'?'Math':'Reading & Writing',reason:'Lower practice performance'},
})

function isoDateFromToday(offsetDays:number){
  const date=new Date()
  date.setHours(12,0,0,0)
  date.setDate(date.getDate()+offsetDays)
  return date.toISOString().slice(0,10)
}

describe('practice plan recommendations',()=>{
  it('uses the live bank size when calculating remaining coverage',()=>{
    const small=buildPracticePlanRecommendation(baseSettings,QUESTION_BANK.slice(0,40),[],performance(1200))
    const larger=buildPracticePlanRecommendation(baseSettings,QUESTION_BANK.slice(0,80),[],performance(1200))
    expect(small.bankQuestionCount).toBe(40)
    expect(larger.bankQuestionCount).toBe(80)
    expect(larger.remainingSessions).toBeGreaterThan(small.remainingSessions)
  })

  it('honors a six-question session and a twelve-question daily goal regardless of coverage or score',()=>{
    const configured={...baseSettings,questionsPerSession:6}
    for(const date of [undefined,isoDateFromToday(1),isoDateFromToday(3),isoDateFromToday(90)]){
      const plan=buildPracticePlanRecommendation({...configured,targetExamDate:date},QUESTION_BANK,[],performance(1500))
      expect(plan.questionsPerSession).toBe(6)
      expect(plan.recommendedSessionsPerDay).toBe(2)
      expect(plan.dailyQuestionGoal).toBe(12)
      expect(plan.estimatedDailyMinutes).toBe(24)
    }
    const complete=buildPracticePlanRecommendation(configured,[],[],performance(1500))
    expect(complete.remainingQuestions).toBe(0)
    expect(complete.dailyQuestionGoal).toBe(12)
  })

  it('compares the configured target score with the practice estimate',()=>{
    const plan=buildPracticePlanRecommendation(baseSettings,QUESTION_BANK,[],performance(1200,'math'))
    expect(plan.targetScore).toBe(1400)
    expect(plan.estimatedScore).toBe(1200)
    expect(plan.scoreGap).toBe(200)
    expect(plan.focusLabel).toBe('Math')
    expect(plan.focusSharePercent).toBe(65)
  })

  it('keeps a target-score plan active when coverage is complete but the score goal is not',()=>{
    const questions=QUESTION_BANK.slice(0,10)
    const attempts:Attempt[]=questions.map((question,index)=>({
      id:`a-${index}`,sessionId:'s1',questionId:question.id,practiceTestId:question.practiceTestId,subject:question.subject,module:question.module,questionNumber:question.number,selectedAnswer:question.correctAnswer,correctAnswer:question.correctAnswer,correct:true,elapsedMs:60000,createdAt:`2026-09-18T12:00:${String(index).padStart(2,'0')}.000Z`,
    }))
    const plan=buildPracticePlanRecommendation({...baseSettings,questionsPerSession:5},questions,attempts,performance(1300))
    expect(plan.remainingQuestions).toBe(0)
    expect(plan.scoreGap).toBe(100)
    expect(plan.recommendedSessionsPerDay).toBe(2)
    expect(plan.dailyQuestionGoal).toBe(10)
    expect(plan.estimatedDailyMinutes).toBe(20)
  })

  it('asks for a cross-section baseline before treating a target as met',()=>{
    const plan=buildPracticePlanRecommendation(baseSettings,QUESTION_BANK,[],performance(null))
    expect(plan.estimatedScore).toBeNull()
    expect(plan.scoreGuidance).toContain('Build a baseline in both sections')
  })

  it('keeps planned time stable instead of using recent slow question timing',()=>{
    const question=QUESTION_BANK[0]
    const slowAttempts:Attempt[]=Array.from({length:8},(_,index)=>({
      id:`slow-${index}`,sessionId:'s1',questionId:question.id,practiceTestId:question.practiceTestId,subject:question.subject,module:question.module,questionNumber:question.number,
      selectedAnswer:question.correctAnswer,correctAnswer:question.correctAnswer,correct:index%2===0,elapsedMs:150000,createdAt:new Date(Date.now()+index*1000).toISOString(),
    }))
    const plan=buildPracticePlanRecommendation(baseSettings,QUESTION_BANK,slowAttempts,performance(1200))
    expect(plan.estimatedSessionMinutes).toBe(20)
    expect(plan.estimatedDailyMinutes).toBe(40)
    expect(plan.paceSource).toBe('configured plan')
  })

  it('does not increase sessions per day when the exam is tomorrow',()=>{
    const plan=buildPracticePlanRecommendation({...baseSettings,targetExamDate:isoDateFromToday(1)},QUESTION_BANK,[],performance(1200))
    expect(plan.daysRemaining).toBe(1)
    expect(plan.recommendedSessionsPerDay).toBe(2)
    expect(plan.estimatedDailyMinutes).toBe(40)
    expect(plan.planPhase).toBe('final-review')
    expect(plan.practiceGuidance).toContain('Final review day')
  })

  it('enters final review mode three days before the exam without adding volume',()=>{
    const plan=buildPracticePlanRecommendation({...baseSettings,targetExamDate:isoDateFromToday(3)},QUESTION_BANK,[],performance(1200))
    expect(plan.planPhase).toBe('final-review')
    expect(plan.recommendedSessionsPerDay).toBe(2)
    expect(plan.estimatedDailyMinutes).toBe(40)
    expect(plan.practiceGuidance).toContain('Final 3-day review')
  })

  it('does not schedule practice on an exam day and keeps the next test in the plan',()=>{
    const today=isoDateFromToday(0)
    const satDate=isoDateFromToday(45)
    const plan=buildPracticePlanRecommendation({
      ...baseSettings,
      examTargets:[{label:'PSAT',date:today},{label:'SAT',date:satDate}],
    },QUESTION_BANK,[],performance(1200))
    expect(plan.isExamDay).toBe(true)
    expect(plan.activeExamLabel).toBe('PSAT')
    expect(plan.daysRemaining).toBe(0)
    expect(plan.recommendedSessionsPerDay).toBe(0)
    expect(plan.estimatedDailyMinutes).toBe(0)
    expect(plan.planPhase).toBe('exam-day')
    expect(plan.practiceGuidance).toContain('no practice is expected today')
  })

  it('moves to the next future test after an earlier exam has passed',()=>{
    const plan=buildPracticePlanRecommendation({
      ...baseSettings,
      examTargets:[{label:'PSAT',date:isoDateFromToday(-1)},{label:'SAT',date:isoDateFromToday(45)}],
    },QUESTION_BANK,[],performance(1200))
    expect(plan.isExamDay).toBe(false)
    expect(plan.activeExamLabel).toBe('SAT')
    expect(plan.daysRemaining).toBe(45)
    expect(plan.recommendedSessionsPerDay).toBe(2)
  })


  it('keeps legacy saved dates but never resurrects a removed or incomplete exam target',()=>{
    expect(examTargetsFromSettings({...baseSettings,targetExamDate:'2026-12-05'})).toEqual([{label:'Exam',date:'2026-12-05'}])
    expect(examTargetsFromSettings({...baseSettings,examTargets:[]})).toEqual([])
    expect(examTargetsFromSettings({...baseSettings,examTargets:[{label:'SAT',date:''}]})).toEqual([])
    expect(examTargetsFromSettings({...baseSettings,targetExamDate:undefined})).toEqual([])
  })

  it('recognizes both valid exam dates and preserves entered official results',()=>{
    const settings={...baseSettings,examTargets:[
      {label:'PSAT',date:'2025-10-17',readingWritingScore:650,mathScore:720},
      {label:'SAT',date:'2026-12-05'},
    ]}
    const targets=examTargetsFromSettings(settings)
    expect(targets).toEqual([
      {label:'PSAT',date:'2025-10-17',score:undefined,readingWritingScore:650,mathScore:720},
      {label:'SAT',date:'2026-12-05',score:undefined,readingWritingScore:undefined,mathScore:undefined},
    ])
  })

})
