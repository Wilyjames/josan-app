// node schirm.mjs R dist karte out "1440h 390h" rolle /weg… : chaque écran en entier (≤ 5000 px), débordements et textes coupés mesurés
import fs from "node:fs";const [,,R,dist,karte,out,arten,rolle,...wege]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const a of arten.split(" ")){const b=parseInt(a),s=await bank.sitzung({drole:rolle,breite:b,planspiel:false,dunkel:a.endsWith("d")}),p=s.page;p.on("pageerror",e=>console.log("ERREUR",String(e).slice(0,160)));
for(const w of wege){await p.setViewportSize({width:b,height:b<700?844:900});await s.geh(w);await p.waitForTimeout(4500);if(a.endsWith("d"))await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
const H=await p.evaluate(()=>Math.max(...[...document.querySelectorAll(".content,.main")].map(e=>e.scrollHeight),0));await p.setViewportSize({width:b,height:Math.min(5000,Math.max(b<700?844:900,H+120))});await p.waitForTimeout(900);
await p.screenshot({path:`${out}/${rolle}-${a}${w.replace(/\W+/g,"-")}.jpg`,type:"jpeg",quality:76});
console.log("##",a,w,await p.evaluate(()=>JSON.stringify({ort:location.pathname,H:Math.round(document.querySelector(".content")?.scrollHeight||0),quer:document.documentElement.scrollWidth-innerWidth,klein:[...document.querySelectorAll(".content button,.content a[href]")].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height<30).length,ab:[...document.querySelectorAll(".content *")].filter(e=>e.checkVisibility()&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.scrollWidth>e.clientWidth+2&&/(hidden|clip)/.test(getComputedStyle(e).overflowX)).map(e=>e.innerText.slice(0,40)).slice(0,6)})))}await s.zu()}
await bank.zu();process.exit(0);
