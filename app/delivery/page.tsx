'use client'
import {useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {AREAS,guessArea,nearestArea} from '../../lib/geo'
import {FEES,ITEMS,SHOP,price} from '../../lib/trip'
import {naira} from '../../lib/vehicles'
import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import LiveMap from '../components/LiveMap'
import {useOrder} from '../components/hooks'

const money=(s:string)=>Number(s.replace(/\D/g,'').slice(0,7))
const Area=({label,value,onChange}:{label:string;value:string;onChange:(v:string)=>void})=>
  <select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} required><option value="">Town</option>{AREAS.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>

export default function Delivery(){const r=useRouter();const[o,set]=useOrder();const[geo,setGeo]=useState(''),[err,setErr]=useState('')
  const locate=()=>{if(!navigator.geolocation)return setGeo('Your browser can’t share your location. Type the address instead.')
    setGeo('Finding you…')
    navigator.geolocation.getCurrentPosition(p=>{const{latitude:a,longitude:b}=p.coords,id=nearestArea([a,b])
      if(!id)return setGeo('You’re outside the towns we cover right now. Type a pickup address in one of them.')
      setGeo('');set({pickup:`My location (${a.toFixed(4)}, ${b.toFixed(4)})`,pickupArea:id})},
      ()=>setGeo('We couldn’t get your location. Type the address instead.'),{timeout:10000})}
  const next=()=>{const max=naira(FEES.maxValue)
    if(!o.value)return setErr('Tell us what the item is worth.')
    if(o.value>FEES.maxValue)return setErr(`We carry items worth up to ${max}.`)
    if(o.collect>FEES.maxValue)return setErr(`Riders can collect up to ${max}.`)
    r.push('/vehicle')}
  const from=AREAS.find(a=>a.id===o.pickupArea)??AREAS[0]
return <AppShell tabs={false}>
<main className="trip">
  <div className="trip-map">
    <LiveMap panel markers={[{pos:from.pos,kind:'me'}]} center={from.pos} zoom={15} label={`Pickup area, ${from.name}`}/>
    <div className="map-top"><Link href="/dashboard" className="icon-btn solid" aria-label="Back"><Icon name="back"/></Link></div>
  </div>
  <form className="sheet" onSubmit={e=>{e.preventDefault();next()}}>
    <h2>Send an order</h2>
    <div className="stack tight">
      <div className="field"><span className="dot blue"/><input aria-label="Pickup address" value={o.pickup} onChange={e=>set({pickup:e.target.value})} onBlur={()=>{if(!o.pickupArea)set({pickupArea:guessArea(o.pickup)})}} placeholder="Pick up from" required/><Area label="Pickup town" value={o.pickupArea} onChange={pickupArea=>set({pickupArea})}/></div>
      <div className="field"><span className="dot amber"/><input aria-label="Drop-off address" value={o.dropoff} onChange={e=>set({dropoff:e.target.value})} onBlur={()=>{if(!o.dropoffArea)set({dropoffArea:guessArea(o.dropoff)})}} placeholder="Drop off at" required/><Area label="Drop-off town" value={o.dropoffArea} onChange={dropoffArea=>set({dropoffArea})}/></div>
      <div className="chips">
        <button type="button" className="chip" onClick={locate}><Icon name="pin" size={16}/>Use my location</button>
        <button type="button" className="chip" onClick={()=>set({pickup:SHOP,pickupArea:guessArea(SHOP)})}><Icon name="home" size={16}/>My shop</button>
      </div>
      {geo&&<small role="status">{geo}</small>}
    </div>
    <fieldset className="plain"><legend>What’s inside?</legend><div className="chips wrap">
      {ITEMS.map(i=><button type="button" key={i} aria-pressed={o.item===i} className={'chip'+(o.item===i?' on':'')} onClick={()=>set({item:i})}>{i}</button>)}
    </div></fieldset>
    <div className="pair">
      <label className="lbl">Customer’s name<input className="input" value={o.recipient} onChange={e=>set({recipient:e.target.value})} required/></label>
      <label className="lbl">Their phone<input className="input" type="tel" value={o.phone} onChange={e=>set({phone:e.target.value})} pattern="[+]?[0-9 \-]{10,17}" title="A phone number, like 0803 000 0000" placeholder="0800 000 0000" required/></label>
    </div>
    <label className="lbl">What’s the item worth? (₦)<input className="input" name="value" inputMode="numeric" value={o.value?o.value.toLocaleString('en-NG'):''} onChange={e=>set({value:money(e.target.value)})} placeholder={`Up to ${FEES.maxValue.toLocaleString('en-NG')}`} required/></label>
    <fieldset className="plain"><legend>Who pays for delivery?</legend><div className="chips wrap">
      <button type="button" aria-pressed={o.payer==='shop'} className={'chip'+(o.payer==='shop'?' on':'')} onClick={()=>set({payer:'shop'})}>I’ll pay now</button>
      <button type="button" aria-pressed={o.payer==='customer'} className={'chip'+(o.payer==='customer'?' on':'')} onClick={()=>set({payer:'customer'})}>Customer pays on arrival</button>
    </div></fieldset>
    <label className="lbl">Money to collect for the item (₦, optional)<input className="input" name="collect" inputMode="numeric" value={o.collect?o.collect.toLocaleString('en-NG'):''} onChange={e=>set({collect:money(e.target.value)})} placeholder="Leave empty if they’ve paid you"/></label>
    <label className="lbl">Note for the rider (optional)<input className="input" value={o.note} onChange={e=>set({note:e.target.value})} maxLength={120} placeholder="Gate code, landmark, who to ask for"/></label>
    <label className="switch-row"><span><b>Add package cover</b><br/><small>{o.value?`${naira(price({...o,cover:true}).cover)}. If it’s lost or damaged, you get back up to ${naira(o.value)}`:'Pays you back if the item is lost or damaged'}</small></span><input type="checkbox" className="switch" checked={o.cover} onChange={e=>set({cover:e.target.checked})}/></label>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="btn">Choose a ride</button>
  </form>
</main>
</AppShell>}
