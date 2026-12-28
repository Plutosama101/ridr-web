'use client'
import {useRouter} from 'next/navigation'
import {startOrder} from '../../lib/trip'

// Used on the landing page and dashboard: starts a new order and opens /delivery with both addresses filled in.
export default function SendForm(){const r=useRouter()
return <form className="land-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget)
  startOrder({pickup:String(f.get('pickup')).trim(),dropoff:String(f.get('dropoff')).trim()});r.push('/delivery')}}>
  <label><span className="dot blue"/><span className="sr">Pickup address</span><input name="pickup" placeholder="Pick up from" autoComplete="street-address" required/></label>
  <label><span className="dot amber"/><span className="sr">Drop-off address</span><input name="dropoff" placeholder="Drop off at" autoComplete="off" required/></label>
  <button className="btn btn-amber" type="submit">Send it</button>
</form>}
