import { demoSchichtenDev } from "./src/lib/demoSchichtenDev.js";
let fautes=0,n=0;const start=Date.parse("2026-11-02T00:00:00+01:00");
for(let t=start;t<start+8*86400000;t+=5*60000){const j=new Date(t);
 const mon=new Date(j);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
 for(const x of demoSchichtenDev(mon,j)){n++;const v=Date.parse(x.von),b=Date.parse(x.bis);
  const z=t<v?"vor":t<b?"waehrend":"nach";const tag=+Object.keys(x.acts)[0];
  const dayDate=new Date(mon);dayDate.setDate(mon.getDate()+7*x.woche+tag);
  const berlinDay=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin"}).format(new Date(v));
  const local=`${dayDate.getFullYear()}-${String(dayDate.getMonth()+1).padStart(2,"0")}-${String(dayDate.getDate()).padStart(2,"0")}`;
  const marge=Math.min(Math.abs(t-v),Math.abs(t-b));
  if(z!==x.zustand||tag<0||tag>6||Math.abs(x.woche)>1||local!==berlinDay||marge<30*60000){fautes++;if(fautes<6)console.log(process.env.TZ,j.toISOString(),x.zustand,z,x.woche,tag,local,berlinDay,marge/60000);}}}
console.log(process.env.TZ,"cas",n,"fautes",fautes);
