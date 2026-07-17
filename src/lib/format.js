export function emLow(e){return String(e||"").trim().toLowerCase();}
export function tsLabel(ts){try{const d=new Date(ts);const t=new Date();
  const sameDay=d.toDateString()===t.toDateString();
  const time=d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
  return sameDay?time:d.toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})+" "+time;}catch{return "";}}
// ---------- Helpers ----------
export const clean=(x)=>String(x??"").replace(/\s+/g," ").trim();
export const isX=(x)=>["x","X","1","ja","JA","Ja","✓"].includes(clean(x));
export const euro=(n)=>`${Number(n||0).toFixed(2).replace(".",",")} €`;
export const parseHM=(s)=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(clean(s));return m?(+m[1])*60+(+m[2]):null;};
export function splitUhrzeit(u){const m=/^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/.exec(clean(u));return m?[m[1].replace(".",":"),m[2].replace(".",":")]:[null,null];}
export const fmtH=(min)=>`${Math.floor((min||0)/60)}:${String((min||0)%60).padStart(2,"0")}`;
export const initials=(n)=>clean(n).split(" ").filter(Boolean).map(w=>w[0]).join("").slice(0,2).toUpperCase();
export function normTel(t){let s=String(t||"").replace(/[+\s\-./()]/g,"");if(!s)return"";if(s.startsWith("00"))s=s.slice(2);else if(s.startsWith("0"))s="49"+s.slice(1);return s;}
export function waLink(tel,msg){return tel?`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`:`https://wa.me/?text=${encodeURIComponent(msg)}`;}
export function slug(s){return clean(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
export const uid=()=>Math.random().toString(36).slice(2,9);
export function fmtCountdown(ms){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);
  if(d>=1)return`in ${d} Tag${d>1?"en":""}${h>0?" "+h+" Std":""}`;
  const m=Math.floor(ms%36e5/6e4);return h>=1?`in ${h} Std ${m} Min`:`in ${m} Min`;}
