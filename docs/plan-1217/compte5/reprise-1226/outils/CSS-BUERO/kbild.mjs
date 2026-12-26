// R dist karte out rolle… : Höhe, Kästen, Bilder (hell, dunkel), Tippen öffnet
const [,,R,dist,karte,out,...rollen]=process.argv;import fs from "node:fs";fs.mkdirSync(out,{recursive:true});process.chdir(R);process.env.TZ="Europe/Berlin";
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const r of rollen){const s=await bank.sitzung({drole:r,breite:390,planspiel:false}),p=s.page;const err=[];p.on("pageerror",e=>err.push(String(e).slice(0,120)));await p.setViewportSize({width:390,height:900});await s.geh("/lage");await p.waitForTimeout(12000);
const m=()=>p.evaluate(()=>[document.querySelector(".content").scrollHeight,document.documentElement.scrollWidth,[...document.querySelectorAll("[data-kasten]")].map(e=>(e.dataset.anker||e.className)+":"+e.dataset.kasten+":"+Math.round(e.getBoundingClientRect().height)+":"+e.scrollHeight+":"+e.querySelector(":scope>.lk-knopf")?.textContent)]);
console.log(r,JSON.stringify(await m(),null,1));
const bild=async n=>{const h=Math.min(16000,(await m())[0]+80);await p.setViewportSize({width:390,height:h});await p.waitForTimeout(2500);await p.screenshot({path:`${out}/${r}-${n}.jpg`,type:"jpeg",quality:82,animations:"disabled",timeout:25000}).catch(e=>console.log("BILD",String(e).slice(0,80)));await p.setViewportSize({width:390,height:900});await p.waitForTimeout(600)};
await bild("hell");
const k=p.locator('[data-kasten=zu]>.lk-knopf').first();if(await k.count()){await k.scrollIntoViewIfNeeded();await k.click();await p.waitForTimeout(500);console.log("offen",JSON.stringify((await m())[2][0]),"erste sichtbar");const w=p.locator('[data-kasten=auf]>.lk-knopf').first();await w.scrollIntoViewIfNeeded();await w.click();await p.waitForTimeout(500);console.log("zu",JSON.stringify((await m())[2][0]))}
if(process.env.DUNKEL){await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});await bild("dunkel")}
console.log("fehler",err);await s.zu()}await bank.zu();process.exit(0);
