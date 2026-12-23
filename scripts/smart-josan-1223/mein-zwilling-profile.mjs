import path from "node:path"; const { bankStarten } = await import(path.resolve("scripts/planspiel-abnahme-1222/bank.mjs")); const S=process.env.S;
const P=(process.argv[2]||"chefin,master,einsatzleiter,teamleiter,projektmanager,lohn,lnb,qm,fuhrpark,verwaltung,kraftstoff,material,statistiker,unterkunft,fahrgemeinschaft").split(",");
const bank=await bankStarten({karte:process.env.KARTE,an:["planspiel:fassung_1223","planspiel:fassung_alle_profile_1223","josan:zwilling_eins_1223","zwilling:nach_planspiel_1223","zwilling:entscheidungen_einsatzleitung_1223"],dist:process.env.DIST,bauen:false});
for(const r of P){let s;try{s=await bank.sitzung({drole:r,breite:360,hoehe:780,planspiel:false});const p=s.page;const t=Date.now();await s.geh("/mein_zwilling");await s.ruhig(25000,2000);const ms=Date.now()-t;
const L=()=>p.evaluate(()=>{const q=document.querySelector('[data-anker="mein-zwilling-neu"]');const b=q&&q.innerText;return{neu:!!q,quer:document.documentElement.scrollWidth-innerWidth,ragt:q?[...q.querySelectorAll("*")].filter(e=>{const c=e.getBoundingClientRect();return c.width&&c.right>innerWidth+1&&getComputedStyle(e).position!=="fixed"}).length:-1,t:(b||(document.querySelector("main")||document.body).innerText).replace(/\n+/g," | ")}});
let a=await L();await p.waitForTimeout(12000);const a2=await L();
const kopf=x=>(x.match(/\d+ von \d+ Karten/)||x.match(/Alle ansehen: \d+ Fälle/)||["–"])[0]+" / "+(x.match(/Alle ansehen: \d+ Fälle/)||["–"])[0];
console.log(`\n== ${r} ${ms} ms · neu ${a.neu} · quer ${a.quer} ragt ${a.ragt} · ${kopf(a.t)} → nach 12 s ${kopf(a2.t)} · Wörter ${(a2.t.match(/KRANK|krank|Bahnarzt|undefined|NaN|null|nicht gelesen|\d+[.,]?\d* €/g)||[]).join(",")||"keine"} · http4 ${JSON.stringify(s.http4.slice(0,4)).slice(0,300)}`);
console.log(a2.t.slice(0,560));
await s.bild(S+"/smart/mz/"+r+".png");
const k=p.locator('[data-anker="mein-zwilling-neu"] [data-anker="zn.jetzt"] button').filter({hasNotText:/Mehr dazu|Alle ansehen/});const n=await k.count();if(n){const w=await k.first().innerText();await k.first().click();await s.ruhig(12000,1500);console.log("KLICK",w,"→",await p.evaluate(()=>location.pathname+" · "+(document.querySelector("main")||document.body).innerText.replace(/\n+/g," | ").slice(0,170)));}else console.log("KEIN KNOPF");
}catch(e){console.log("FEHLER",r,e.message.slice(0,300))}finally{await s?.zu?.()}}
await bank.zu();process.exit(0)
