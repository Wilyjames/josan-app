// coque et app : images toutes les 150 ms à la réouverture lente
import path from "node:path"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
const S="__SCRATCH__/",[d,w="390",weg="/",keys="",th=""]=process.argv.slice(2);process.env.SW="1";
const { bankStarten } = await import(pathToFileURL(path.resolve(S+"josan","scripts/planspiel-abnahme-1222/bankw-tmp.mjs")));
const bank=await bankStarten({karte:S+"banc/karte.tsv",dist:S+d,an:["zwilling:loest_alles_1224","ma:klare_worte_1225","ma:zwei_geraete_1224",...keys.split(",").filter(Boolean)]});
const s=await bank.sitzung({drole:"mitarbeiter",breite:+w,planspiel:false});await s.page.waitForTimeout(26000);s.netz={rtt:150,bw:1.5e6};
console.log("KARTE",await s.page.evaluate(()=>localStorage.getItem("josan:ma:heute")));if(th)await s.page.evaluate(th=>{const o=JSON.parse(localStorage.getItem("josan:anzeige")||"{}");o.theme=th;localStorage.setItem("josan:anzeige",JSON.stringify(o));},th);await s.page.close();
fs.rmSync(S+"coq",{recursive:true,force:true});fs.mkdirSync(S+"coq");
const p=await s.ctx.newPage();const c=await s.ctx.newCDPSession(p);await c.send("Emulation.setCPUThrottlingRate",{rate:4});
await p.addInitScript(()=>{const L=window.__l=[];let v="";const f=()=>{const z=[...document.querySelectorAll("#boot0,.boot,.ma-schlank,.macontent,.tabbar")].map(e=>e.id||e.className.toString().split(" ")[0]+(e.textContent.length>150?"+":"")).join(",");if(z!==v){v=z;L.push(Math.round(performance.now())+" "+z);}};new MutationObserver(f).observe(document,{childList:true,subtree:true});});
let n=0;c.on("Page.screencastFrame",async f=>{fs.writeFileSync(S+`coq/${String(n++).padStart(3,"0")}-${Math.round(f.metadata.timestamp*1000)%1000000}.png`,Buffer.from(f.data,"base64"));c.send("Page.screencastFrameAck",{sessionId:f.sessionId}).catch(()=>{});});
await c.send("Page.startScreencast",{format:"png"});
await p.goto(bank.APP+weg,{waitUntil:"commit"});await p.waitForTimeout(8000);await c.send("Page.stopScreencast");console.log((await p.evaluate(()=>window.__l)).join("\n"));
console.log(fs.readdirSync(S+"coq").join(" "));await s.zu();await bank.zu();process.exit(0);
