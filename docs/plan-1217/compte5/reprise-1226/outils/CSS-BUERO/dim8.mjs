// dim8.mjs R dist karte out breite h|d rolle… : tout « lage.denkt » ouvert + « Ketten » ; texte, débordements, images
import fs from "node:fs";const [,,R,dist,karte,out,b,th,...rollen]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";fs.mkdirSync(out,{recursive:true});
const {bankStarten}=await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(R+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
for(const r of rollen){let s;try{s=await bank.sitzung({drole:r,breite:+b,planspiel:false,dunkel:th==="d"});const p=s.page;p.on("pageerror",e=>console.log("ERREUR",r,String(e).slice(0,200)));
await p.setViewportSize({width:+b,height:+b<700?844:900});await s.geh("/lage");await p.waitForSelector('[data-anker="lage.denkt"]',{state:"attached",timeout:25000});await p.waitForTimeout(6500);
if(th==="d")await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
await p.addStyleTag({content:".fristglocke,.toast,.mitteilung-blase{visibility:hidden!important}"});
const J=await p.evaluate(async()=>{
 const q=(x)=>document.querySelector('[data-anker="'+x+'"]'),d=q("lage.denkt"),warte=ms=>new Promise(r=>setTimeout(r,ms)),eine=t=>String(t||"").replace(/\s*\n\s*/g," | ");
 d.querySelectorAll("details").forEach(x=>{x.open=true});await warte(300);
 d.querySelectorAll("[data-sammel]").forEach((x,i)=>{if(i<1||x.closest("[data-dimension=vorschau]"))x.click()});await warte(400);
 for(let k=q("lage.ketten");k;k=k.parentElement)if(k.tagName==="DETAILS")k.open=true;
 const kk=q("lage.ketten.laeuft"),ks=kk&&kk.closest("section");
 const over=[...d.querySelectorAll("*")].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).map(e=>e.className+":"+e.textContent.slice(0,40));
 const s=q("lage.satz")||q("lage.beidir");return {satz:eine(s&&s.innerText),k:eine(ks&&ks.innerText),t:eine(d.innerText),over};});
console.log(["## "+r+" "+b+th+" "+J.satz,"KETTEN "+J.k,"DENKT "+J.t,"OVER "+J.over].join("\n"));
await p.locator('[data-anker="lage.denkt"]').screenshot({path:out+"/"+r+"-"+b+th+".png"});
const kk=p.locator('section[data-anker="lage.ketten"]');if(await kk.count()&&await kk.first().isVisible())await kk.first().screenshot({path:out+"/"+r+"-"+b+th+"-k.png"});
}catch(e){console.log("PAS",r,String(e).slice(0,160))}if(s)await s.zu()}
await bank.zu();process.exit(0);
