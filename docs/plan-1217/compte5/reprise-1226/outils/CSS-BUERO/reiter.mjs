// node reiter.mjs R dist karte out breite seite…  : par page, par onglet (deux étages) : image entière + inventaire du visible
import fs from "node:fs";
const [,,R,dist,karte,out,b,...seiten]=process.argv;process.chdir(R);process.env.TZ="Europe/Berlin";
const Z=process.env.ZUG;
const {bankStarten}=await import(Z+"/scripts/planspiel-abnahme-1222/bank.mjs"),{weltFaelle}=await import(Z+"/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank=await bankStarten({karte,dist,bauen:false,welt:weltFaelle({})});
const s=await bank.sitzung({drole:"chefin",breite:+b,planspiel:false,dunkel:false}),p=s.page;await p.setViewportSize({width:+b,height:+b>800?1100:844});
p.on("pageerror",e=>console.log("ERREUR",String(e).slice(0,300)));p.on("crash",()=>console.log("CRASH"));p.on("requestfailed",r=>/assets/.test(r.url())&&console.log("REQ",r.url().slice(-60),r.failure().errorText));
fs.mkdirSync(out,{recursive:true});const alles={};
const inv=()=>p.evaluate(()=>{const r=document.querySelector(".content")||document.body;const sicht=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&!e.closest(".side,.fristglocke,.toast");const t=e=>(e.innerText||e.ariaLabel||"").replace(/\s+/g," ").trim().slice(0,70);
 const reiter=[...document.querySelectorAll("[role=tab],.pg-tab,.subtab,.tab,.seg button,.seg-btn,.mod-tab,nav button")].filter(e=>sicht(e)&&!e.closest(".side")).map(t).filter(Boolean);
 const sum=[...r.querySelectorAll("details:not([open])>summary,[aria-expanded=false]")].filter(sicht).map(t);
 const kn=[...r.querySelectorAll("button,a")].filter(sicht).map(t).filter(Boolean);const kopf=[...r.querySelectorAll("h1,h2,h3,h4,.sec-t,.sec-h,th,.card-t")].filter(sicht).map(t).filter(Boolean);
 const box=[...r.querySelectorAll("*")].filter(e=>{const c=getComputedStyle(e);return /(auto|scroll|hidden)/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+30&&e.clientHeight>80&&sicht(e)}).map(e=>[e.className||e.tagName,e.clientHeight+"/"+e.scrollHeight,(e.closest(".sec")?.querySelector(".sec-t")?.innerText||e.previousElementSibling?.innerText||"").slice(0,40)].join(" | "));return {box,reiter:[...new Set(reiter)],zu:[...new Set(sum)],knopf:[...new Set(kn)],kopf:[...new Set(kopf)],hoehe:Math.max(...[...document.querySelectorAll("*")].map(e=>e.scrollHeight)),text:r.innerText.length}});
const foto=async n=>{const h=await p.evaluate(()=>Math.max(...[document.documentElement,document.body,...document.querySelectorAll(".content,.main,.mainbar~*")].map(e=>e.scrollHeight)));await p.setViewportSize({width:+b,height:Math.min(6000,Math.max(844,h+120))});await p.waitForTimeout(900);await p.screenshot({path:`${out}/${n}.jpg`,type:"jpeg",quality:70});await p.setViewportSize({width:+b,height:+b>800?1100:844});await p.waitForTimeout(300)};
const name=x=>x.replace(/[^\wäöüÄÖÜß]+/g,"_").slice(0,40);
let alt="";for(const x of seiten){try{const[seite,...kl]=x.split("@");if(seite!==alt){await s.geh("/"+seite);await p.waitForTimeout(4500);alt=seite}for(const k of kl){const z=p.locator(".content button, .content [role=tab], .mainbar button, .content a").filter({hasText:new RegExp(k)}).filter({visible:true}).first();await z.click({timeout:6000});await p.waitForTimeout(1800)}alles[x]=await inv();await foto(name(x));console.log(x,"|",alles[x].hoehe,"|",alles[x].reiter.join(" · "));}catch(e){console.log("PAS",x,String(e).slice(0,150))}}
fs.writeFileSync(out+"/inv.json",JSON.stringify(alles,null,1));await s.zu();await bank.zu();process.exit(0);
