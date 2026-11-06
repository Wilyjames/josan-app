import process from "node:process"; process.env.TZ="Europe/Berlin";
import { it, expect } from "vitest";
const s=new Map(); globalThis.window=globalThis.window||{}; window.localStorage={getItem:k=>s.has(k)?s.get(k):null,setItem:(k,v)=>s.set(k,String(v)),removeItem:k=>s.delete(k)};
const R=await import("../../modules/notifications/einladungRhythmus.js");
for (const mode of ["ignorée","Später","ignorée+3 rechargements"]) it(`n6 ${mode}`,()=>{ s.clear(); const t0=Date.UTC(2026,10,7,7); const jours=[];
  for(let d=0;d<60;d++){ for(let h of mode.includes("rech")?[0,3,6,9]:[0]){ const j=t0+d*864e5+h*36e5; if(!R.einladungRuht(j)){ if(!jours.includes(d)) jours.push(d); R.einladungMerken(j); if(mode==="Später") R.spaeterMerken(j+6e4);} } }
  console.log(mode, jours.join(",")); expect(jours.filter(d=>d<30).length).toBeLessThanOrEqual(7); });
