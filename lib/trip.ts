// Plain TS (no UI imports) so the future Expo app can reuse it.
// Demo trip data. Every fee, rate and limit here is a placeholder to agree on before launch.
import {VEHICLES} from './vehicles'
import {DEMO_USER} from './auth'
import {guessArea,leg,place} from './geo'

export const TRIP={pickup:'Mowe Bus Stop, Mowe',dropoff:'Ofada Market, Ofada'}
export const FEES={
  base:1000,baseKm:2,perKm:150, // fare: base covers the first 2 km
  service:300,
  coverRate:.02,coverMin:200,   // package cover: 2% of the item's value
  returnRate:.5,                // undelivered orders: half the fare to bring it back
  maxValue:100000,              // the most an item, or cash collected for it, can be worth
}
export const PROMO={code:'RIDR500',off:500}
export const ITEMS=['Food','Clothes and fabric','Beauty','Electronics','Something else']
export const SHOP=TRIP.pickup // the demo account's saved shop address

export const RIDERS=[
  {name:'Tunde Adeyemi',initials:'TA',rating:4.9,deliveries:1240,phone:'+2348000000000',plate:'LND 482 KJ',vehicle:'Red Honda motorcycle',etaPickup:5},
  {name:'Segun Bello',initials:'SB',rating:4.8,deliveries:860,phone:'+2348000000000',plate:'ABG 219 QA',vehicle:'Blue Bajaj motorcycle',etaPickup:8},
  {name:'Kunle Ajayi',initials:'KA',rating:4.7,deliveries:415,phone:'+2348000000000',plate:'SGM 604 LB',vehicle:'Black TVS motorcycle',etaPickup:6},
]
export const riderOf=(o:Order)=>RIDERS[o.rider%RIDERS.length]
export const SUPPORT_PHONE='+2348000000000'

export type Order={
  pickup:string;pickupArea:string;dropoff:string;dropoffArea:string
  item:string;value:number;recipient:string;phone:string;note:string
  cover:boolean;promo:boolean;vehicle:string
  payer:'shop'|'customer'; // who pays for the delivery
  collect:number;          // money the rider collects for the item itself
  code:string;             // the customer gives this to the rider on arrival
  rider:number;searchedAt:number;retried:boolean // searchedAt: when we (last) started looking for a rider
  id:string;result:Past['status']|''
  billed?:{total:number;returnFee:number} // the price the database set when it was booked
}
export const NEW_ORDER:Order={pickup:'',pickupArea:'',dropoff:'',dropoffArea:'',item:'',value:0,recipient:'',phone:'',note:'',cover:false,promo:false,vehicle:'economy',payer:'shop',collect:0,code:'',rider:0,searchedAt:0,retried:false,id:'',result:''}

// The order being filled in: one per browser tab.
const DRAFT='ridr.draft'
export const loadOrder=():Order=>{try{return {...NEW_ORDER,...JSON.parse(sessionStorage.getItem(DRAFT)??'{}')}}catch{return NEW_ORDER}}
export const saveOrder=(patch:Partial<Order>)=>{const o={...loadOrder(),...patch};try{sessionStorage.setItem(DRAFT,JSON.stringify(o))}catch{};return o}
export const startOrder=(patch:Partial<Order>={})=>saveOrder({...NEW_ORDER,pickupArea:guessArea(patch.pickup??''),dropoffArea:guessArea(patch.dropoff??''),...patch})
export const isReady=(o:Order)=>!!(o.pickup&&o.pickupArea&&o.dropoff&&o.dropoffArea&&o.recipient&&o.phone&&o.value>0)

// Orders on their way: any number per account, kept until each is delivered, returned or cancelled.
const live=(email:string)=>'ridr.active.'+email
export const loadActive=(email:string):Order[]=>{try{return JSON.parse(localStorage.getItem(live(email))??'[]')}catch{return []}}
const putActive=(email:string,l:Order[])=>{try{localStorage.setItem(live(email),JSON.stringify(l))}catch{}}
// Turns the draft into a live order. The draft is cleared, so pressing the button twice can't place it twice.
export function confirmOrder(email:string){
  const o=loadOrder();if(!isReady(o))return null
  const now=loadActive(email),used=now.map(x=>x.code);let code=''
  do code=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);while(used.includes(code))
  const placed:Order={...o,id:Date.now().toString(36)+code,code,rider:now.length,searchedAt:Date.now()}
  putActive(email,[placed,...now]);saveOrder(NEW_ORDER);return placed
}
export const anotherRider=(email:string,id:string)=>putActive(email,loadActive(email).map(o=>o.id===id?{...o,rider:o.rider+1,searchedAt:Date.now(),retried:true}:o))

