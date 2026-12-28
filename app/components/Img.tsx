'use client'
import {useEffect,useRef,useState} from 'react'
// Uses the Figma export in /public/figma when it exists; otherwise the fallback image,
// then `children` (e.g. an icon), then nothing.
export default function Img({src,fallback,alt='',className,style,children}:{src:string;fallback?:string;alt?:string;className?:string;style?:React.CSSProperties;children?:React.ReactNode}){
  const[s,setS]=useState(src);const[dead,setDead]=useState(false);const ref=useRef<HTMLImageElement>(null)
  const fail=()=>{if(fallback&&s!==fallback)setS(fallback);else setDead(true)}
  useEffect(()=>{const i=ref.current;if(i&&i.complete&&i.naturalWidth===0)fail()// eslint-disable-next-line react-hooks/exhaustive-deps
  },[s])
  if(dead)return <>{children}</>
  return <img ref={ref} src={s} alt={alt} className={className} style={style} onError={fail}/>
}
