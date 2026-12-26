import { bankStarten } from "/tmp/claude-0/s/379402078876/scratchpad/app/scripts/planspiel-abnahme-1222/bank.mjs";
const K="/tmp/claude-0/s/379402078876/scratchpad/k7";
const bank=await bankStarten({karte:K+"/cles-prod-1226.tsv",dist:K+"/bank/dist",an:["smart:vorschau_1226"]});
const s=await bank.sitzung({drole:process.argv[2]||"einsatzleiter",planspiel:false}),p=s.page;const t0=Date.now();await s.geh("/lage");
await p.waitForSelector('.lgn-denkt .lgn-reiter',{timeout:30000});
const lies=()=>p.evaluate(()=>({r:[...document.querySelectorAll('.lgn-denkt [data-anker="lage.horizonte"] [data-horizont]')].map(x=>x.innerText.replace(/\s+/g," ")).join(" | "),f:[...document.querySelectorAll('[data-anker="lage.horizonte.fehlt"],[data-ungelesen],[data-laedt]:not([data-laedt=""])')].map(x=>x.innerText).join(" ; "),kopf:(document.querySelector('[data-anker="lage.beidir"]')||{}).innerText}));
let alt="";for(let i=0;i<28;i++){const l=JSON.stringify(await lies());if(l!==alt){console.log(((Date.now()-t0)/1000).toFixed(1)+"s",l);alt=l;}await p.waitForTimeout(1000);}
// Später : die Zeile geht, ohne neu zu laden
const m=p.locator('.lgn-denkt .lgn-mitmehr').first(),id=await m.locator("[data-eintrag]").getAttribute("data-eintrag");await m.locator(".zn-mehrdazu").click();await p.locator("dialog.zn-blatt button",{hasText:/^Später$/}).click();await p.waitForTimeout(1500);
console.log("nach Später",id.split(":")[0],"noch da:",await p.evaluate(i=>!!document.querySelector(`.lgn-denkt [data-anker="lage.horizonte"] [data-eintrag="${CSS.escape(i)}"]`),id),JSON.stringify(await lies()),"Schreiben",s.schreiben.length);
const d=p.locator('.lgn-denkt .lgn-mitmehr').first();await d.locator(".zn-mehrdazu").click();await p.locator("dialog.zn-blatt button",{hasText:/^Dossier öffnen$/}).click();await p.waitForTimeout(1500);console.log("Dossier:",(await p.evaluate(()=>{const x=document.querySelector('[data-anker^="dossier"],[data-anker*="dossier"]:not([data-anker^="lage"])');return x?x.dataset.anker+" "+x.innerText.slice(0,160).replace(/\s+/g," "):null})));
await p.screenshot({path:K+"/bild/dossier.png"});console.log(s.konsole.filter(x=>/pageerror/.test(x)));process.exit(0);
