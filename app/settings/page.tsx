'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {signOut} from '../../lib/store'
import AppShell from '../components/AppShell'
import Icon from '../components/Icon'
import {useUser} from '../components/hooks'

const THEMES=[{id:'light',label:'Light',icon:'sun'},{id:'dark',label:'Dark',icon:'moon'},{id:'system',label:'System',icon:'device'}]
const MENU=[{label:'Your orders',icon:'list',href:'/orders'},{label:'Help',icon:'help',href:'/help'}]

export default function Settings(){const r=useRouter(),u=useUser();const[theme,setTheme]=useState('light')
  useEffect(()=>{setTheme(document.documentElement.dataset.theme||'light')},[])
  const pick=(t:string)=>{setTheme(t);document.documentElement.dataset.theme=t;try{localStorage.setItem('ridr.theme',t)}catch{}}
return <AppShell>
<main className="pad stack" style={{maxWidth:680}}>
  <h1>Profile</h1>
  <div className="row"><span className="avatar lg">{u?.name[0]}</span><span className="clip"><b>{u?.name}</b><br/><small>{u?.email}</small></span></div>
  <h3>Appearance</h3>
  <div className="themes" role="radiogroup" aria-label="Theme">{THEMES.map(t=><button key={t.id} role="radio" aria-checked={theme===t.id} className={'theme-btn'+(theme===t.id?' on':'')} onClick={()=>pick(t.id)}><Icon name={t.icon} size={24}/>{t.label}</button>)}</div>
  <div className="card menu">{MENU.map(m=><Link key={m.label} href={m.href}><span className="opt-icon"><Icon name={m.icon}/></span>{m.label}<Icon name="chevron"/></Link>)}</div>
  <button className="btn btn-outline fit" onClick={()=>{signOut().finally(()=>r.push('/'))}}>Log out</button>
</main>
</AppShell>}
