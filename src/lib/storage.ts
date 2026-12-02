import type {Settings} from '../types'

export const DEFAULT_SETTINGS:Settings={
  mode:'both',
  questionsPerSession:10,
  showExplanations:true,
  answerFeedbackTiming:'end',
  shuffle:true,
  practiceTest:'all',
  selectionMode:'adaptive',
  psatDomain:'all',
  failedOnly:false,
  failedEverOnly:false,
  failedRecoveryCorrectAnswers:2,
  targetPracticeSets:8,
  targetCoveragePercent:100,
  fallbackMinutesPerQuestion:2,
}
