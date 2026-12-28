'use client'
import {useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {FEES,PROMO,price} from '../../lib/trip'
import {confirmOrder} from '../../lib/store'
import {naira} from '../../lib/vehicles'
import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import Route from '../components/Route'
import {useAct,useCheckout,useOrder} from '../components/hooks'

const METHODS=[
  {id:'card',label:'Debit card',d:'Visa, Mastercard or Verve',icon:'card'},
  {id:'bank',label:'Bank transfer',d:'Pay from your bank app',icon:'bank'},
  {id:'cash',label:'Cash at pickup',d:'Pay the rider when they reach your shop',icon:'cash'},
]

export default function Payment(){const r=useRouter(),{act,busy,err:fail}=useAct();useCheckout();const[o,set]=useOrder();const[m,setM]=useState('card'),[err,setErr]=useState('')
  const p=price(o),mine=o.payer==='shop',who=o.recipient||'Your customer'
return <AppShell>
<main className="pad page-narrow">
  <div className="back-row"><Link href="/vehicle" className="icon-btn" aria-label="Back"><Icon name="back"/></Link><h1>{mine?'Pay for delivery':'Check your order'}</h1></div>
  <div className="two-col">
    <section className="stack">
      {mine?<><h3>Pay with</h3>
      <div className="stack tight" role="radiogroup" aria-label="Payment method">
        {METHODS.map(x=><button key={x.id} role="radio" aria-checked={m===x.id} className={'option'+(m===x.id?' on':'')} onClick={()=>setM(x.id)}>
          <span className="opt-icon"><Icon name={x.icon}/></span><span><b>{x.label}</b><br/><small>{x.d}</small></span><span className="radio"/></button>)}
      </div></>:<p>{who} pays the rider {naira(p.atDoor)} on arrival, by cash or transfer. You pay nothing now.</p>}
      <Route o={o}/>
      <div className="stack tight terms">
        {o.collect>0&&<p>The rider collects {naira(o.collect)} for your item. We send it to you after delivery.</p>}
        <p>If {o.recipient||'your customer'} doesn’t take the order, the rider brings it back. You pay {mine?`${naira(p.returnFee)} more`:`the delivery fee plus ${naira(p.returnFee)}`} for the return.</p>
        <p>{o.cover?`Covered up to ${naira(o.value)} if it’s lost or damaged.`:'No package cover on this order.'}</p>
      </div>
    </section>
    <aside className="stack sticky">
      <div className="card summary">
        <div className="between"><span className="mut">{p.vehicle.name}, {p.km} km</span><span>{naira(p.ride)}</span></div>
        <div className="between"><span className="mut">Service fee</span><span>{naira(FEES.service)}</span></div>
        {p.cover>0&&<div className="between"><span className="mut">Package cover</span><span>{naira(p.cover)}</span></div>}
        {p.off>0&&<div className="between promo-on"><span>{PROMO.code} <button className="link" onClick={()=>set({promo:false})}>Remove</button></span><span>−{naira(p.off)}</span></div>}
        <div className="between sum"><b>{mine?'You pay':'Customer pays for delivery'}</b><span className="total">{naira(p.total)}</span></div>
      </div>
      {!o.promo&&<form className="promo-form" onSubmit={e=>{e.preventDefault();const ok=String(new FormData(e.currentTarget).get('code')).trim().toUpperCase()===PROMO.code;setErr(ok?'':'That code isn’t valid. Check the spelling and try again.');if(ok)set({promo:true})}}>
        <label className="sr" htmlFor="code">Promo code</label><input id="code" name="code" className="input" placeholder="Promo code" autoComplete="off" required/><button className="btn btn-outline">Apply</button>
        {err&&<small role="alert" className="danger">{err}</small>}
      </form>}
      {fail&&<small role="alert" className="danger">{fail}</small>}
      <button className="btn btn-amber" disabled={busy} onClick={()=>act(async()=>{const id=await confirmOrder();if(id)r.push(`/finding?id=${id}`)})}>{mine&&m!=='cash'?`Pay ${naira(p.total)}`:'Find a rider'}</button>
      <small>Payments aren’t connected yet. No money moves.</small>
    </aside>
  </div>
</main>
</AppShell>}
