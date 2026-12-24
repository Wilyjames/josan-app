// lohn:wieder_offen_zeigen_1224 : November bezahlt und exportiert, dann wieder auf und zu ; welche Zeile zeigt der Zwilling, aus und an?
const m=await G("state:monatsabschluss");Object.assign(m["2026-11"],{status:"geschlossen",wiedergeoeffnetAm:"2026-12-20T10:00:00.000Z",geschlossenAm:"2026-12-21T10:00:00.000Z"});await W("state:monatsabschluss",m);
const fr=Object.entries(await G("state:lohnfreigabe")).filter(([k,f])=>k.startsWith("2026-11|")&&f.status==="freigegeben").map(([k,f])=>[k.split("|")[1],f.name||f.ma||""]);log("frei",fr.length);
await W("state:lohnexporte",{items:[{id:"ex1",monat:"2026-11",typ:"DATEV",status:"aktuell",ts:"2026-12-10T08:00:00.000Z",name:"Übung.csv"}]});
await W("state:lohn",[...((await G("state:lohn"))||[]).filter(x=>x.monat!=="2026-11"),...fr.map(([id],i)=>({id:"ab"+i,maId:id,monat:"2026-11",ts:"2026-12-10T08:00:00.000Z",name:"Übung"}))]);
const sp=(await q("select column_name c,is_nullable n,column_default d,data_type t from information_schema.columns where table_name='lohn_auszahlungen' order by ordinal_position"));log(sp.map(x=>x.c+":"+x.t+(x.n==="NO"&&!x.d?"!":"")).join(" "));
Z.sp=sp;Z.fr=fr;
