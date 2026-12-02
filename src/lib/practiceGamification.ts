import {QUESTION_BANK} from './questionBank'
import {buildPerformanceAnalytics,type PerformanceAnalytics} from './performanceAnalytics'
import {failedQuestionIds} from './questionMastery'
import {matchesPsatDomain,PSAT_DOMAINS} from './psatDomains'
import type {Attempt,PracticeQuestion,QuestionDifficulty,SessionSummary,Settings} from '../types'

export type PerformanceSummary=PerformanceAnalytics
export type SessionMetrics={accuracy:number;averageMs:number;correct:number;total:number}

export function formatDuration(ms:number){
  const seconds=Math.round(ms/1000)
  return seconds<60?`${seconds}s`:`${Math.floor(seconds/60)}m ${seconds%60}s`
}

function attemptedQuestionIds(attempts:Attempt[]){
  return new Set(attempts.map(attempt=>attempt.questionId))
}

function failedRecoveryTarget(settings:Settings){return Math.max(1,Math.min(5,settings.failedRecoveryCorrectAnswers??2))}

// Only content-reviewed ratings stored in the canonical database are eligible.
// Unreviewed questions remain available when all difficulties are selected.
export function questionDifficulty(question:PracticeQuestion):QuestionDifficulty|undefined{
  return question.difficulty
}

export function selectedDifficultyLevels(settings:Settings):QuestionDifficulty[]{
  if(settings.difficultyLevels!==undefined)return settings.difficultyLevels
  return settings.difficulty&&settings.difficulty!=='all'?[settings.difficulty]:['easy','medium','advanced']
}

function eligibleQuestions(settings:Settings,questions:PracticeQuestion[]){
  const levels=selectedDifficultyLevels(settings)
  const includeAll=settings.difficultyLevels===undefined&&(settings.difficulty??'all')==='all'
  return questions.filter(question=>
    (settings.mode==='both'||question.subject===settings.mode)&&
    ((settings.practiceTest??'all')==='all'||question.practiceTestId===settings.practiceTest)&&
    matchesPsatDomain(question,settings.psatDomain)&&
    (includeAll||(question.difficulty!==undefined&&levels.includes(question.difficulty)))
  )
}

export function practiceQuestionPool(settings:Settings,attempts:Attempt[],questions:PracticeQuestion[]=QUESTION_BANK):PracticeQuestion[]{
  const pool=eligibleQuestions(settings,questions)
  if(settings.failedEverOnly){
    const failedIds=failedQuestionIds(attempts,failedRecoveryTarget(settings))
    return pool.filter(question=>failedIds.has(question.id))
  }
  if(settings.failedOnly){
    const attemptedIds=attemptedQuestionIds(attempts)
    return pool.filter(question=>!attemptedIds.has(question.id))
  }
  return pool
}

export function countCategoryQuestions(settings:Settings,questions:PracticeQuestion[]=QUESTION_BANK){
  const scoped=eligibleQuestions({...settings,psatDomain:'all'},questions)
  return {
    all:scoped.length,
    uncategorized:scoped.filter(q=>matchesPsatDomain(q,'uncategorized')).length,
    ...Object.fromEntries(PSAT_DOMAINS.map(domain=>[domain.id,scoped.filter(q=>matchesPsatDomain(q,domain.id)).length])),
  } as Record<string,number>
}

export function countDifficultyQuestions(settings:Settings,questions:PracticeQuestion[]=QUESTION_BANK){
  const scoped=eligibleQuestions({...settings,difficulty:'all',difficultyLevels:undefined},questions)
  return {
    all:scoped.length,
    easy:scoped.filter(q=>q.difficulty==='easy').length,
    medium:scoped.filter(q=>q.difficulty==='medium').length,
    advanced:scoped.filter(q=>q.difficulty==='advanced').length,
  }
}

export function countNewPracticeQuestions(settings:Settings,attempts:Attempt[],questions:PracticeQuestion[]=QUESTION_BANK){
  const attemptedIds=attemptedQuestionIds(attempts)
  return eligibleQuestions(settings,questions).filter(question=>!attemptedIds.has(question.id)).length
}

