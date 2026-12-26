import fs from "node:fs";const [,,R,dist,karte,json,out]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});const B=JSON.parse(fs.readFileSync(json));
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const b of [390,1440])for(const th of ["h","d"]){const s=await bank.sitzung({drole:"einsatzleiter",breite:b,planspiel:false,dunkel:th==="d"}),p=s.page;await p.setViewportSize({width:b,height:b<700?844:900});await s.geh("/lage");await p.waitForSelector('[data-anker="lage.liegt"]',{timeout:25000});await p.waitForTimeout(4000);if(th==="d")await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
await p.addStyleTag({content:".fristglocke,.toast,.mitteilung-blase{visibility:hidden!important}"});
for(const k of Object.keys(B)){const sel=await p.evaluate(([k,html])=>{document.querySelectorAll("[data-prob]").forEach(x=>x.remove());const d=document.createElement("div");d.dataset.prob=k;d.innerHTML=html;const l=document.querySelector('[data-anker="lage.liegt"]');
 if(k==="sofort")(document.querySelector(".shell")||document.body).append(d);else if(k==="eilt"){d.style.display="contents";l.before(d)}else{const c=document.querySelector(".shell .content");d.style.cssText="padding:12px;background:var(--bg,var(--flaeche-grund));max-width:"+(k==="wenn"?"30rem":"none");c.prepend(d)}
 document.querySelectorAll(".zee").forEach(e=>e.scrollIntoView({block:"center"}));
 const over=[...d.querySelectorAll("*")].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).map(e=>e.tagName+"."+e.className+":"+e.textContent.slice(0,40));return over},[k,B[k]]);
 console.log(b,th,k,"OVER",sel.join(" ; "));await p.waitForTimeout(300);const f=out+"/"+k+"-"+b+th+".png";
 if(k==="eilt")await p.screenshot({path:f});else await p.locator(k==="sofort"?".zes":"[data-prob]").screenshot({path:f});}
await s.zu()}await bank.zu();process.exit(0);
