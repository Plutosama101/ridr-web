// Accounts and orders. With Supabase keys set (.env.local) this is the real thing: logins are checked, orders live in the
// database, and prices and codes are decided there (supabase/migrations). Without keys it is the browser-only demo.
import {createClient,type AuthError} from '@supabase/supabase-js'
import * as demoAuth from './auth'
import * as demo from './trip'
import {place} from './geo'
import {isReady,loadOrder,saveLast,saveOrder,shortDate,NEW_ORDER,type Order,type Past} from './trip'

const URL=process.env.NEXT_PUBLIC_SUPABASE_URL,KEY=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const db=URL&&KEY?createClient(URL,KEY):null
export const LIVE=!!db
export type User=demoAuth.User
export {setNext,takeNext} from './auth'

// Errors carry a message that is safe to show.
const OFFLINE='We couldn’t reach ridr. Check your connection and try again.'
const problem=(e:{message:string;code?:string})=>new Error(/fetch|network/i.test(e.message)?OFFLINE:e.message==='Wrong delivery code'?'That code doesn’t match. Ask the customer to check it.'
  :e.message==='Order not found'?'That order is already closed.':e.message==='Too many orders on the way'?'You have too many orders on the way. Close some first.':'Something went wrong. Please try again.')
const authProblem=(e:AuthError)=>new Error(({
  invalid_credentials:'That email and password don’t match.',
  email_not_confirmed:'Confirm your email first. We sent you a link when you signed up.',
  weak_password:'Choose a longer or less common password.',
  same_password:'That’s already your password. Choose a new one.',
  over_email_send_rate_limit:'Too many emails sent. Wait a few minutes and try again.',
  over_request_rate_limit:'Too many tries. Wait a few minutes and try again.',
  user_already_exists:'You already have an account. Log in instead.',
} as Record<string,string>)[e.code??'']??(/fetch|network/i.test(e.message)?OFFLINE:'Something went wrong. Please try again.'))

export async function getUser():Promise<User|null>{
  if(!db)return demoAuth.getUser()
  const u=(await db.auth.getSession()).data.session?.user;if(!u?.email)return null
  return {email:u.email,name:String(u.user_metadata.name||'').trim()||u.email.split('@')[0]}
}
export async function signIn(email:string,password:string){
  if(!db)return demoAuth.signIn(email)
  const{error}=await db.auth.signInWithPassword({email:email.trim(),password});if(error)throw authProblem(error)
}
// True when signed in straight away, false when they must confirm their email first.
export async function signUp(name:string,email:string,password:string){
  if(!db){demoAuth.signIn(email,name);return true}
  const{data,error}=await db.auth.signUp({email:email.trim(),password,options:{data:{name:name.trim()},emailRedirectTo:location.origin+'/dashboard'}})
  if(error)throw authProblem(error);return !!data.session
}
export async function signOut(){if(db)await db.auth.signOut({scope:'local'});demoAuth.signOut()}
export async function sendReset(email:string){
  if(!db)return
  const{error}=await db.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+'/new-password'});if(error)throw authProblem(error)
}
export async function setPassword(password:string){
  if(!db)return
  const{error}=await db.auth.updateUser({password});if(error)throw authProblem(error)
}

type Row={id:string;status:'active'|'delivered'|'returned'|'cancelled';pickup:string;pickup_area:string;dropoff:string;dropoff_area:string;item:string;value:number;recipient:string;phone:string;note:string
  cover:boolean;promo:boolean;vehicle:string;payer:Order['payer'];collect:number;total:number;return_fee:number;charged:number|null;code:string;demo_rider:number;retried:boolean;searched_at:string;closed_at:string|null;stars:number|null}
const toOrder=(r:Row):Order=>({id:r.id,pickup:r.pickup,pickupArea:r.pickup_area,dropoff:r.dropoff,dropoffArea:r.dropoff_area,item:r.item,value:r.value,recipient:r.recipient,phone:r.phone,note:r.note,
  cover:r.cover,promo:r.promo,vehicle:r.vehicle,payer:r.payer,collect:r.collect,code:r.code,rider:r.demo_rider,retried:r.retried,searchedAt:Date.parse(r.searched_at),result:'',billed:{total:r.total,returnFee:r.return_fee}})
const STATUS={delivered:'Delivered',returned:'Returned',cancelled:'Cancelled'} as const
const toPast=(r:Row):Past=>{const ok=r.status==='delivered';return {id:r.id,from:place(r.pickup,r.pickup_area),to:place(r.dropoff,r.dropoff_area),fromArea:r.pickup_area,toArea:r.dropoff_area,
  when:shortDate(new Date(r.closed_at??Date.now())),price:r.charged??0,status:STATUS[r.status as keyof typeof STATUS],stars:r.stars??undefined,confirmed:ok,collected:ok?r.collect:0}}
const email=async()=>{const u=await getUser();if(!u)throw new Error('Please log in again.');return u.email}

export async function loadActive():Promise<Order[]>{
  if(!db){const u=await getUser();return u?demo.loadActive(u.email):[]}
  const{data,error}=await db.from('orders').select('*').eq('status','active').order('created_at',{ascending:false});if(error)throw problem(error)
  return (data as Row[]).map(toOrder)
}
export async function loadHistory():Promise<Past[]>{
  if(!db){const u=await getUser();return u?demo.loadHistory(u.email):[]}
  const{data,error}=await db.from('orders').select('*').neq('status','active').order('closed_at',{ascending:false}).limit(20);if(error)throw problem(error)
  return (data as Row[]).map(toPast)
}
// Places the draft. Its id is saved first, so trying again after a dropped connection can't place it twice.
export async function confirmOrder():Promise<string|null>{
  if(!db)return demo.confirmOrder(await email())?.id??null
  let o=loadOrder();if(!isReady(o))return null
  if(!o.id)o=saveOrder({id:crypto.randomUUID()})
  const{error}=await db.rpc('place_order',{p_id:o.id,p_pickup:o.pickup,p_pickup_area:o.pickupArea,p_dropoff:o.dropoff,p_dropoff_area:o.dropoffArea,p_item:o.item,p_value:o.value,
    p_recipient:o.recipient,p_phone:o.phone,p_note:o.note,p_cover:o.cover,p_promo:o.promo,p_vehicle:o.vehicle,p_payer:o.payer,p_collect:o.collect})
  if(error)throw problem(error);saveOrder(NEW_ORDER);return o.id
}
export async function anotherRider(id:string){
  if(!db)return demo.anotherRider(await email(),id)
  const{error}=await db.rpc('change_rider',{p_id:id});if(error)throw problem(error)
}
export async function closeOrder(o:Order,status:Past['status'],code?:string){
  if(!db)demo.closeOrder(await email(),o.id,status)
  else{const{error}=await db.rpc('close_order',{p_id:o.id,p_status:status.toLowerCase(),p_code:code??null});if(error)throw problem(error)}
  saveLast({...o,result:status})
}
export async function rate(id:string,stars:number){
  if(!db)return demo.rate(await email(),id,stars)
  const{error}=await db.rpc('rate_order',{p_id:id,p_stars:stars});if(error)throw problem(error)
}
