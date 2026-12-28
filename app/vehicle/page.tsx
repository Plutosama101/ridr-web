'use client'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {legOf,price} from '../../lib/trip'
import {VEHICLES,naira} from '../../lib/vehicles'
import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import Img from '../components/Img'
import LiveMap from '../components/LiveMap'
import Route from '../components/Route'
import {useCheckout,useOrder} from '../components/hooks'

export default function Vehicle(){const r=useRouter();useCheckout();const[o,set]=useOrder(),p=price(o),{pts}=legOf(o)
return <AppShell tabs={false}>
<main className="trip">
  <div className="trip-map">
    <LiveMap panel route={pts} fit={pts} markers={[{pos:pts[0],kind:'pickup'},{pos:pts[pts.length-1],kind:'dropoff'}]} label="Delivery route"/>
    <div className="map-top"><Link href="/delivery" className="icon-btn solid" aria-label="Back"><Icon name="back"/></Link></div>
  </div>
  <section className="sheet">
    <div className="between"><h2>Choose a ride</h2><span className="mut">About {p.km} km</span></div>
    <Route o={o}/>
    <div className="vehicles" role="radiogroup" aria-label="Vehicle">
      {VEHICLES.map(v=><button key={v.id} role="radio" aria-checked={o.vehicle===v.id} className={'vehicle'+(o.vehicle===v.id?' on':'')} onClick={()=>set({vehicle:v.id})}>
        <span className="radio"/>
        <span className="v-img"><Img src={v.img}><Icon name="bike" size={44}/></Img></span>
        <span className="v-txt"><h4>{v.name}</h4><small>{v.blurb}</small></span>
        <span className="v-price"><span className="price">{naira(p.fare(v.rate))}</span></span>
      </button>)}
    </div>
    <div className="fare"><span className="mut">Total with fees</span><b>{naira(p.total)}</b></div>
    <button className="btn" onClick={()=>r.push('/payment')}>Continue</button>
  </section>
</main>
</AppShell>}
