'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import AppShell from '../components/AppShell'
import Icon,{Star} from '../components/Icon'
import {dropoffOf,loadLast,price,riderOf,type Order} from '../../lib/trip'
import {rate} from '../../lib/store'
import {naira} from '../../lib/vehicles'
import ActiveOrders from '../components/ActiveOrders'
import {useAct} from '../components/hooks'

const TAGS=['On time','Polite','Careful']

export default function Delivered(){const r=useRouter(),{act,busy,err}=useAct();const[o,setO]=useState<Order>();const[stars,setStars]=useState(0);const[tags,setTags]=useState<string[]>([])
  useEffect(()=>{const l=loadLast();if(l)setO(l);else r.replace('/orders')},[r])
  if(!o)return <AppShell>{null}</AppShell>
  const d=riderOf(o),first=d.name.split(' ')[0],back=o.result==='Returned',p=price(o)
return <AppShell>
<main className="pad">
  <div className="done-wrap">
    <span className="done-badge"><Icon name={back?'back':'check'} size={44}/></span>
    <h1 style={{fontSize:28}}>{back?'Your order is coming back':'Package delivered!'}</h1>
    <p>{back?`${o.recipient||'Your customer'} didn’t take it, so ${first} is bringing it back to your shop. ${o.payer==='shop'?`The return costs ${naira(p.returnFee)}.`:`You pay ${naira(p.total+p.returnFee)} for the trip there and back.`}`
      :`${o.recipient||dropoffOf(o)} confirmed it with the delivery code.${o.collect?` We’ll send you the ${naira(o.collect)} ${first} collected.`:''}`}</p>
    <div className="soft-card stack" style={{width:'100%',alignItems:'center',padding:24}}>
      <span className="avatar lg">{d.initials}</span>
      <b>How was {first}’s delivery?</b>
      <div className="stars" role="radiogroup" aria-label="Rating">{[1,2,3,4,5].map(n=><button key={n} role="radio" aria-checked={stars===n} aria-label={`${n} star${n>1?'s':''}`} onClick={()=>setStars(n)}><Star on={n<=stars}/></button>)}</div>
      <div className="row" style={{flexWrap:'wrap',justifyContent:'center',gap:8}}>{TAGS.map(t=><button key={t} className={'chip pill'+(tags.includes(t)?' on':'')} aria-pressed={tags.includes(t)} onClick={()=>setTags(tags.includes(t)?tags.filter(x=>x!==t):[...tags,t])}>{t}</button>)}</div>
    </div>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="btn" disabled={!stars||busy} onClick={()=>act(async()=>{await rate(o.id,stars);r.push('/dashboard')})}>Submit rating</button>
    <Link href="/dashboard" className="link mut">Skip</Link>
    <div className="wide"><ActiveOrders/></div>
  </div>
</main>
</AppShell>}
