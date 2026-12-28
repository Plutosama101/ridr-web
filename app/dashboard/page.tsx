'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {NEARBY,PICKUP} from '../../lib/geo'
import {PROMO} from '../../lib/trip'
import {naira} from '../../lib/vehicles'
import ActiveOrders from '../components/ActiveOrders'
import AppShell from '../components/AppShell'
import CityPhoto from '../components/CityPhoto'
import LiveMap from '../components/LiveMap'
import PastOrders from '../components/PastOrders'
import SendForm from '../components/SendForm'
import {useHistory,useUser} from '../components/hooks'

export default function Dashboard(){const u=useUser(),h=useHistory();const[hi,setHi]=useState('Hello')
  useEffect(()=>{const t=new Date().getHours();setHi(t<12?'Good morning':t<17?'Good afternoon':'Good evening')},[])
return <AppShell>
<main>
  <section className="dash-hero"><CityPhoto/><h1>{hi}, {u?.name}.<br/>Wetin you wan send?</h1><SendForm/></section>
  <div className="pad dash-body">
    <ActiveOrders/>
    <section>
      <div className="between"><h2>Recent deliveries</h2>{!!h?.length&&<Link href="/orders" className="link">See all</Link>}</div>
      {h&&(h.length?<PastOrders items={h.slice(0,3)}/>:<p className="empty">Nothing yet. Send your first order and it will show up here.</p>)}
    </section>
    <aside className="stack">
      <div className="promo-code"><b>{naira(PROMO.off)} off</b><span>Use code <strong>{PROMO.code}</strong> when you pay.</span></div>
      <div className="map-card"><LiveMap zoom={14} interactive={false} center={PICKUP} markers={[{pos:PICKUP,kind:'me'},...NEARBY.map(p=>({pos:p,kind:'nearby' as const}))]} fit={[PICKUP]} label="Riders near you"/><span className="map-label">Riders around Mowe</span></div>
    </aside>
  </div>
</main>
</AppShell>}
