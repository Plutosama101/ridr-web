'use client'
import {useEffect,useRef} from 'react'
import 'leaflet/dist/leaflet.css'
import type {Map as LMap,LayerGroup} from 'leaflet'
import type {LatLng} from '../../lib/geo'

export type Marker={pos:LatLng;kind:'pickup'|'dropoff'|'rider'|'me'|'nearby'}
const SVG={
  pin:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  bike:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="15" r="3"/><circle cx="18.5" cy="15" r="3"/><path d="M5.5 15l4-6h5l4 6M9.5 9 8 6H6M14.5 9l1-3h2"/></svg>',
}
const html=(k:Marker['kind'])=>k==='me'?'<span class="mk mk-me"></span>'
  :k==='nearby'?`<span class="mk mk-nearby">${SVG.bike.replace(/22/g,'14')}</span>`
  :k==='rider'?`<span class="mk mk-rider">${SVG.bike}</span>`
  :`<span class="mk mk-${k}">${SVG.pin}</span>`
const SIZE={me:18,nearby:26,rider:52,pickup:40,dropoff:40}

// Real dark street map (Leaflet + Esri Dark Gray Canvas), like the Figma maps.
export default function LiveMap({markers,route,fit,center,zoom=14,interactive=true,panel=false,searching=false,label='Map'}:{
  markers:Marker[];route?:LatLng[];fit?:LatLng[];center?:LatLng;zoom?:number;interactive?:boolean;panel?:boolean;searching?:boolean;label?:string}){
  const el=useRef<HTMLDivElement>(null),map=useRef<LMap|null>(null),layer=useRef<LayerGroup|null>(null),L=useRef<typeof import('leaflet')|null>(null)
  const key=JSON.stringify([markers,route]),view=JSON.stringify([route,fit,center]),seen=useRef('')
  // The map loads after the first render, so it must draw the newest props, not the ones it started with.
  const latest=useRef(draw);latest.current=draw

  useEffect(()=>{let gone=false
    import('leaflet').then(mod=>{if(gone||!el.current||map.current)return
      const Lf=mod.default??mod;L.current=Lf
      const m=Lf.map(el.current,{maxZoom:16,zoomControl:false,attributionControl:true,dragging:interactive,scrollWheelZoom:interactive,doubleClickZoom:interactive,touchZoom:interactive,keyboard:interactive})
      // Esri "Dark Gray Canvas" basemap + labels: free with attribution, no API key, matches the dark Figma maps.
      const esri='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/'
      const attribution='Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors'
      Lf.tileLayer(esri+'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,attribution}).addTo(m)
      Lf.tileLayer(esri+'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{maxZoom:16}).addTo(m)
      if(interactive)Lf.control.zoom({position:'bottomright'}).addTo(m)
      m.attributionControl.setPrefix(false)
      map.current=m;layer.current=Lf.layerGroup().addTo(m)
      seen.current='';latest.current()
    })
    return()=>{gone=true;map.current?.remove();map.current=null}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  useEffect(()=>{draw()// eslint-disable-next-line react-hooks/exhaustive-deps
  },[key])

  function draw(){const Lf=L.current,m=map.current,g=layer.current;if(!Lf||!m||!g)return
    g.clearLayers()
    if(route)Lf.polyline(route,{color:'#F5A524',weight:4,dashArray:'2 10',lineCap:'round'}).addTo(g)
    for(const mk of markers){const s=SIZE[mk.kind]
      Lf.marker(mk.pos,{icon:Lf.divIcon({html:html(mk.kind),className:'',iconSize:[s,s],iconAnchor:[s/2,s/2]}),keyboard:false,interactive:false}).addTo(g)}
    if(seen.current===view)return // only re-frame when the trip changes, not as the rider moves
    seen.current=view
    const desktop=window.matchMedia('(min-width:900px)').matches
    const pts=fit??markers.map(x=>x.pos)
    if(pts.length>1)m.fitBounds(pts,{paddingTopLeft:[panel&&desktop?480:50,90],paddingBottomRight:[50,50]})
    else m.setView(center??pts[0],zoom)
    if(panel&&desktop&&pts.length<=1)m.panBy([-220,0],{animate:false})
  }

  return <div className="lmap-wrap" role="img" aria-label={label}>
    <div ref={el} className="lmap"/>
    {searching&&<div className={'searching'+(panel?' with-panel':'')} aria-hidden><span/><span/><span/></div>}
  </div>
}
