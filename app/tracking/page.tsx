'use client'
import {Fragment} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import LiveMap from '../components/LiveMap'
import {codeMessage,legOf,minutesOf,price,riderOf} from '../../lib/trip'
import {closeOrder} from '../../lib/store'
import {naira} from '../../lib/vehicles'
import SendAnother from '../components/SendAnother'
import Route from '../components/Route'
import {useAct,useTrip} from '../components/hooks'

const STEPS=['Accepted','Picked up','On the way','Arrived']

// The code box stands in for the rider's own app.
export default function Tracking(){const r=useRouter(),{act,busy,err,setErr}=useAct();const[o,leave]=useTrip();
  if(!o)return <AppShell tabs={false}>{null}</AppShell>
  const {pts}=legOf(o),{phase,at,end}=o.go,p=price(o),d=riderOf(o)
  const arrived=phase==='arrived',early=phase==='finding'||phase==='coming',step=arrived?3:early?0:at>1?2:1
  const eta=Math.max(1,Math.round(minutesOf(o)*(1-at/end)))
  const finish=(s:'Delivered'|'Returned',code?:string)=>act(async()=>{leave(true);try{await closeOrder(o,s,code);r.push('/delivered')}catch(e){leave(false);throw e}})
return <AppShell tabs={false}>
<main className="trip">
  <div className="trip-map"><LiveMap panel route={pts} fit={pts} markers={[{pos:pts[0],kind:'pickup'},{pos:pts[end],kind:'dropoff'},{pos:pts[at],kind:'rider'}]} label="Live delivery tracking"/></div>
  <section className="sheet">
    <div className="sheet-head" style={{justifyContent:'space-between'}}><Link href="/dashboard" className="icon-btn" aria-label="Back"><Icon name="back"/></Link><Link href="/help" className="link">Help</Link></div>
    <div className="eta" aria-live="polite"><small>{arrived?'Status':'Arriving in'}</small><b style={{color:'var(--ink)'}}>{arrived?'Arrived':`${eta} min`}</b></div>
    <div className="progress">
      <div className="progress-bar">
        {STEPS.map((s,k)=><Fragment key={s}>{k>0&&<span className={k<=step?'done':''}/>}<i className={k<=step?'done':''}>{k<=step&&<Icon name="check" size={14}/>}</i></Fragment>)}
      </div>
      {STEPS.map((s,k)=><span key={s} className={k===step?'cur':k<step?'':'mut'}>{s}</span>)}
    </div>
    <div className="soft-card stack tight">
      <div className="between"><span><small>Delivery code</small><br/><b className="code">{o.code}</b></span><a className="btn btn-outline fit" href={codeMessage(o)} target="_blank" rel="noreferrer">Send on WhatsApp</a></div>
      <small>Send this to {o.recipient||'your customer'}. They give it to the rider only when they have the item.</small>
    </div>
    {arrived&&<form className="stack tight" onSubmit={e=>{e.preventDefault();if(String(new FormData(e.currentTarget).get('handover')).trim()===o.code)finish('Delivered',o.code);else setErr('That code doesn’t match. Ask the customer to check it.')}}>
      <label className="lbl">Demo: enter the code as the rider would<input className="input" name="handover" inputMode="numeric" maxLength={4} autoComplete="off" required/></label>
      {p.atDoor>0&&<small>Rider collects {naira(p.atDoor)} first.</small>}
      {err&&<small role="alert" className="danger">{err}</small>}
      <button className="btn btn-amber" disabled={busy}>Confirm delivery</button>
      <button type="button" className="link mut" disabled={busy} onClick={()=>finish('Returned')}>Customer didn’t take it</button>
    </form>}
    <div className="soft-card between">
      <div className="row"><span className="avatar">{d.initials}</span><span><b>{d.name}</b><br/><small>{d.plate} · {d.vehicle}</small></span></div>
      <a href={`tel:${d.phone}`} className="icon-btn solid" aria-label="Call rider"><Icon name="phone"/></a>
    </div>
    {early&&<Link href={`/rider?id=${o.id}`} className="link">Change rider or cancel</Link>}
    <Route o={o}/>
    <SendAnother o={o}/>
  </section>
</main>
</AppShell>}
