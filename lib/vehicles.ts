// Plain TS (no UI imports) so the future Expo app can reuse it.
// Names from the Figma "Vehicle Preference" frame. `rate` multiplies the distance fare; the rates are placeholders.
export const VEHICLES=[
{id:'economy',name:'Economy',blurb:'Lowest price. May share the trip with orders nearby',rate:1,img:'/figma/car-economy.png'},
{id:'business',name:'Business',blurb:'Goes straight to your customer',rate:1.3,img:'/figma/car-business.png'},
{id:'premium',name:'Premium',blurb:'Straight there, with a top-rated rider',rate:1.6,img:'/figma/car-business.png'}]
export const naira=(n:number)=>'₦'+n.toLocaleString('en-NG')
