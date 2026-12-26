// node crawl.mjs R dist karte out breite rolle view… : ouvre chaque onglet trouvé, inventaire du visible + image
import fs from "node:fs";
const [,,R,dist,karte,out,b,...views]=process.argv;const H0=+b<700?844:1100;process.chdir(R);process.env.TZ="Europe/Berlin";const Z=process.env.ZUG;
const {bankStarten}=await import(Z+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(Z+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
const s=await bank.sitzung({drole:process.env.ROLLE||"chefin",breite:+b,planspiel:false,dunkel:false}),p=s.page;await p.setViewportSize({width:+b,height:H0});
p.setDefaultTimeout(20000);p.on("pageerror",e=>console.log("ERREUR",String(e).slice(0,200)));fs.mkdirSync(out,{recursive:true});
await p.addInitScript(()=>{});
const FN=`(()=>{const T=e=>(e.innerText||e.ariaLabel||e.title||"").replace(/\\s+/g," ").trim().slice(0,70);const S=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&!e.closest(".side,.fristglocke,.toast");
const r=document.querySelector(".content")||document.body,U=a=>[...new Set(a.filter(Boolean))];
const TS="[role=tab],.pg-tab,.subtab,.tab,.seg button,.seg-btn,.mod-tab,.reiter button";const tabs=[...r.querySelectorAll(TS)].filter(e=>S(e)&&e.tagName!="SPAN");
const lab=e=>{const x=e.closest("label")?.innerText||(e.id&&document.querySelector('label[for="'+CSS.escape(e.id)+'"]')?.innerText)||e.ariaLabel||e.placeholder||e.previousElementSibling?.innerText||e.name||"";return x.replace(/\\s+/g," ").trim().slice(0,50)};
const F=[...r.querySelectorAll("input,select,textarea")].filter(e=>e.type!="hidden");const fn=e=>(e.tagName=="SELECT"?"wahl":e.type)+": "+lab(e);
const K=[...r.querySelectorAll("button,a,[role=button]")].filter(e=>!tabs.includes(e));const H=[...r.querySelectorAll("h1,h2,h3,h4,.sec-t,.card-t,summary")],TH=[...r.querySelectorAll("th")];
const versteckt=e=>!S(e)&&!e.closest("details:not([open]),[hidden]");
const box=[...r.querySelectorAll("*")].filter(e=>{const c=getComputedStyle(e);return /(auto|scroll|hidden|clip)/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+24&&e.clientHeight>60&&S(e)}).map(e=>e.clientHeight+"/"+e.scrollHeight+" "+e.tagName+"."+String(e.className).slice(0,50)+" «"+(e.closest(".sec")?.querySelector(".sec-t")?.innerText||e.innerText||"").replace(/\\s+/g," ").slice(0,40)+"»");
const quer=[...r.querySelectorAll("*")].filter(e=>/(auto|scroll|hidden|clip)/.test(getComputedStyle(e).overflowX)&&e.scrollWidth>e.clientWidth+12&&e.clientWidth>120&&S(e)).map(e=>e.clientWidth+"/"+e.scrollWidth+" "+e.tagName+"."+String(e.className).slice(0,50)+" «"+(e.innerText||"").replace(/\\s+/g," ").slice(0,40)+"»");
return {box,quer,zeilen:U(r.innerText.split("\\n").map(x=>x.trim().slice(0,110))),reiter:U(tabs.map(T)),felder:U(F.filter(S).map(fn)),knopf:U(K.filter(S).map(T)),kopf:U(H.filter(S).map(T)),spalten:U(TH.filter(S).map(T)),
 weg:U([...F,...K,...TH,...H,...r.querySelectorAll(TS)].filter(versteckt).map(e=>{let c=e;while(c.parentElement&&getComputedStyle(c.parentElement).display=="none")c=c.parentElement;while(c&&getComputedStyle(c).display!="none"&&c.parentElement&&c.parentElement!=r)c=c.parentElement;return e.tagName+" "+((e.textContent||e.ariaLabel||e.placeholder||"").trim().slice(0,40))+" ‹ "+(c&&(c.tagName+"."+String(c.className).slice(0,50)))})).slice(0,60),text:r.innerText.length,h:Math.max(...[...document.querySelectorAll(".content,.content *")].map(e=>e.scrollHeight),0)}})()`;
const inv=()=>p.evaluate(FN);const nm=x=>x.replace(/\d+/g,"").replace(/[^A-Za-zäöüÄÖÜß]+/g," ").trim();
const klick=async l=>{const h=await p.evaluateHandle(l=>{const n=x=>x.replace(/\d+/g,"").replace(/[^A-Za-zäöüÄÖÜß]+/g," ").trim();return [...document.querySelectorAll(".content [role=tab],.content .pg-tab,.content .subtab,.content .tab,.content .seg button,.content .seg-btn,.content .mod-tab,.content .reiter button")].find(e=>e.checkVisibility()&&n(e.innerText||e.ariaLabel||e.title||"")===l)},l);const e=h.asElement();if(!e)return false;await e.click({timeout:4000});await p.waitForTimeout(1300);return true};
const alles={};
let puls=Date.now();setInterval(()=>{if(Date.now()-puls>120000){console.log('HAENGT');fs.writeFileSync(out+'/inv.json',JSON.stringify(alles,null,1));process.exit(3)}},5000);
for(const v of views){const seen=new Set(),q=[[]];let n=0;try{while(q.length&&n<26){const w=q.shift();puls=Date.now();const key=[v,...w].join(" › ");
 if(!w.length){await s.geh("/"+v);await p.waitForTimeout(4200)}
 else{let ok=await klick(w.at(-1)).catch(()=>false);if(!ok){await s.geh("/"+v);await p.waitForTimeout(3500);ok=true;for(const k of w)ok=await klick(k).catch(()=>false)&&ok}if(!ok){console.log("PAS",key);continue}}
 n++;let i=await inv();await p.setViewportSize({width:+b,height:Math.min(9000,Math.max(H0,i.h+140))});await p.waitForTimeout(w.length?1200:2600);for(let z=0;z<8&&await p.evaluate(()=>/wird geladen|lädt/i.test((document.querySelector('.content')||document.body).innerText));z++)await p.waitForTimeout(700);i=alles[key]=await inv();await p.setViewportSize({width:+b,height:Math.min(9000,Math.max(H0,i.h+140))});await p.waitForTimeout(400);await p.screenshot({path:out+"/"+key.replace(/[^\wäöüß]+/g,"_").slice(0,90)+".jpg",type:"jpeg",quality:60});await p.setViewportSize({width:+b,height:H0});
 const neu=i.reiter.map(nm).filter(x=>x&&!seen.has(x));neu.forEach(x=>seen.add(x));if(w.length<3)q.push(...neu.map(x=>[...w,x]));
 }console.log(v,n)}catch(e){console.log("PAS",v,String(e).slice(0,160))}fs.writeFileSync(out+"/inv.json",JSON.stringify(alles,null,1))}
await s.zu();await bank.zu();process.exit(0);
