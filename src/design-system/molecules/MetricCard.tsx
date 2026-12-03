import type {ReactNode} from 'react'
import DashboardCard,{type DashboardCardTone} from './DashboardCard'

type MetricTone='default'|'blue'|'cream'|'lavender'|'green'|'peach'
type Props={icon:ReactNode;label:string;value:string;tone?:MetricTone;compact?:boolean;valueColor?:string;valueFontSize?:number|string;featured?:boolean}

const toneMap:Record<MetricTone,DashboardCardTone>={
  default:'white',
  blue:'blue',
  cream:'cream',
  lavender:'lavender',
  green:'green',
  peach:'peach',
}

export default function MetricCard({icon,label,value,tone='default',compact=false,valueColor,valueFontSize,featured=false}:Props){
  return <DashboardCard
    tone={toneMap[tone]}
    featured={featured}
    variant={compact?'metric':'hero'}
    icon={icon}
    title={label}
    value={value}
    valueColor={valueColor}
    valueFontSize={valueFontSize}
    sx={{
      height:compact?'100%':undefined,
      minHeight:compact?{xs:180,lg:150}:undefined,
      containerType:compact?'inline-size':undefined,
    }}
  />
}
