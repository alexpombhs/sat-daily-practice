import type {ComponentProps,ReactNode} from 'react'
import AlexBox from '../atoms/AlexBox'
import AlexSurface from '../atoms/AlexSurface'
import AlexText from '../atoms/AlexText'
import {dashboardCardTokens,dashboardTypography} from '../theme'

export type DashboardCardTone='blue'|'cream'|'green'|'peach'|'lavender'|'yellow'|'white'
export type DashboardCardVariant='metric'|'hero'|'compact'|'support'

type Props={
  tone:DashboardCardTone
  featured?:boolean
  variant?:DashboardCardVariant
  icon?:ReactNode
  title:string
  value?:ReactNode
  valueTrailing?:ReactNode
  subtitle?:ReactNode
  trailing?:ReactNode
  decoration?:ReactNode
  valueColor?:string
  valueFontSize?:number|string|Record<string,number|string>
  sx?:ComponentProps<typeof AlexSurface>['sx']
  children?:ReactNode
}

const TONES:Record<DashboardCardTone,{bg:string;border:string;icon:string;title:string}>={
  blue:{bg:'#E7F2EB',border:'#CDDCD0',icon:'#216650',title:'#445A4C'},
  cream:{bg:'#FFF9E8',border:'#F2E4B8',icon:'#8A6818',title:'#5B6575'},
  green:{bg:'#EEFAE9',border:'#D8EDD0',icon:'#4E7C3E',title:'#5B6575'},
  peach:{bg:'#FCE1D5',border:'#E8C0AF',icon:'#9D4933',title:'#445A4C'},
  lavender:{bg:'#F5EEFF',border:'#E5D8F8',icon:'#7553A4',title:'#66428A'},
  yellow:{bg:'#FFF5E8',border:'#DED5C8',icon:'#17382E',title:'#445A4C'},
  white:{bg:'#FFFFFF',border:'#E4E7EC',icon:'#216650',title:'#5B6575'},
}

export default function DashboardCard({tone,featured=false,variant='metric',icon,title,value,valueTrailing,subtitle,trailing,decoration,valueColor,valueFontSize,sx,children}:Props){
  const palette=TONES[tone]
  const iconBox=dashboardCardTokens.iconBox[variant]
  const iconSize=dashboardCardTokens.iconSize[variant]
  const valueSize=variant==='metric'
    ?dashboardTypography.metricValue
    :variant==='hero'
      ?dashboardTypography.heroScore
      :dashboardTypography.supportTitle

  const iconNode=icon?<AlexBox sx={{
    width:iconBox,
    height:iconBox,
    flex:'0 0 auto',
    borderRadius:'10px',
    display:'grid',
    placeItems:'center',
    bgcolor:variant==='metric'?'#FFFDF8':'#F8EFE2',
    border:variant==='metric'?'1px solid #DED5C8':'none',
    color:palette.icon,
    '& svg':{width:iconSize,height:iconSize},
  }}>{icon}</AlexBox>:null

  return <AlexSurface sx={{
    position:'relative',
    minWidth:0,
    minHeight:0,
    height:'100%',
    boxSizing:'border-box',
    border:featured?'1.5px solid #17382E':`1px solid ${variant==='metric'||tone==='white'?'#DED5C8':palette.border}`,
    borderRadius:dashboardCardTokens.radius,
    bgcolor:variant==='metric'?'#FFFFFF':palette.bg,
    boxShadow:featured?'0 3px 0 #FF795C, 0 10px 22px rgba(23,56,46,.09)':'0 2px 3px rgba(23,56,46,.035), 0 7px 18px rgba(23,56,46,.045)',
    p:dashboardCardTokens.padding[variant],
    display:'flex',
    flexDirection:'column',
    gap:dashboardCardTokens.gap,
    overflow:'hidden',
    ...sx,
  }}>
    {variant==='metric'?<>
      {iconNode}
      <AlexBox sx={{display:'flex',alignItems:'flex-start',gap:.45,minWidth:0,minHeight:'2.4em'}}>
        <CardTitle>{title}</CardTitle>
        {trailing}
      </AlexBox>
    </>:<AlexBox sx={{
      display:'flex',
      alignItems:'center',
      justifyContent:'space-between',
      gap:.6,
      minWidth:0,
      minHeight:variant==='support'?28:undefined,
      flexShrink:0,
      width:'100%',
    }}>
      <AlexBox sx={{display:'flex',alignItems:'center',gap:.6,minWidth:0}}>
        {(variant==='compact'||variant==='support')&&iconNode}
        <CardTitle>{title}</CardTitle>
      </AlexBox>
      {trailing&&<AlexBox sx={{display:'grid',placeItems:'center',flex:'0 0 auto'}}>{trailing}</AlexBox>}
    </AlexBox>}

    {value!==undefined&&<AlexBox sx={{display:'flex',alignItems:'center',gap:.35,minWidth:0,mt:variant==='metric'?1.25:0,pt:variant==='metric'?2.25:0,borderTop:variant==='metric'?'1px solid #DED5C8':'none'}}>
      <AlexText component="div" sx={{
        fontFamily:'inherit',
        fontSize:variant==='metric'?(featured?'clamp(30px,40cqi,60px)':valueFontSize??'clamp(20px,24cqi,36px)'):valueFontSize??valueSize,
        fontVariantNumeric:'tabular-nums',
        overflowWrap:variant==='metric'?'normal':'anywhere',
        lineHeight:1.12,
        letterSpacing:featured?'-.055em':'-.035em',
        fontWeight:featured?900:800,
        color:valueColor??'#17382E',
        minWidth:0,
        position:'relative',
        isolation:'isolate',
        ...(featured?{'&::after':{content:'""',position:'absolute',left:'-2%',right:'-3%',bottom:'5%',height:'22%',bgcolor:'#A7DCC1',transform:'rotate(-3deg)',zIndex:-1}}:{}),
        pb:featured?.5:0,
      }}>{value}</AlexText>
      {valueTrailing}
    </AlexBox>}

    {subtitle!==undefined&&<AlexText component="div" sx={{
      color:'#626D63',
      fontSize:dashboardTypography.supportBody,
      lineHeight:1.35,
      minWidth:0,
    }}>{subtitle}</AlexText>}
    {children}
    {decoration}
  </AlexSurface>

  function CardTitle({children}:{children:ReactNode}){
    return <AlexText component={variant==='support'?'h3':'p'} sx={{
      minWidth:0,
      color:'#17382E',
      fontSize:dashboardTypography.cardTitle,
      lineHeight:1.2,
      fontWeight:750,
      textTransform:'none',
      letterSpacing:'0',
    }}>{children}</AlexText>
  }
}
