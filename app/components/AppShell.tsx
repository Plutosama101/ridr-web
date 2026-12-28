'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {usePathname,useRouter} from 'next/navigation'
import {setNext} from '../../lib/store'
import {useUser} from './hooks'
import Icon from './Icon'

const NAV=[
  {href:'/dashboard',label:'Home',icon:'home'},
  {href:'/orders',label:'Orders',icon:'list'},
  {href:'/help',label:'Help',icon:'help'},
  {href:'/settings',label:'Profile',icon:'user'},
]

// Desktop: navy sidebar. Phone: bottom tab bar (hidden on full-screen trip steps).
// Demo sign-in check: signed-out visitors go to /login and come back here afterwards.
export default function AppShell({children,tabs=true}:{children:React.ReactNode;tabs?:boolean}){
  const path=usePathname(),r=useRouter(),user=useUser()
  useEffect(()=>{if(user===null){setNext(path+location.search);r.replace('/login')}},[user,path,r])
  const[offline,setOffline]=useState(false)
  useEffect(()=>{const on=(e:Event)=>setOffline(!(e as CustomEvent<boolean>).detail);window.addEventListener('ridr.net',on);return()=>window.removeEventListener('ridr.net',on)},[])
  if(!user)return <div className="shell"/>
  return <div className="shell">
    <aside className="side">
      <Link href="/dashboard" className="side-brand">ridr</Link>
      <Link href="/delivery" className="btn btn-amber side-cta"><Icon name="box"/>Send order</Link>
      <nav className="side-nav" aria-label="Main">
        {NAV.map(n=><Link key={n.href} href={n.href} className={path===n.href?'on':''}><Icon name={n.icon}/>{n.label}</Link>)}
      </nav>
      <Link href="/settings" className="side-user"><span className="avatar sm">{user.name[0]}</span><span className="clip"><b>{user.name}</b><small>{user.email}</small></span></Link>
    </aside>
    <div className={'content'+(tabs?' has-tabbar':'')}>{offline&&<p className="offline" role="status">We can’t reach ridr. Trying again…</p>}{children}</div>
    {tabs&&<nav className="tabbar" aria-label="Main">
      {NAV.map(n=><Link key={n.href} href={n.href} className={'tab'+(path===n.href?' active':'')}><Icon name={n.icon}/>{n.label}</Link>)}
    </nav>}
  </div>
}
