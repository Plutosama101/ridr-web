'use client'
import {useState} from 'react'
import Link from 'next/link'
import {sendReset} from '../../lib/store'
import AuthShell from '../components/AuthShell'
import {useAct} from '../components/hooks'

export default function Forgot(){const{act,busy,err}=useAct();const[sent,setSent]=useState('')
return <AuthShell>
  <Link href="/" className="wordmark">ridr</Link>
  <h1>{sent?'Check your email':'Reset your password'}</h1>
  {sent?<p>If {sent} has an account, we sent it a link to choose a new password.</p>
  :<form className="stack" onSubmit={e=>{e.preventDefault();const email=String(new FormData(e.currentTarget).get('email'));act(async()=>{await sendReset(email);setSent(email)})}}>
    <label className="lbl">Email<input className="input" name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></label>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="btn" type="submit" disabled={busy}>Send link</button>
  </form>}
  <p><Link href="/login">Back to log in</Link></p>
</AuthShell>}
