// node lageteil.mjs R dist karte out "1440h 390h 1440d" rolle… : les morceaux de la Lage qui changent (Ketten, Was kommt, So denkt Wily mit fermé puis ouvert) + sujets non lus
import fs from "node:fs";const [,,R,dist,karte,out,arten,...rollen]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
await Promise.all(arten.split(" ").map(async(a)=>{const b=parseInt(a),d=a.endsWith("d");for(const r of rollen){const s=await bank.sitzung({drole:r,breite:b,planspiel:false,dunkel:d});const p=s.page;p.on("pageerror",e=>console.log("ERREUR",r,String(e).slice(0,200)));
await p.setViewportSize({width:b,height:b<700?844:900});await s.geh("/lage");await p.waitForTimeout(8000);if(d)await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
await p.setViewportSize({width:b,height:b<700?14000:12000});for(let h=-1,i=0,z=0;i<30&&z<4;i++){const n=await p.evaluate(()=>Math.round(document.querySelector('[data-anker="lage.denkt"]')?.getBoundingClientRect().top||0));z=n===h?z+1:0;h=n;await p.waitForTimeout(1000)}
await p.addStyleTag({content:".fristglocke,.toast,.mitteilung-blase,.bottomnav,[class*=staging],[class*=wily-fab],[data-anker='assistent.knopf']{visibility:hidden!important}"});
const foto=async(an,n)=>{const e=p.locator(`[data-anker="${an}"]:visible`).first();if(await e.count()&&await e.isVisible())await e.screenshot({path:`${out}/${r}-${a}-${n}.jpg`,type:"jpeg",quality:82,timeout:15000}).catch(x=>console.log("PAS",r,a,n,String(x).slice(0,90)));else console.log("PAS",r,a,n)};
await foto("lage.ketten","ketten");await foto("lage.horizonte","kommt");await foto("lage.denkt","denkt");
await p.evaluate(()=>document.querySelectorAll('[data-anker="lage.denkt"] details[data-dimension],[data-anker="lage.dimensionen"] details').forEach(x=>x.open=true));await p.waitForTimeout(700);await foto("lage.denkt","offen");
const u=await p.evaluate(()=>[...document.querySelectorAll("[data-ungelesen]")].map(e=>e.dataset.ungelesen+" = "+e.textContent));console.log("##",r,a,JSON.stringify(u));await s.zu()}}));
await bank.zu();process.exit(0);
