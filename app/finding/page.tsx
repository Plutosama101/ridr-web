'use client'
import {useEffect} from 'react'
import {useRouter} from 'next/navigation'
import {closeOrder} from '../../lib/store'
import {legOf} from '../../lib/trip'
import AppShell from '../components/AppShell'
import LiveMap from '../components/LiveMap'
import SendAnother from '../components/SendAnother'
import Route from '../components/Route'
import {useAct,useTrip} from '../components/hooks'

export default function Finding(){const r=useRouter(),{act,busy,err}=useAct();const[o,leave]=useTrip(),found=!!o&&o.go.phase!=='finding',id=o?.id
  useEffect(()=>{if(found)r.replace(`/rider?id=${id}`)},[r,found,id])
  if(!o)return <AppShell tabs={false}>{null}</AppShell>
  const at=legOf(o).pts[0]
return <AppShell tabs={false}>
<main className="trip">
  <div className="trip-map"><LiveMap panel searching interactive={false} zoom={15} center={at} markers={[{pos:at,kind:'rider'}]} label="Searching for riders"/></div>
  <section className="sheet" aria-live="polite">
    <h2>{o.retried?'Finding you another rider…':'Finding your rider…'}</h2>
    <p>We’re looking for a rider close to your pickup. If you cancel before the item is picked up, you don’t pay.</p>
    <Route o={o}/>
    <SendAnother o={o}/>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="link mut" disabled={busy} onClick={()=>act(async()=>{leave(true);try{await closeOrder(o,'Cancelled');r.push('/dashboard')}catch(e){leave(false);throw e}})}>Cancel request</button>
  </section>
</main>
</AppShell>}
