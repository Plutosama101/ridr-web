// Ogun State skyline. CC BY-SA 4.0, so the credit has to stay with it.
const PAGE='https://commons.wikimedia.org/wiki/File:Abeokuta_city_37.jpg'
export default function CityPhoto(){return <>
  <img className="city" src="/photos/ogun.webp" srcSet="/photos/ogun-960.webp 960w, /photos/ogun.webp 1920w" sizes="(max-width:899px) 100vw, 1200px" alt=""/>
  <small className="city-credit"><a href={PAGE}>Photo</a> by Obibillion1, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>
</>}
