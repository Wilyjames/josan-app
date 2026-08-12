import { activeLocale } from "../i18n.js";

export function emLow(e){return String(e||"").trim().toLowerCase();}
export function tsLabel(ts){try{const d=new Date(ts);const t=new Date();
  const sameDay=d.toDateString()===t.toDateString();
  const time=d.toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"});
  return sameDay?time:d.toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"})+" "+time;}catch{return "";}}
// ---------- Helpers ----------
export const clean=(x)=>String(x??"").replace(/\s+/g," ").trim();
export const isX=(x)=>["x","X","1","ja","JA","Ja","✓"].includes(clean(x));
export const euro=(n)=>`${Number(n||0).toFixed(2).replace(".",",")} €`;
// ============================================================
//  12.08 · DÉFAUT n°90 — LES POURCENTAGES ÉCHAPPAIENT AU FORMAT ALLEMAND
//  QUE TOUS LES MONTANTS RESPECTENT.
//
//  Mesuré sur le même écran, à la même seconde :
//
//      Kosten 3.828,70 €          ← virgule, comme il se doit
//      Marge  4.28 %              ← point
//
//  `euro()` remplace le point par une virgule depuis toujours ; les marges,
//  elles, sortaient en `x + " %"` — le nombre brut de JavaScript. Une quinzaine
//  d'endroits, tous les écrans chiffrés.
//
//  Et la même marge se lisait **4,3 %** au tableau et **4,28 %** dans la
//  simulation : deux arrondis en amont (`Math.round(x*1000)/10` et `R2`) pour
//  un seul fait. L'affichage tranche à une décimale — et supprime le « ,0 »
//  qu'aucun lecteur allemand n'écrit.
// ============================================================
export const prozent=(n)=>{
  if(n==null||isNaN(+n))return "—";
  const r=Math.round(Number(n)*10)/10;
  return `${(Number.isInteger(r)?String(r):r.toFixed(1).replace(".",","))} %`;
};
export const parseHM=(s)=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(clean(s));return m?(+m[1])*60+(+m[2]):null;};
export function splitUhrzeit(u){const m=/^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/.exec(clean(u));return m?[m[1].replace(".",":"),m[2].replace(".",":")]:[null,null];}
export const fmtH=(min)=>`${Math.floor((min||0)/60)}:${String((min||0)%60).padStart(2,"0")}`;
export const initials=(n)=>clean(n).split(" ").filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase();
export function normTel(t){let s=String(t||"").replace(/[+\s\-./()]/g,"");if(!s)return"";if(s.startsWith("00"))s=s.slice(2);else if(s.startsWith("0"))s="49"+s.slice(1);return s;}
export function waLink(tel,msg){return tel?`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`:`https://wa.me/?text=${encodeURIComponent(msg)}`;}
export function slug(s){return clean(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
export const uid=()=>Math.random().toString(36).slice(2,9);
export function fmtCountdown(ms){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);
  const l=activeLocale().slice(0,2),w={de:{i:"in",d:"Tag",ds:"Tagen",h:"Std",m:"Min"},fr:{i:"dans",d:"jour",ds:"jours",h:"h",m:"min"},en:{i:"in",d:"day",ds:"days",h:"h",m:"min"},tr:{i:"",d:"gün",ds:"gün",h:"sa",m:"dk"},pl:{i:"za",d:"dzień",ds:"dni",h:"godz.",m:"min"},ro:{i:"în",d:"zi",ds:"zile",h:"h",m:"min"}}[l]||null;
  if(d>=1)return`${w.i?`${w.i} `:""}${d} ${d>1?w.ds:w.d}${h>0?` ${h} ${w.h}`:""}`;
  const m=Math.floor(ms%36e5/6e4);return`${w.i?`${w.i} `:""}${h>=1?`${h} ${w.h} `:""}${m} ${w.m}`;}
