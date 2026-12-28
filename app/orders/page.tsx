'use client'
import Link from 'next/link'
import ActiveOrders from '../components/ActiveOrders'
import AppShell from '../components/AppShell'
import PastOrders from '../components/PastOrders'
import {useHistory} from '../components/hooks'

export default function Orders(){const h=useHistory()
return <AppShell><main className="pad page-narrow stack">
  <h1>Orders</h1><ActiveOrders/>
  {h&&(h.length?<PastOrders items={h}/>:<div className="stack"><p className="empty">You haven’t sent anything yet.</p><Link href="/delivery" className="btn fit">Send an order</Link></div>)}
</main></AppShell>}
