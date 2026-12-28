'use client'
import {useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {LIVE,signUp,takeNext} from '../../lib/store'
import AuthShell from '../components/AuthShell'
import Password from '../components/Password'
import {useAct} from '../components/hooks'

export default function Signup(){const r=useRouter(),{act,busy,err}=useAct();const[sent,setSent]=useState('')
if(sent)return <AuthShell>
  <Link href="/" className="wordmark">ridr</Link>
  <h1>Check your email</h1>
  <p>We sent a link to {sent}. Open it to finish creating your account.</p>
  <p>Already have an account? <Link href="/login">Log in</Link></p>
</AuthShell>
return <AuthShell>
  <Link href="/" className="wordmark">ridr</Link>
  <h1>Create your account</h1>
  {!LIVE&&<div className="demo-note"><b>This is a demo.</b> Your name and email stay in this browser. Please don’t use a real password.</div>}
  <form className="stack" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),email=String(f.get('email'))
    act(async()=>{if(await signUp(String(f.get('name')),email,String(f.get('password'))))r.push(takeNext());else setSent(email)})}}>
    <label className="lbl">Your name or business name<input className="input" name="name" autoComplete="organization" maxLength={80} required pattern=".*\S.*"/></label>
    <label className="lbl">Email<input className="input" name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></label>
    <Password fresh/>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="btn" type="submit" disabled={busy}>Create account</button>
  </form>
  <p>Already have an account? <Link href="/login">Log in</Link></p>
</AuthShell>}
