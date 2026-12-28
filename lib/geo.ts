// Plain TS (no UI imports) so the future Expo app can reuse it.
// routes.json: real roads between the towns we cover (OpenStreetMap routing, shorter direction, simplified).
import routes from './routes.json'
export type LatLng=[number,number]
export type Leg={km:number;pts:LatLng[]}
export const AREAS=[
  {id:'mowe',name:'Mowe',pos:[6.7774,3.4204]},
  {id:'ofada',name:'Ofada',pos:[6.863,3.4291]},
  {id:'loburo',name:'Loburo',pos:[6.8231,3.4476]},
  {id:'pakuro',name:'Pakuro',pos:[6.802,3.4212]},
  {id:'asese',name:'Asese',pos:[6.7667,3.4167]},
  {id:'ibafo',name:'Ibafo',pos:[6.7424,3.4219]},
  {id:'magboro',name:'Magboro',pos:[6.7148,3.4024]},
] as {id:string;name:string;pos:LatLng}[]
const LEGS=routes as unknown as Record<string,Leg>
const area=(id:string)=>AREAS.find(a=>a.id===id)

// Each pair is stored once, so the return trip is the same road reversed.
export function leg(from:string,to:string):Leg{
  const there=LEGS[from+'-'+to];if(there)return there
  const back=LEGS[to+'-'+from];return back?{km:back.km,pts:[...back.pts].reverse()}:LEGS['mowe-ofada']
}
// "12 Ofada Road, Mowe" is in Mowe: the last town named wins.
export function guessArea(text:string){
  let id='',at=-1;for(const a of AREAS){const i=text.toLowerCase().lastIndexOf(a.id);if(i>at){at=i;id=a.id}}
  return id
}
export function nearestArea(p:LatLng,maxKm=4){
  const d=(q:LatLng)=>Math.hypot((p[0]-q[0])*111,(p[1]-q[1])*110)
  const a=[...AREAS].sort((x,y)=>d(x.pos)-d(y.pos))[0];return d(a.pos)<=maxKm?a.id:''
}
// Adds the town unless the address already names it.
export const place=(address:string,id:string)=>{const a=area(id);return !a||address.toLowerCase().includes(a.id)?address:`${address}, ${a.name}`}

// Example trip for the landing page and onboarding.
export const ROUTE=leg('mowe','ofada').pts
export const PICKUP=ROUTE[0]
export const DROPOFF=ROUTE[ROUTE.length-1]
export const NEARBY:LatLng[]=[[6.7825,3.4275],[6.7735,3.4335],[6.7705,3.4135],[6.7865,3.4145],[6.7795,3.4415],[6.7655,3.4245],[6.7905,3.4275]]
