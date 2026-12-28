import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import {FEES,PROMO,SUPPORT_PHONE} from '../../lib/trip'
import {AREAS} from '../../lib/geo'
import {naira} from '../../lib/vehicles'

const QA=[
  ['Can I send more than one order at once?','Yes. Book the next one while the others are on the way. Each has its own rider, price and delivery code, and they’re all listed under Orders.'],
  ['Where do you deliver?',`${AREAS.map(a=>a.name).join(', ')}.`],
  ['How is the price worked out?',`By distance. ${naira(FEES.base)} covers the first ${FEES.baseKm} km, then it’s ${naira(FEES.perKm)} for each extra km on Economy, plus a ${naira(FEES.service)} service fee.`],
  ['What is the delivery code?','A 4-digit number you send to your customer. They give it to the rider once they have the item, so you know it reached the right person.'],
  ['Can my customer pay?','Yes. Choose “Customer pays on arrival” when you book. The rider can also collect the money for the item and we send it to you.'],
  ['What if my customer doesn’t take the order?',`The rider brings it back to you. The return costs ${FEES.returnRate*100}% of the ride price, on top of the delivery.`],
  ['What can I send?',`Items worth up to ${naira(FEES.maxValue)}.`],
  ['How do I follow an order?','Open Orders and tap the delivery in progress. The map shows your rider from pickup to drop-off.'],
  ['Can I leave instructions for the rider?','Yes. Add a note when you book, such as a gate code or who to ask for. Your rider sees it with the addresses.'],
  ['What is package cover?',`It costs ${FEES.coverRate*100}% of what your item is worth, from ${naira(FEES.coverMin)}. If the item is lost or damaged, you get back up to the value you gave when booking.`],
  ['Can I cancel?','Yes, and you don’t pay, as long as the rider hasn’t picked up the item.'],
  ['How do I use a promo code?',`Enter it on the payment page. ${PROMO.code} takes ${naira(PROMO.off)} off.`],
]
export default function Help(){return <AppShell><main className="pad page-narrow stack">
  <h1>Help</h1>
  <a href={`tel:${SUPPORT_PHONE}`} className="btn fit"><Icon name="phone"/>Call support</a>
  <div className="faq">{QA.map(([q,a])=><details key={q}><summary>{q}<Icon name="down"/></summary><p>{a}</p></details>)}</div>
</main></AppShell>}
