'use client'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {DEMO_USER} from '../../lib/auth'
import {LIVE,signIn,takeNext} from '../../lib/store'
import AuthShell from '../components/AuthShell'
import Password from '../components/Password'
import {useAct} from '../components/hooks'

export default function Login(){const r=useRouter(),{act,busy,err}=useAct()
  const go=(email:string,password='')=>act(async()=>{await signIn(email,password);r.push(takeNext())})
return <AuthShell>
  <Link href="/" className="wordmark">ridr</Link>
  <h1>Welcome back</h1>
  {!LIVE&&<div className="demo-note"><b>This is a demo.</b> Any email and password will work. Please don’t use a real password.
    <button type="button" className="btn btn-amber" onClick={()=>go(DEMO_USER.email)}>Continue as {DEMO_USER.name}</button></div>}
  <form className="stack" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);go(String(f.get('email')),String(f.get('password')))}}>
    <label className="lbl">Email<input className="input" name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></label>
    <Password/>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="btn" type="submit" disabled={busy}>Log in</button>
  </form>
  {LIVE&&<p><Link href="/forgot">Forgot your password?</Link></p>}
  <p>New here? <Link href="/signup">Create an account</Link></p>
</AuthShell>}
