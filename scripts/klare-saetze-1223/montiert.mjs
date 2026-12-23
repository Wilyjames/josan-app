import path from "node:path"; import fs from "node:fs"; const { bankStarten } = await import(path.resolve("scripts/planspiel-abnahme-1222/bank.mjs")); const S=process.env.S; fs.mkdirSync(S+"/smart/kl",{recursive:true});
const { unpackWeek } = await import(path.resolve("src/lib/woche.js"));
const bank=await bankStarten({karte:process.env.KARTE,an:["planspiel:fassung_1223","planspiel:fassung_alle_profile_1223"],dist:process.env.DIST,bauen:false});const q=async(s,p)=>(await bank.db.query(s,p)).rows;
const W="21.12-27.12.26",wk=unpackWeek((await q("select value from app_state where key=$1",["plan:week:"+W])).map(r=>typeof r.value==="string"?JSON.parse(r.value):r.value)[0]);
const bn=i=>{const t=wk.blocks[i].titles;const x=Array.isArray(t)?t.find(Boolean):t;return typeof x==="object"?x.name||x.t:x};const wer=(i,d)=>(wk.blocks[i].pers||[]).map(r=>r.perDay[d]).filter(z=>z&&z.gemeldet);
wk.blocks.forEach((b,i)=>console.log(i,bn(i),"Do:",wer(i,3).map(z=>z.gemeldet+"/"+z.funktion).join(", ")));
const id=n=>n.toLowerCase().replace(/ /g,"-"),gestern=new Date();gestern.setDate(gestern.getDate()-1);gestern.setHours(17,54,0,0);let nr=0;
const E=async(sek,dom,akt,x={})=>{const d={...(x.details||{})};await q("insert into event_log(typ,am,domaene,aktion,akteur_name,rolle,vorher,nachher,ref_text,quelle_key,payload) values('verlauf',$1,$2,$3,$4,$5,$6,$7,$8,'verlauf',$9)",[new Date(gestern.getTime()+sek*1000).toISOString(),dom,akt,x.akteur===undefined?"Erika Planer":x.akteur,x.rolle===undefined?"einsatzleiter":x.rolle,x.vorher??null,x.nachher??null,typeof x.ref==="object"&&x.ref?JSON.stringify(x.ref):x.ref===undefined?W:x.ref,JSON.stringify({id:"kl-"+(++nr),details:d})])};
const o=(b,t,f)=>({woche:W,block:b,tag:t,baustelle:bn(b),...(f?{funktion:f}:{})});
const weg=(s,n,b,t,f,x)=>E(s,"plan","schicht_entfernt",{vorher:n,details:{...o(b,t,f),maId:id(n)},...x}),da=(s,n,b,t,f,x)=>E(s,"plan","schicht_zugewiesen",{nachher:n,details:{...o(b,t,f),maId:id(n)},...x});
const dop=(s,n,b,t)=>E(s,"planung","aus_schicht_entfernt",{ref:{weekTag:W,block:b,tag:t,baustelle:bn(b)},nachher:n,details:{wirkung:{bestaetigungenZurueck:1,betroffene:[n]},maId:id(n)}});
// der Fall des Chefs
const [p1,p2]=wer(1,3);await dop(0,"Kira Vorlage",1,3);await weg(0,"Kira Vorlage",1,3,p1.funktion);await da(1,p1.gemeldet,1,3,p1.funktion);await weg(20,"Lasse Attrappe",1,3,p2.funktion);await dop(20,"Lasse Attrappe",1,3);await da(22,p2.gemeldet,1,3,p2.funktion);
// Ersatz rückgängig nach 5 Minuten, Block 0, Do
const a=wer(0,3)[0];await weg(600,a.gemeldet,0,3,a.funktion);await da(601,"Mila Modellmann",0,3,a.funktion);await weg(900,"Mila Modellmann",0,3,a.funktion);await da(901,a.gemeldet,0,3,a.funktion);
// Automat, ohne Funktion, zwei Tage
await weg(1200,"Oda Skizze",2,3,"100 SI",{akteur:"Zwilling",rolle:null});await weg(1500,"Quinn Schablone",0,4);await weg(1800,"Romy Kulisse",3,4,"200 HELFER");await weg(1802,"Romy Kulisse",3,5,"200 HELFER");
// Kasten: zwei Planer
await E(3000,"plan","plan_kasten_uebernommen",{details:{tag:W,kasten:bn(3)}});await E(3300,"plan","plan_kasten_freigegeben",{akteur:"Theo Anders",details:{tag:W}});await E(3400,"plan","personenzeile_geloescht",{akteur:"Theo Anders",vorher:"Quinn Schablone",details:{bi:0,pi:2,grund:"doppelt"}});
// Geschlossenes
await E(4000,"qm","nichtkonformitaet_erfasst",{ref:"pa-nk-9",nachher:"Meldung · GEHEIMTITEL Absperrung",details:{herkunft:"meldung"}});
await E(4100,"antraege","antrag_eingereicht",{ref:"an-1",nachher:"Krank",details:{name:"Ida Fantasius",typ:"krank",grund:"GEHEIMGRUND"}});await E(4150,"antraege","antrag_genehmigt",{ref:"an-2",details:{typ:"vorschuss",betrag:512}});
await E(4200,"stammdaten","mitarbeiter_geaendert",{ref:"enno-sandmark",details:{feld:"telefon"}});await E(4300,"stammdaten","mitarbeiter_geaendert",{ref:"enno-sandmark",vorher:"17,11",nachher:"19,22",details:{feld:"stundenlohn"}});
await E(4400,"lohn","lohn_freigegeben",{ref:"2026-12",details:{betrag:4711}});await E(4500,"koordination","aufgabe_angelegt",{ref:"td-9",details:{titel:"Krankmeldung GEHEIMAUFGABE prüfen"}});await E(4600,"notation","notenvorschlag_erstellt",{ref:"ida-fantasius",details:{note:5}});
await E(4700,"kraftstoff","tankbeleg_geprueft",{ref:"kein-magasin",details:{betrag:88.5}});await E(4800,"material","artikel_geaendert",{ref:"unbekannt-1",details:{}});await E(4900,"zugaenge","passwort_zurueckgesetzt",{ref:{userId:"u-unbekannt"},details:{}});await E(5000,"dateien","dokumentregister_saat",{});
console.log("geschrieben",nr);
for(const [r,br] of JSON.parse(process.env.LISTE)){const s=await bank.sitzung({drole:r,breite:br,hoehe:br<500?780:900}),p=s.page;let f=null;for(let i=0;i<90&&!f;i++){for(const x of p.frames())if(/stadt\.html/.test(x.url())&&await x.evaluate(()=>window.FERTIG===1).catch(()=>false))f=x;await p.waitForTimeout(500);}
 console.log("\n==",r,br,s.griff||"",!!f);if(!f){await s.bild(S+`/smart/kl/${r}-${br}-leer.png`);await s.zu();continue;}
 for(let i=0;i<40;i++){f=p.frames().filter(x=>/stadt\.html/.test(x.url())).pop();const n=await f.evaluate(()=>window.RE&&RE.t?RE.t.length:0).catch(()=>0);if(n>8)break;await p.waitForTimeout(1000);}
 const t=await f.evaluate(()=>(RE.t||[]).map(x=>typeof x==="string"?x:JSON.stringify(x))).catch(e=>[e.message]);console.log("Sätze",t.length);for(const x of t)console.log("  "+x.slice(0,230));
 const alles=await f.evaluate(()=>document.documentElement.outerHTML+JSON.stringify(RE)).catch(()=>"");console.log("GEHEIM:",[...new Set(alles.match(/GEHEIM[A-ZÄÖÜ]+|4711|\b512 |88,50|19,22/g)||[])].join(","),"· Maschinenwort:",[...new Set(alles.match(/\d+ Eintr[äa]ge?|aus dem Plan genommen/g)||[])].slice(0,6).join(","));
 console.log("EINTR:",await f.evaluate(()=>(document.documentElement.outerHTML+JSON.stringify(RE)).match(/.{70}\d+ Eintr[äa]ge?.{50}/g)).catch(()=>""));await s.bild(S+`/smart/kl/${r}-${br}-1.png`);
 const v=f.locator("#modi button",{hasText:/^Verlauf$/});if(await v.count()){await v.first().click();await p.waitForTimeout(4500);await s.bild(S+`/smart/kl/${r}-${br}-verlauf.png`);console.log("VERLAUF:",(await f.evaluate(()=>document.body.innerText)).replace(/\s*\n+\s*/g," | ").slice(0,400));const x=await f.evaluate(()=>document.body.innerText.replace(/\s*\n+\s*/g," | "));const i=x.lastIndexOf("Schichten genommen"); for(const w of ["2 Personen getauscht","Oda Skizze aus","Romy Kulisse aus","Enno Sandmark für"]){const z=f.getByText(w).last();try{await z.click({timeout:4000});await p.waitForTimeout(3500);await s.bild(S+`/smart/kl/${r}-${br}-klick-${w.slice(0,4).trim()}.png`);const y=await f.evaluate(()=>[document.querySelector("#meldung")?.innerText,document.querySelector("#tafelR")?.innerText].map(q=>(q||"").replace(/\s*\n+\s*/g," | ").slice(0,420)));console.log("KLICK",w,"→",y.join(" ## "));}catch(e){console.log("KLICK",w,"geht nicht",e.message.slice(0,80));}}console.log("TAGLISTE:",x.slice(x.indexOf("31 |"),x.indexOf("31 |")+2600));}else console.log("kein Verlauf-Knopf");
 await s.zu();}
await bank.zu();process.exit(0)
