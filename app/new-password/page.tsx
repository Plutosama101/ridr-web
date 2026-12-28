'use client'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {setPassword} from '../../lib/store'
import AuthShell from '../components/AuthShell'
import Password from '../components/Password'
import {useAct,useUser} from '../components/hooks'

// Opened from the reset email. The link signs them in, so no session means it expired or was already used.
export default function NewPassword(){const r=useRouter(),u=useUser(),{act,busy,err}=useAct()
return <AuthShell>
  <Link href="/" className="wordmark">ridr</Link>
  <h1>Choose a new password</h1>
  {u===null?<p>This link has expired or was already used. <Link href="/forgot">Send a new one</Link></p>
  :u&&<form className="stack" onSubmit={e=>{e.preventDefault();const p=String(new FormData(e.currentTarget).get('password'));act(async()=>{await setPassword(p);r.push('/dashboard')})}}>
    <Password label="New password" fresh/>
    {err&&<small role="alert" className="danger">{err}</small>}
    <button className="btn" type="submit" disabled={busy}>Save password</button>
  </form>}
</AuthShell>}
