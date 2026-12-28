'use client'
import {useRouter} from 'next/navigation'
import {startOrder,type Order} from '../../lib/trip'
// Starts the next order from the same shop, while this one carries on.
export default function SendAnother({o}:{o:Order}){const r=useRouter()
return <button type="button" className="btn btn-outline" onClick={()=>{startOrder({pickup:o.pickup,pickupArea:o.pickupArea});r.push('/delivery')}}>Send another order</button>}
