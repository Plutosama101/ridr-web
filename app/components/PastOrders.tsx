'use client'
import {useRouter} from 'next/navigation'
import {startOrder,type Past} from '../../lib/trip'
import {naira} from '../../lib/vehicles'

export default function PastOrders({items}:{items:Past[]}){const r=useRouter()
return <ul className="past">{items.map((d,i)=><li key={d.when+i}>
  <div className="clip"><b>{d.to}</b><small>From {d.from}</small><small>{d.when} · {d.status}{d.confirmed?' with code':''}{d.stars?` · You gave ${d.stars}★`:''}</small>{!!d.collected&&<small>Collected {naira(d.collected)} for you</small>}</div>
  <div className="past-end"><b>{naira(d.price)}</b><button className="link" onClick={()=>{startOrder({pickup:d.from,dropoff:d.to,...(d.fromArea&&{pickupArea:d.fromArea}),...(d.toArea&&{dropoffArea:d.toArea})});r.push('/delivery')}}>Send again</button></div>
</li>)}</ul>}
