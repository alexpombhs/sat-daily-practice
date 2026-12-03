import {BookOpenCheck,CalendarDays,Sparkles,Target} from 'lucide-react'
import AlexBox from '../atoms/AlexBox'
import AlexButton from '../atoms/AlexButton'
import AlexInfoTooltipButton from '../atoms/AlexInfoTooltipButton'
import AlexSurface from '../atoms/AlexSurface'
import AlexText from '../atoms/AlexText'
import DashboardCard from '../molecules/DashboardCard'
import {dashboardTypography} from '../theme'

type Props={
  accuracy:number|null
  estimatedScore:number|null
  scoreBreakdown:{english:{score:number;probability:number;questions:number}|null;math:{score:number;probability:number;questions:number}|null;change:number|null}|null
  nationalMeritChance:number|null
  projectedSelectionIndex:number|null
  estimateConfidence:{label:string;within80:number;sigmaPoints:number}|null
  targetScore:number|null
  previousExam?:{label:string;year:string;total:number}|null
  daysRemaining:number
  activeExamLabel:string|null
  isExamDay:boolean
  questionsPerSession:number
  onChoosePracticeTest:()=>void
  onStartPractice:()=>void
  onStartPreTestReview:()=>void
  showPreTestReview:boolean
}

export default function StudyPlanHero({
  accuracy,estimatedScore,scoreBreakdown,nationalMeritChance,projectedSelectionIndex,estimateConfidence,targetScore,previousExam,daysRemaining,activeExamLabel,isExamDay,questionsPerSession,
  onChoosePracticeTest,onStartPractice,onStartPreTestReview,showPreTestReview,
}:Props){
  return <AlexSurface
    sx={{
      position:'relative',overflow:'hidden',border:'1px solid #17382E',borderRadius:'22px',
      bgcolor:'#FF795C',boxShadow:'0 3px 0 #17382E',
      p:0,display:'grid',gridTemplateColumns:{xs:'minmax(0,1fr)',lg:'var(--dashboard-columns)'},
      gap:0,alignItems:'stretch',height:'auto',minHeight:0,
    }}
  >
    <AlexBox sx={{position:'relative',zIndex:1,p:{xs:2.5,sm:3,lg:'clamp(16px,2.5dvh,28px)'},display:'flex',flexDirection:'column',justifyContent:'center',minWidth:0,maxWidth:'100%',overflow:'hidden'}}>
      <AlexText sx={{fontSize:dashboardTypography.eyebrow,textTransform:'uppercase',letterSpacing:'.12em',fontWeight:600,color:'#17382E'}}>Study plan</AlexText>
      <AlexText component="h1" sx={{fontFamily:'inherit',fontSize:dashboardTypography.heroTitle,fontWeight:850,lineHeight:1.12,letterSpacing:'-.035em',mt:1,mb:1.5,color:'#17382E'}}>
        Your SAT & PSAT practice plan
      </AlexText>
      <AlexText sx={{color:'#17382E',fontSize:dashboardTypography.heroBody,lineHeight:1.6,maxWidth:650}}>
        Keep your goal in view, focus on the questions that need attention, and make steady progress without overloading each day.
      </AlexText>

      <AlexBox sx={{display:'flex',gap:1,flexWrap:'wrap',mt:{xs:.55,sm:.7,lg:.8},flexDirection:{xs:'column',sm:'row'}}}>
        <AlexButton fullWidth tone="secondary" onClick={onChoosePracticeTest} sx={{width:{xs:'100%',sm:'auto'},bgcolor:'#FFF5E8',borderColor:'#17382E',color:'#17382E'}}>Choose a practice test</AlexButton>
        <AlexButton fullWidth onClick={onStartPractice} sx={{width:{xs:'100%',sm:'auto'},bgcolor:'#17382E',color:'#FFFFFF'}}>Start {questionsPerSession} questions</AlexButton>
        {showPreTestReview&&<AlexButton fullWidth tone="secondary" onClick={onStartPreTestReview} sx={{width:{xs:'100%',sm:'auto'},bgcolor:'#FFF5E8',borderColor:'#17382E',color:'#17382E'}}>Pre-Test Review</AlexButton>}
      </AlexBox>

    </AlexBox>

    <AlexBox className="study-plan-metrics" sx={{
      display:'grid',
      gridTemplateRows:'auto auto',
      gap:{xs:.75,sm:1},
      position:'relative',
      zIndex:1,
      minHeight:0,
      height:'auto',
      p:{xs:2,sm:2.5,lg:'clamp(12px,1.8dvh,20px)'},bgcolor:'#F8EFE2',borderLeft:{xs:'none',lg:'1px solid #17382E'},
      minWidth:0,maxWidth:'100%',overflow:'hidden',
    }}>
      <DashboardCard
        tone="yellow"
        variant="hero"
        title="Current estimate"
        value={estimatedScore??'—'}
        valueFontSize={dashboardTypography.metricValue}
        valueTrailing={<AlexBox sx={{display:'inline-flex'}}>
          <AlexInfoTooltipButton
            label="Score estimate information"
            title={<>
              <AlexText component="span" sx={{fontWeight:600}}>Score calculation</AlexText><br/>
              {scoreBreakdown?.english&&scoreBreakdown.math?<>
                Reading &amp; Writing: {scoreBreakdown.english.score} ({scoreBreakdown.english.probability}% estimated correct across {scoreBreakdown.english.questions} recent distinct questions).<br/>
                Math: {scoreBreakdown.math.score} ({scoreBreakdown.math.probability}% estimated correct across {scoreBreakdown.math.questions} recent distinct questions).<br/>
                Total: {estimatedScore}. Each question’s probability incorporates its earlier answers, weighted toward more recent attempts.<br/>
                {scoreBreakdown.change!==null&&<>Change since previous completed session: {scoreBreakdown.change>0?'+':''}{scoreBreakdown.change} points.<br/></>}
              </>:<>Complete questions in both sections to see a breakdown.<br/></>}
              <br/><AlexText component="span" sx={{fontWeight:600}}>Previous official exam</AlexText><br/>
              {previousExam?`${previousExam.label} ${previousExam.year}: ${previousExam.total} (actual score). This is a historical reference, not a directly comparable SAT practice-score change.`:'No previous official score recorded.'}
              <br/><br/><AlexText component="span" sx={{fontWeight:600}}>National Merit outlook</AlexText><br/>
              {nationalMeritChance!==null
                ?`${nationalMeritChance}% estimated qualifying outlook${projectedSelectionIndex!==null?` · projected Selection Index ~${projectedSelectionIndex}`:''}.`
                :'The National Merit outlook is still calibrating.'}
              <br/><br/>
              {estimateConfidence&&<>
                <AlexText component="span" sx={{fontWeight:600}}>Estimate confidence</AlexText><br/>
                {estimateConfidence.label} estimate confidence · {estimateConfidence.within80}% within ±80 points. This combines recent question-pool uncertainty, score stability, and SAT measurement error. It is a model estimate, not a guarantee.
              </>}
              <br/><br/>
              <AlexText component="span" sx={{fontWeight:600}}>PSAT/NMSQT scholarship context</AlexText><br/>
              National Merit uses Selection Index = (2 × Reading & Writing + Math) ÷ 10, on a 48–228 scale. The Massachusetts cutoff varies by year, and a Merit Scholarship is not determined by score alone.
            </>}
          />
        </AlexBox>}
        subtitle={<AlexBox className="study-plan-estimate-details" sx={{minWidth:0,pr:{xs:7,sm:8}}}>
          <AlexBox sx={{display:'flex',flexWrap:'wrap',alignItems:'center',columnGap:{xs:1,sm:1.5},rowGap:.25,mb:.3}}>
            <AlexText sx={{fontSize:'inherit',fontWeight:600,color:'inherit',whiteSpace:'nowrap'}}>
              Reading &amp; Writing {estimatedScore!==null&&scoreBreakdown?.english?scoreBreakdown.english.score:'—'}
            </AlexText>
            <AlexText sx={{fontSize:'inherit',fontWeight:600,color:'inherit',whiteSpace:'nowrap'}}>
              Math {estimatedScore!==null&&scoreBreakdown?.math?scoreBreakdown.math.score:'—'}
            </AlexText>
          </AlexBox>
          <AlexText sx={{fontSize:'inherit',color:'inherit',minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
            {nationalMeritChance!==null
              ?`${nationalMeritChance}% National Merit outlook${projectedSelectionIndex!==null?` · SI ~${projectedSelectionIndex}`:''}`
              :accuracy!==null?'Calibrating National Merit outlook':'Complete a few questions to calibrate'}
          </AlexText>
          {estimateConfidence&&<AlexText sx={{
            display:'block',
            mt:.25,
            fontSize:'inherit',
            fontWeight:600,
            color:'inherit',
            whiteSpace:'nowrap',
          }}>
            {estimateConfidence.label} estimate confidence · {estimateConfidence.within80}% within ±80
          </AlexText>}
        </AlexBox>}
        decoration={<>
          <AlexBox sx={{
            position:'absolute',
            right:{xs:10,sm:14},
            top:'50%',
            width:{xs:64,sm:76},
            height:{xs:64,sm:76},
            borderRadius:'50%',
            bgcolor:'#FCE1D5',
            display:'grid',
            placeItems:'center',
            transform:'translateY(-50%) rotate(-6deg)',
          }}>
            <BookOpenCheck size={34} strokeWidth={1.6}/>
          </AlexBox>
          <Sparkles size={20} style={{position:'absolute',right:112,top:24}}/>
        </>}
        sx={{pr:{xs:9,sm:11},'@container (max-width: 520px)':{pr:1.25}}}
      />

      <AlexBox sx={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:{xs:.75,sm:1},minHeight:0,height:'auto',minWidth:0,maxWidth:'100%'}}>
        <DashboardCard
          tone="green"
          variant="compact"
          icon={<Target/>}
          title="Goal score"
          value={targetScore??'—'}
          valueFontSize={dashboardTypography.metricValue}
          sx={{justifyContent:'center'}}
        />
        <DashboardCard
          tone="lavender"
          variant="compact"
          icon={<CalendarDays/>}
          title={isExamDay?'Exam day':'Days until exam'}
          value={isExamDay?(activeExamLabel??'Today'):daysRemaining}
          valueFontSize={dashboardTypography.metricValue}
          sx={{justifyContent:'center'}}
        />
      </AlexBox>
    </AlexBox>

    <AlexBox sx={{position:'absolute',width:180,height:180,borderRadius:'50%',bgcolor:'rgba(255,255,255,.34)',right:-70,top:-70}}/>
    <AlexBox sx={{position:'absolute',width:90,height:90,borderRadius:'50%',bgcolor:'rgba(255,211,107,.32)',left:'54%',bottom:-38}}/>
  </AlexSurface>
}
