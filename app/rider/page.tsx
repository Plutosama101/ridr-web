'use client'
import {useEffect} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import LiveMap from '../components/LiveMap'
import Route from '../components/Route'
import {anotherRider,closeOrder} from '../../lib/store'
import {legOf,riderOf} from '../../lib/trip'
import type {LatLng} from '../../lib/geo'
import {useAct,useTrip} from '../components/hooks'

export default function RiderFound(){const r=useRouter(),{act,busy,err}=useAct();const[o,leave]=useTrip(),phase=o?.go.phase,id=o?.id
  // Once the item is picked up it's too late to change rider or cancel.
  useEffect(()=>{if(phase==='moving'||phase==='arrived')r.replace(`/tracking?id=${id}`)},[r,phase,id])
  if(!o)return <AppShell tabs={false}>{null}</AppShell>
  const d=riderOf(o),at=legOf(o).pts[0],start:LatLng=[at[0]-.0069,at[1]+.0034]
return <AppShell tabs={false}>
<main className="trip">
  <div className="trip-map"><LiveMap panel route={[start,at]} markers={[{pos:at,kind:'pickup'},{pos:start,kind:'rider'}]} label="Rider on the way to pickup"/></div>
  <section className="sheet">
    <div className="row">
      <span className="avatar lg">{d.initials}</span>
      <div><h3 style={{fontSize:19}}>{d.name}</h3>
        <small style={{fontSize:13}}><span style={{color:'var(--amber)'}}>★</span> {d.rating} · {d.deliveries.toLocaleString()} deliveries</small></div>
    </div>
    <div className="row" style={{flexWrap:'wrap',gap:8}}><span className="tag">{d.plate}</span><span className="tag">{d.vehicle}</span><span className="tag">ID and guarantor checked</span></div>
    <p>Check the plate number before you hand over the item.</p>
    <div className="between">
      <div className="eta"><small>Arriving in</small><b>{d.etaPickup} min</b></div>
      <div className="row"><a href={`sms:${d.phone}`} className="icon-btn soft" aria-label="Message rider"><Icon name="chat"/></a><a href={`tel:${d.phone}`} className="icon-btn solid" aria-label="Call rider"><Icon name="phone"/></a></div>
    </div>
    <Route o={o}/>
    <Link href={`/tracking?id=${o.id}`} className="btn">Track delivery</Link>
    {err&&<small role="alert" className="danger">{err}</small>}
    <div className="between">
      <button className="link" disabled={busy} onClick={()=>act(async()=>{await anotherRider(o.id);r.push(`/finding?id=${o.id}`)})}>Get another rider</button>
      <button className="link mut" disabled={busy} onClick={()=>act(async()=>{leave(true);try{await closeOrder(o,'Cancelled');r.push('/dashboard')}catch(e){leave(false);throw e}})}>Cancel order</button>
    </div>
  </section>
</main>
</AppShell>}
