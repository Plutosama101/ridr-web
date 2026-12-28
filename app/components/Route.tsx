'use client'
import {dropoffOf,pickupOf,price,type Order} from '../../lib/trip'
import {naira} from '../../lib/vehicles'
export default function Route({o}:{o:Order}){const due=price(o).atDoor;return <div className="soft-card route">
  <div><span className="dot blue"/><span><small>Pickup</small><b>{pickupOf(o)}</b></span></div>
  <div><span className="dot amber"/><span><small>Drop-off{o.recipient&&` to ${o.recipient}`}</small><b>{dropoffOf(o)}</b></span></div>
  {(o.item||o.note||o.cover||due>0)&&<p className="route-note">{[o.item,o.cover&&'Package cover added',due>0&&`Rider collects ${naira(due)}`,o.note&&`Note: ${o.note}`].filter(Boolean).join(' · ')}</p>}
</div>}
