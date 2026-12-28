'use client'
import {useState} from 'react'
export default function Password({label='Password',fresh=false}:{label?:string;fresh?:boolean}){const[show,setShow]=useState(false)
return <div className="lbl"><label htmlFor="pw">{label}</label><span className="pw"><input id="pw" name="password" className="input" type={show?'text':'password'} minLength={fresh?8:undefined} autoComplete={fresh?'new-password':'current-password'} required/>
  <button type="button" className="link" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></span>{fresh&&<small>At least 8 characters</small>}</div>}
