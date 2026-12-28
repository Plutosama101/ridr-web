'use client'
import Link from 'next/link'
import {dropoffOf,minutesOf} from '../../lib/trip'
import {useActive} from './hooks'
import Icon from './Icon'

export default function ActiveOrders(){const l=useActive();if(!l?.length)return null
return <section className="stack tight active-orders">
  <h2>{l.length===1?'1 order on the way':`${l.length} orders on the way`}</h2>
  {l.map(o=>{const{phase,at,end}=o.go
    const say={finding:'Finding a rider',coming:'Rider coming to you',moving:`${Math.max(1,Math.round(minutesOf(o)*(1-at/end)))} min away`,arrived:'Arrived, waiting for the code'}[phase]
    return <Link key={o.id} href={`/${phase==='finding'?'finding':'tracking'}?id=${o.id}`} className="active-order"><Icon name="bike" size={28}/><span className="clip"><b>{o.recipient}, {dropoffOf(o)}</b><small>{say}</small></span><span>Track</span></Link>})}
</section>}