// Demo clock: progress comes from the time since booking, so every order keeps moving whichever page is open.
const FIND=5000,COLLECT=20000,HOP=1200
export type Phase='finding'|'coming'|'moving'|'arrived'
export function progress(o:Order,now:number):{phase:Phase;at:number;end:number}{
  const end=legOf(o).pts.length-1,t=now-o.searchedAt
  if(t<FIND)return {phase:'finding',at:0,end}
  if(t<FIND+COLLECT)return {phase:'coming',at:0,end}
  const at=Math.min(end,1+Math.floor((t-FIND-COLLECT)/HOP));return {phase:at>=end?'arrived':'moving',at,end}
}

export const pickupOf=(o:Order)=>place(o.pickup||TRIP.pickup,o.pickupArea)
export const dropoffOf=(o:Order)=>place(o.dropoff||TRIP.dropoff,o.dropoffArea)
export const legOf=(o:Order)=>leg(o.pickupArea||'mowe',o.dropoffArea||'ofada')
export const minutesOf=(o:Order)=>Math.round(legOf(o).km*2)+3

const to50=(n:number)=>Math.round(n/50)*50
export function price(o:Order){
  const vehicle=VEHICLES.find(v=>v.id===o.vehicle)??VEHICLES[0],{km}=legOf(o)
  const fare=(rate:number)=>to50((FEES.base+Math.max(0,km-FEES.baseKm)*FEES.perKm)*rate)
  const ride=fare(vehicle.rate),cover=o.cover?Math.max(FEES.coverMin,to50(o.value*FEES.coverRate)):0,off=o.promo?PROMO.off:0
  const total=o.billed?.total??ride+FEES.service+cover-off
  return {km,vehicle,fare,ride,cover,off,total,
    returnFee:o.billed?.returnFee??to50(ride*FEES.returnRate),
    atDoor:(o.payer==='customer'?total:0)+o.collect}
}

// WhatsApp link that sends the customer their code. Nigerian numbers: 0803... becomes 234803...
export function codeMessage(o:Order){
  const due=price(o).atDoor,n=o.phone.replace(/\D/g,'').replace(/^0/,'234')
  const text=`Your order is coming with ridr. When you have it in your hands, give the rider this code: ${o.code}.`+(due?` Please have ₦${due.toLocaleString('en-NG')} ready to pay the rider.`:'')
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}

export type Past={id?:string;from:string;to:string;fromArea?:string;toArea?:string;when:string;price:number;status:'Delivered'|'Returned'|'Cancelled';stars?:number;confirmed?:boolean;collected?:number}
// Sample history, shown only for the demo account.
const SAMPLE:Past[]=[
  {from:TRIP.pickup,to:'Ofada Market, Ofada',when:'12 Dec, 2:14 pm',price:2900,status:'Delivered',stars:5,confirmed:true},
  {from:TRIP.pickup,to:'Ibafo Market, Ibafo',when:'9 Dec, 11:02 am',price:1850,status:'Delivered',stars:4,confirmed:true,collected:12000},
  {from:TRIP.pickup,to:'Loburo Junction, Loburo',when:'6 Dec, 6:40 pm',price:0,status:'Cancelled'},
]
const hist=(email:string)=>'ridr.history.'+email
const own=(email:string):Past[]=>{try{return JSON.parse(localStorage.getItem(hist(email))??'[]')}catch{return []}}
const put=(email:string,h:Past[])=>{try{localStorage.setItem(hist(email),JSON.stringify(h.slice(0,20)))}catch{}}
export const loadHistory=(email:string)=>[...own(email),...(email===DEMO_USER.email?SAMPLE:[])]
const LAST='ridr.last' // the order just closed, for the page that follows
export const loadLast=():Order|null=>{try{return JSON.parse(sessionStorage.getItem(LAST)??'null')}catch{return null}}
export const saveLast=(o:Order)=>{try{sessionStorage.setItem(LAST,JSON.stringify(o))}catch{}}
export const shortDate=(d:Date)=>d.toLocaleString('en-NG',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
export function closeOrder(email:string,id:string,status:Past['status']){
  const now=loadActive(email),o=now.find(x=>x.id===id);if(!o)return
  const p=price(o),cost={Delivered:p.total,Returned:p.total+p.returnFee,Cancelled:0}[status],ok=status==='Delivered'
  put(email,[{id,from:pickupOf(o),to:dropoffOf(o),fromArea:o.pickupArea,toArea:o.dropoffArea,when:shortDate(new Date()),price:cost,status,confirmed:ok,collected:ok?o.collect:0},...own(email)])
  putActive(email,now.filter(x=>x.id!==id))
}
export const rate=(email:string,id:string,stars:number)=>put(email,own(email).map(d=>d.id===id?{...d,stars}:d))
