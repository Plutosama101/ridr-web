import Link from 'next/link'
import LiveMap from './components/LiveMap'
import SendForm from './components/SendForm'
import {DROPOFF,PICKUP,ROUTE} from '../lib/geo'

// CC BY-SA photos: the licence requires the visible credit in the footer. Keep it in step with the images.
const COMMONS='https://commons.wikimedia.org/wiki/File:',SA='https://creativecommons.org/licenses/by-sa/'
const CREDITS=[
  {what:'Skyline',by:'Obibillion1',v:'4.0',file:'Abeokuta_city_37.jpg'},
  {what:'Cloth',by:'LensEye Media',v:'4.0',file:'Adire.jpg'},
  {what:'Pots',by:'Kritzolina',v:'4.0',file:'Food_in_Abuja_02.jpg'},
]

export default function Landing(){return <div className="land">
  <header className="land-hero">
    <nav className="land-nav" aria-label="Main">
      <Link href="/" className="land-brand">ridr</Link>
      <Link href="/login">Log in</Link>
      <Link href="/onboarding">Get started</Link>
    </nav>
    <div className="land-top">
      <h1>Wetin you wan send?</h1>
      <SendForm/>
    </div>
    <img className="land-city" src="/photos/ogun.webp" srcSet="/photos/ogun-960.webp 960w, /photos/ogun.webp 1920w" sizes="(max-width:899px) 840px, 100vw" width={1920} height={1082} fetchPriority="high" alt="Rooftops, rocks and green hills in Ogun State under a wide sky"/>
  </header>

  <main>
    <section className="land-what">
      <img src="/photos/cloth.webp" width={1958} height={1159} loading="lazy" alt="Dyed adire cloth hanging out to dry"/>
      <div><h2>You make the sale. We carry the order.</h2>
      <p>Fabric, food, hair, shoes, phone parts. When a customer orders, book a rider from your shop and get back to the next one.</p></div>
    </section>

    <section className="land-trip">
      <svg className="land-wave" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V38C1260 104 1050 100 820 56S330 -4 0 78Z"/></svg>
      <div className="land-trip-text">
        <h2>Mowe to Ofada, while you mind the shop</h2>
        <dl>
          <div><dt>You book</dt><dd>Your shop, your customer’s address and the kind of ride you want. You see the price before you confirm.</dd></div>
          <div><dt>A rider picks up</dt><dd>You get their name and plate number before they reach your shop.</dd></div>
          <div><dt>You watch it move</dt><dd>Your customer gives the rider a code when they have it, so you know it got there.</dd></div>
        </dl>
      </div>
      <div className="land-map"><LiveMap interactive={false} route={ROUTE} fit={[...ROUTE,[6.8,3.36]]} markers={[{pos:PICKUP,kind:'pickup'},{pos:DROPOFF,kind:'dropoff'},{pos:ROUTE[8],kind:'rider'}]} label="Example trip from Mowe to Ofada"/></div>
      <svg className="land-wave end" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110H1440V30C1200 -8 1010 22 760 66S260 112 0 48Z"/></svg>
    </section>

    <section className="land-end">
      <div>
        <h2>Mowe, Ofada and environs. We dey come.</h2>
        <Link href="/delivery" className="btn">Send an order</Link>
      </div>
      <img src="/photos/pots.webp" width={1920} height={1150} loading="lazy" alt="Yellow cooking pots lined up at a food stall"/>
    </section>
  </main>

  <footer className="land-foot">
    <p>ridr, Ogun State</p>
    <p className="land-credits">Photos, cropped and toned: {CREDITS.map((c,i)=><span key={c.file}>{i>0&&', '}<a href={COMMONS+c.file}>{c.what}</a> by {c.by} (<a href={`${SA}${c.v}/`}>CC BY-SA {c.v}</a>)</span>)}</p>
  </footer>
</div>}
