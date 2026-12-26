// node lage7.mjs R dist karte out breite theme rolle… : la Lage entière (page longue) + texte + défauts mesurés dans le Smart-Band
import fs from "node:fs";const [,,R,dist,karte,out,b,th,...rollen]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const r of rollen){let s;try{s=await bank.sitzung({drole:r,breite:+b,planspiel:false,dunkel:th==="d"})}catch(e){console.log("PAS",r,String(e).slice(0,120));continue}
const p=s.page;p.on("pageerror",e=>console.log("ERREUR",r,String(e).slice(0,200)));await p.setViewportSize({width:+b,height:+b<700?844:900});await s.geh("/lage");await p.waitForTimeout(6000);if(th==="d")await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
await p.addStyleTag({content:".fristglocke,.toast,.mitteilung-blase{visibility:hidden!important}"});
const H=await p.evaluate(()=>Math.max(...[...document.querySelectorAll(".content,.main,.macontent")].map(e=>e.scrollHeight),0));await p.setViewportSize({width:+b,height:Math.min(7000,Math.max(900,H+150))});await p.waitForTimeout(1500);
await p.screenshot({path:`${out}/${r}-${b}${th}.jpg`,type:"jpeg",quality:72});
const t=await p.evaluate(()=>({ort:location.pathname,ab:[...document.querySelectorAll(".content *")].filter(e=>e.checkVisibility()&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.scrollWidth>e.clientWidth+2&&/(hidden|clip)/.test(getComputedStyle(e).overflowX)).map(e=>(e.className||e.tagName)+": "+e.innerText.slice(0,80)),txt:(document.querySelector(".content")||document.body).innerText.replace(/\n+/g," | ")}));
fs.writeFileSync(`${out}/${r}-${b}${th}.txt`,t.txt);console.log("##",r,t.ort,H,JSON.stringify(t.ab).slice(0,500));if(process.env.TXT)console.log(t.txt.slice(0,3500));await s.zu()}
await bank.zu();process.exit(0);
