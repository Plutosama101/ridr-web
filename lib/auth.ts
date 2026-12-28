// DEMO AUTH ONLY: any email and password is accepted, nothing is checked or sent anywhere, and passwords are never stored.
// Used by lib/store.ts only when no Supabase keys are set.
export type User={name:string;email:string}
export const DEMO_USER:User={name:'Kenny',email:'demo@ridr.test'}
const USER='ridr.user',NAMES='ridr.names',NEXT='ridr.next'
const read=<T,>(s:'localStorage'|'sessionStorage',k:string):T|null=>{try{return JSON.parse(window[s].getItem(k)??'null')}catch{return null}}
const write=(s:'localStorage'|'sessionStorage',k:string,v:unknown)=>{try{window[s].setItem(k,JSON.stringify(v))}catch{}}

export const getUser=()=>read<User>('localStorage',USER)
export function signIn(email:string,name?:string){
  const key=email.trim().toLowerCase(),names=read<Record<string,string>>('localStorage',NAMES)??{}
  const part=key.split('@')[0].split(/[._+\d-]+/).filter(Boolean)[0]??'there'
  const user={email:key,name:name?.trim()||names[key]||(key===DEMO_USER.email?DEMO_USER.name:part[0].toUpperCase()+part.slice(1))}
  write('localStorage',NAMES,{...names,[key]:user.name});write('localStorage',USER,user)
}
export const signOut=()=>{try{localStorage.removeItem(USER);sessionStorage.clear()}catch{}}
// Where to go after signing in, when a signed-out visitor opened an app page.
export const setNext=(path:string)=>write('sessionStorage',NEXT,path)
export const takeNext=()=>{const n=read<string>('sessionStorage',NEXT);try{sessionStorage.removeItem(NEXT)}catch{};return n??'/dashboard'}
