'use client'
import {useState} from 'react'
import Link from 'next/link'
import {DROPOFF,PICKUP,ROUTE} from '../../lib/geo'
import AuthShell from '../components/AuthShell'
import LiveMap from '../components/LiveMap'

const S=[
  {t:'Get orders to your customers',d:'Tell us where your shop is and where it’s going. We find you a rider.'},
  {t:'Watch it move',d:'Follow the rider from your shop to your customer.'},
  {t:'Pay your way',d:'Pay for delivery yourself, or let your customer pay when it arrives.'},
]

export default function Onboarding(){const[n,setN]=useState(0);const s=S[n],last=n===S.length-1
return <AuthShell>
  <div className="between"><Link href="/" className="wordmark">ridr</Link><Link href="/signup" className="link">Skip</Link></div>
  <div className="onboard-pic">{n===1?<LiveMap interactive={false} route={ROUTE} fit={ROUTE} markers={[{pos:PICKUP,kind:'pickup'},{pos:DROPOFF,kind:'dropoff'},{pos:ROUTE[5],kind:'rider'}]} label="Example trip"/>
    :<img src={n?'/photos/pots.webp':'/photos/cloth.webp'} alt=""/>}</div>
  <h1>{s.t}</h1><p>{s.d}</p>
  {last?<Link className="btn" href="/signup">Create an account</Link>:<button className="btn" onClick={()=>setN(n+1)}>Next</button>}
  <div className="between"><div className="dots" aria-label={`Step ${n+1} of ${S.length}`}>{S.map((_,i)=><i key={i} className={i===n?'on':''}/>)}</div>
    {n!==1&&<small>{n?<><a href="https://commons.wikimedia.org/wiki/File:Food_in_Abuja_02.jpg">Photo</a> by Kritzolina, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></>:<><a href="https://commons.wikimedia.org/wiki/File:Adire.jpg">Photo</a> by LensEye Media, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></>}</small>}</div>
</AuthShell>}
