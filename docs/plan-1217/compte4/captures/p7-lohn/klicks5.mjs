// klicks4.mjs : ⑧ un début de contrat refusé se dit ; ⑨ sortie d'une personne krank
const W="/home/user/josan-app",S="/tmp/claude-0/s/238837738036/scratchpad"; process.env.BANK_TMP=S+"/bank"; import fs from "node:fs";
const {bankStarten}=await import(W+"/scripts/planspiel-abnahme-1222/bank.mjs"); const aus=(n,x)=>console.log(n+" :",JSON.stringify(x)); const dir=S+"/bild/klick-16"; fs.mkdirSync(dir,{recursive:true});
const lies=async(db,k)=>{const r=(await db.query("select value from public.app_state where key=$1",[k])).rows[0];return r?(typeof r.value==="string"?JSON.parse(r.value):r.value):null;};
const setz=(db,k,v)=>db.query("insert into public.app_state (key,value,version) values ($1,$2,900001) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1",[k,JSON.stringify(v)]);
const heute=new Date().toISOString().slice(0,10);
const bank=await bankStarten({karte:S+"/cles.tsv",an:["lohn:vertrag_ab_datum_1223"],weltFertig:async(db)=>{const sd=await lies(db,"app:stammdaten");sd.mitarbeiter.push({id:"p7c",name:"Aaron Probe",vertrag:"geringfuegig_40",eintritt:"2026-01-01"},{id:"p7k",name:"Aaron Krankprobe",vertrag:"vollzeit_168",eintritt:"2026-01-01"},{id:"p7b",name:"Bea Bueroprobe",einsatzbereich:"buero",vertrag:"vollzeit_168",eintritt:"2026-01-01"});sd.loehne={...sd.loehne,p7c:{std:16},p7k:{std:16}};await setz(db,"app:stammdaten",sd);
  const an=await lies(db,"state:antraege")||[];for(const id of ["p7k","p7b"])an.push({id:"k"+id,typ:"krank",status:"genehmigt",maId:id,name:id==="p7k"?"Aaron Krankprobe":"Bea Bueroprobe",von:"2026-12-20",bis:"2026-12-30",erstellt:"2026-12-20T08:00:00Z"});await setz(db,"state:antraege",an);
  await setz(db,"state:monatsabschluss",{"2026-11":{monat:"2026-11",status:"geschlossen",ts:"2026-12-05T08:00:00Z",von:"Probe"}});}});
const schritt=async(n,f)=>{try{await f();}catch(e){aus(n,"FEHLER "+String(e.message).split("\n").slice(0,2).join(" ").slice(0,300));}};
await schritt("9",async()=>{const s=await bank.sitzung({drole:"chefin",planspiel:false,hoehe:1000}),p=s.page;let ok=false;
 for(const o of ["/stamm","/stammdaten","/verwaltung"]){await s.geh(o);await p.waitForTimeout(1500);await s.ruhig(8000,600);const n=await p.locator('[data-anker="verwaltung-stamm-mitarbeiter-entfernen"]').count();aus("9 "+o,[p.url().split("/").slice(3).join("/"),n]);if(n){ok=true;break;}}
 if(!ok){aus("9 boutons",await p.evaluate(()=>[...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(Boolean).slice(0,90)));return;}
 const such=p.locator(".ma-suche input").first();if(await such.count())await such.fill("Krankprobe");await p.waitForTimeout(1000);
 const i=await p.evaluate(()=>{const z=[...document.querySelectorAll("tr")].filter(t=>t.querySelector('[data-anker="verwaltung-stamm-mitarbeiter-entfernen"]')&&([...t.querySelectorAll("input")].some(x=>/Krankprobe/.test(x.value))||/Krankprobe/.test(t.innerText)));if(z[0])z[0].setAttribute("data-p7","1");return z.length;});aus("9 lignes",i);
 await p.locator('tr[data-p7] [data-anker="verwaltung-stamm-mitarbeiter-entfernen"] button').click();await p.waitForTimeout(3000);const d=p.locator("[role=dialog],[role=alertdialog]").last();aus("9 Entfernen",(await d.innerText()).replace(/\s+/g," "));await s.bild(dir+"/9-entfernen.jpg");aus("9 konsole",s.konsole.slice(0,3));await s.zu();});
await bank.zu();process.exit(0);
