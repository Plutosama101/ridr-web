'use client'
import {useEffect,useState} from 'react'
import {useRouter} from 'next/navigation'
import {LIVE,getUser,loadActive,loadHistory,type User} from '../../lib/store'
import {NEW_ORDER,isReady,loadOrder,progress,saveOrder,type Order,type Past} from '../../lib/trip'

// Loaded after mount so server and client markup match. undefined = not known yet, null = signed out.
export function useUser(){const[u,setU]=useState<User|null>();useEffect(()=>{getUser().then(setU,()=>setU(null))},[]);return u}
export function useOrder(){const[o,setO]=useState<Order>(NEW_ORDER);useEffect(()=>setO(loadOrder()),[])
  return [o,(patch:Partial<Order>)=>setO(saveOrder(patch))] as const}
// Choosing a ride and paying need a filled-in order.
export function useCheckout(){const r=useRouter(),u=useUser();useEffect(()=>{if(u&&!isReady(loadOrder()))r.replace('/delivery')},[r,u])}

// Loads once signed in, and again every `every` ms. After a failure it retries, and AppShell shows a notice meanwhile.
function useLoad<T>(load:()=>Promise<T>,every:number){const u=useUser();const[v,setV]=useState<T>()
  useEffect(()=>{if(!u)return
    let gone=false,t:ReturnType<typeof setTimeout>
    const say=(ok:boolean)=>window.dispatchEvent(new CustomEvent('ridr.net',{detail:ok}))
    const run=async()=>{let wait=every;try{const x=await load();if(gone)return;setV(x);say(true)}catch{if(gone)return;say(false);wait=5000}
      if(wait)t=setTimeout(run,wait)}
    run();return()=>{gone=true;clearTimeout(t)}},[u,load,every])
  return v}
export const useHistory=():Past[]|undefined=>useLoad(loadHistory,0)

// Every order on its way, with its progress. Progress moves twice a second; the list is fetched less often.
export function useActive(){const l=useLoad(loadActive,LIVE?5000:500);const[now,setNow]=useState(0)
  useEffect(()=>{setNow(Date.now());const t=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(t)},[])
  return l?.map(o=>({...o,go:progress(o,now)}))}
// The order named in the address (/tracking?id=...). Unknown or finished orders go back to Orders.
// `leave` stops that redirect while the page closes the order and goes somewhere else.
export function useTrip(){const r=useRouter(),l=useActive();const[id,setId]=useState<string>(),[left,leave]=useState(false)
  useEffect(()=>setId(new URLSearchParams(location.search).get('id')??''),[])
  const found=l?.find(o=>o.id===id),gone=!left&&!!l&&id!==undefined&&!found
  useEffect(()=>{if(gone)r.replace('/orders')},[gone,r])
  return [found,leave] as const}

// Runs a button's action once at a time and keeps its error message.
export function useAct(){const[busy,setBusy]=useState(false),[err,setErr]=useState('')
  const act=async(fn:()=>Promise<unknown>)=>{if(busy)return;setBusy(true);setErr('')
    try{await fn()}catch(e){setErr(e instanceof Error?e.message:'Something went wrong. Please try again.')}
    setBusy(false)}
  return {act,busy,err,setErr}}