export function countFailedPracticeQuestions(settings:Settings,attempts:Attempt[],questions:PracticeQuestion[]=QUESTION_BANK){
  const failedIds=failedQuestionIds(attempts,failedRecoveryTarget(settings))
  return eligibleQuestions(settings,questions).filter(question=>failedIds.has(question.id)).length
}

// Daily goals fill from the entire eligible pool, independently of manual history filters.
export function chooseDailyGoalQuestions(settings:Settings,attempts:Attempt[],random:()=>number=Math.random,questions:PracticeQuestion[]=QUESTION_BANK):PracticeQuestion[]{
  const pool=eligibleQuestions(settings,questions)
  const failedIds=failedQuestionIds(attempts,failedRecoveryTarget(settings))
  const lastAttempt=new Map<string,number>()
  for(const attempt of attempts){
    const time=Date.parse(attempt.createdAt)
    lastAttempt.set(attempt.questionId,Math.max(lastAttempt.get(attempt.questionId)??-Infinity,Number.isFinite(time)?time:0))
  }
  return pool.map(question=>({
    question,
    tier:!lastAttempt.has(question.id)?0:failedIds.has(question.id)?1:2,
    last:lastAttempt.get(question.id)??0,
    tie:random(),
  })).sort((a,b)=>a.tier-b.tier||a.last-b.last||a.tie-b.tie)
    .slice(0,Math.max(0,settings.questionsPerSession)).map(item=>item.question)
}

export function choosePracticeQuestions(settings:Settings,attempts:Attempt[],random:()=>number=Math.random,questions:PracticeQuestion[]=QUESTION_BANK):PracticeQuestion[]{
  const pool=practiceQuestionPool(settings,attempts,questions)
  const limit=Math.min(settings.questionsPerSession,pool.length)
  const currentFailedIds=failedQuestionIds(attempts,failedRecoveryTarget(settings))
  const failedCandidates=settings.failedOnly
    ?[]
    :eligibleQuestions(settings,questions).filter(question=>currentFailedIds.has(question.id))

  function includeFailedReview(selected:PracticeQuestion[]){
    if(!selected.length||settings.failedEverOnly||settings.failedOnly||!failedCandidates.length)return selected
    if(selected.some(question=>currentFailedIds.has(question.id)))return selected
    const failed=failedCandidates[Math.floor(random()*failedCandidates.length)]
    return [...selected.slice(0,-1),failed]
  }

  if(settings.failedEverOnly||(settings.selectionMode??'adaptive')==='random'){
    const selected=pool.map(question=>({question,score:random()})).sort((a,b)=>a.score-b.score).slice(0,limit).map(item=>item.question)
    return includeFailedReview(selected)
  }
  const stats=new Map<string,{attempts:number;correct:number;lastIndex:number}>()
  attempts.forEach((attempt,index)=>{
    const current=stats.get(attempt.questionId)??{attempts:0,correct:0,lastIndex:-1}
    current.attempts++;if(attempt.correct)current.correct++;current.lastIndex=index;stats.set(attempt.questionId,current)
  })
  const selected=pool.map(question=>{
    const stat=stats.get(question.id)
    const unseenBonus=stat?0:1000
    const weaknessBonus=stat?(1-stat.correct/stat.attempts)*400:0
    const recencyBonus=stat?Math.min(200,attempts.length-stat.lastIndex):0
    return{question,score:unseenBonus+weaknessBonus+recencyBonus+random()*60}
  }).sort((a,b)=>b.score-a.score).slice(0,limit).map(item=>item.question)
  return includeFailedReview(selected)
}

export function summarizePerformance(attempts:Attempt[],sessions:SessionSummary[],totalQuestions:number,questions:PracticeQuestion[]=QUESTION_BANK):PerformanceSummary{return buildPerformanceAnalytics(attempts,sessions,totalQuestions,questions)}
export function summarizeSession(attempts:Attempt[]):SessionMetrics{
  const correct=attempts.filter(attempt=>attempt.correct).length
  return{accuracy:attempts.length?Math.round(100*correct/attempts.length):0,averageMs:attempts.length?attempts.reduce((sum,attempt)=>sum+attempt.elapsedMs,0)/attempts.length:0,correct,total:attempts.length}
}
