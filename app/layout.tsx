import './globals.css'
import {Plus_Jakarta_Sans} from 'next/font/google'
const font=Plus_Jakarta_Sans({subsets:['latin'],variable:'--font'})
export const metadata={title:'ridr',description:'Tap. Match. Deliver. Fast deliveries on demand.'}
export const viewport={width:'device-width',initialScale:1}
// Applies the saved theme (Settings → Appearance) before first paint to avoid a flash.
const themeScript=`try{document.documentElement.dataset.theme=localStorage.getItem('ridr.theme')||'light'}catch(e){}`
export default function Root({children}:{children:React.ReactNode}){
  return <html lang="en" className={font.variable} data-theme="light" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head>
    <body>{children}</body>
  </html>}
