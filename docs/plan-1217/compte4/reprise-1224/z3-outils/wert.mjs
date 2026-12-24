import fs from "node:fs";const S="/tmp/claude-0/s/742886069821/scratchpad",Z=S+"/zug/scripts/planspiel-abnahme-1222/";const{bankStarten}=await import(Z+"bank.mjs");const{weltFaelle}=await import(Z+"welt-faelle.mjs");
const b=await bankStarten({karte:S+"/k-heute.tsv",dist:S+"/bank/"+(process.env.D||"ec-n6"),bauen:false,welt:weltFaelle({})});const L=JSON.parse(process.env.L);
for(const w of (process.env.WER||"master").split(",")){const s=await b.sitzung({drole:w,breite:+(process.env.B||1440),dunkel:!!process.env.DUNKEL,skala:+(process.env.SK||1),planspiel:false});
for(const[v,sel]of L){await s.geh("/"+v);await s.page.waitForTimeout(1500);await s.ruhig(8000,500);for(let i=0;i<6;i++){await s.page.mouse.move(800,500);await s.page.mouse.wheel(0,900);await s.page.waitForTimeout(100);}await s.page.waitForTimeout(2500);await s.ruhig(8000,500);
 await s.page.evaluate(()=>{for(const d of document.querySelectorAll("main details:not([open]), .content details:not([open])"))d.open=true;});await s.page.waitForTimeout(500);
 const t=await s.page.evaluate((q)=>[...document.querySelectorAll(q)].slice(0,8).map(e=>e.innerText.replace(/\s+/g," ").slice(0,330)),sel);console.log("##",w,v,JSON.stringify(t,null,0));
 if(process.env.DUNKEL)await s.page.evaluate(()=>{document.documentElement.dataset.theme="dark";});await s.page.waitForTimeout(400);if(process.env.BILD){const h=await s.page.$(sel);if(h){await h.scrollIntoViewIfNeeded().catch(()=>{});await s.page.waitForTimeout(300);await s.page.screenshot({path:S+"/"+process.env.BILD+"-"+w+"-"+v+".png"});}}}
console.log("4xx",JSON.stringify(s.http4.slice(0,6)));await s.zu();}
await b.zu();process.exit(0);
