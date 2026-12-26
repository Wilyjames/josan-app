// node vsb.mjs R dist karte out breite theme rolle view…  : ouvre, appuie sur ce qui déplie, photographie chaque [data-vorschlag]
import fs from "node:fs";const [,,R,dist,karte,out,b,th,rolle,...vs]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});const s=await bank.sitzung({drole:rolle,breite:+b,planspiel:false,dunkel:th==="d"}),p=s.page;await p.setViewportSize({width:+b,height:+b<700?844:900});p.on("pageerror",e=>console.log("ERREUR",String(e).slice(0,200)));
for(const x of vs){const [v,...kl]=x.split("|");await s.geh("/"+v);await p.waitForTimeout(7000);
for(const k of kl){const da=await p.evaluate(k=>{const e=[...document.querySelectorAll("button,[role=tab],summary")].find(e=>e.checkVisibility()&&(k.startsWith("#")?e.matches(k.slice(1)):(e.innerText||e.ariaLabel||"").trim().includes(k)));if(e)e.click();return !!e},k);if(!da)console.log("PAS",v,k);await p.waitForTimeout(3500)}
if(th==="d"){await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});await p.waitForTimeout(700)}
const l=await p.evaluate(()=>[...document.querySelectorAll("[data-vorschlag],[data-noch]")].filter(e=>e.checkVisibility()).map((e,i)=>{e.dataset.vsn=i;const r=e.getBoundingClientRect();return [e.dataset.anker||e.className,Math.round(r.width),Math.round(r.height),getComputedStyle(e).borderTopStyle,e.innerText.replace(/\s+/g," ").slice(0,420)]}));
const n=v+"-"+kl.join("_").replace(/[^\w]+/g,"").slice(0,20);console.log("##",n,b,l.length);l.forEach(z=>console.log("  ",JSON.stringify(z)));
const fest=await p.evaluate(()=>/springt ein|springen ein/.exec(document.body.innerText)&&[...document.querySelectorAll("*")].filter(e=>!e.children.length&&/springt ein|springen ein/.test(e.textContent)&&e.checkVisibility()).map(e=>e.className+":"+e.textContent.slice(0,120)).slice(0,5));if(fest)console.log("  NOCH",JSON.stringify(fest));
await p.screenshot({path:`${out}/${rolle}-${n}-${b}${th}.jpg`,type:"jpeg",quality:80});
for(let i=0;i<Math.min(l.length,4);i++){await p.locator(`[data-vsn="${i}"]`).first().scrollIntoViewIfNeeded().catch(()=>{});await p.waitForTimeout(400);await p.screenshot({path:`${out}/${rolle}-${n}-${b}${th}-${i}.jpg`,type:"jpeg",quality:80})}}
await s.zu();await bank.zu();process.exit(0);
