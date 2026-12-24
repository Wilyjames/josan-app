// inv.mjs <dist> <karte> <out> <profil:seite,…>
const [,,dist,karte,out,z]=process.argv;process.env.BANK_WELT="lang";import fs from "node:fs";
const { bankStarten } = await import(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs");const { weltGross } = await import(process.cwd()+"/scripts/css-messung-1223/welt-gross.mjs");
fs.mkdirSync(out,{recursive:true});const bank=await bankStarten({karte,dist,bauen:false,welt:weltGross({n:+(process.env.N||12)})});const g={};for(const x of z.split(",")){const [p,s]=x.split(":");(g[p]||=[]).push(s)}
const F=()=>{const R=document.querySelector(".content")||document.body;const norm=(t)=>t.replace(/\s+/g," ").trim().replace(/\d+/g,"#").slice(0,90);
const da=(e)=>{if(!e.checkVisibility||!e.checkVisibility({visibilityProperty:true,opacityProperty:false}))return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
const T={titel:{},knopf:{},feld:{},tab:{},zeile:{},rest:{}};const add=(k,t,y)=>{t=norm(t);if(!t)return;const o=T[k][t]||(T[k][t]={n:0,y});o.n++};
const zu={};for(const e of R.querySelectorAll("details:not([open])>summary,[aria-expanded=false]"))if(da(e))zu[norm(e.innerText)]=(zu[norm(e.innerText)]||0)+1;
for(const e of R.querySelectorAll("*")){if(e.closest("svg,style,script")||!da(e))continue;const y=Math.round(e.getBoundingClientRect().top+scrollY);
if(e.matches("button,a,[role=button],[role=tab],summary")){add("knopf",e.innerText||e.title||e.ariaLabel||"",y);continue}
if(e.matches("input,select,textarea,[role=combobox]")){add("feld",e.placeholder||e.ariaLabel||e.type||"",y);continue}
if(e.matches("h1,h2,h3,h4,h5,.sec-t,legend")){add("titel",e.innerText,y);continue}
if(e.matches("th")){add("tab",e.innerText,y);continue}
if(e.matches("tr,li,.uk-karte,.kf-item,.antrag-row"))add("zeile",String(e.className).split(" ")[0]+"/"+e.tagName+"@"+(e.closest("[data-anker],[data-testid]")?.dataset.anker||""),y);
const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ").trim();if(own&&!e.closest("button,a,summary,h1,h2,h3,h4,h5,th"))add("rest",own,y)}
const box=[];for(const e of R.querySelectorAll("*")){const c=getComputedStyle(e);if(/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+4&&e.clientHeight>60&&da(e))box.push([e.tagName+"."+String(e.className).slice(0,60)+"@"+(e.closest("[data-anker]")?.dataset.anker||""),e.clientHeight,e.scrollHeight])}
return{H:document.documentElement.scrollHeight,url:location.pathname,T,zu,box}};
const gesehen={};
for(const p in g){const s=await bank.sitzung({drole:p,breite:+(process.env.BR||390),hoehe:780,planspiel:false,ruhig:250});const su=new Set();for(const x of g[p]){try{await s.geh("/"+x);await s.page.waitForTimeout(+(process.env.WT||1800));const nimm=async(n)=>{const r=await s.page.evaluate(F);fs.writeFileSync(`${out}/${p}~${n.replace(/[^\p{L}\p{N}]+/gu,"_")}.json`,JSON.stringify(r));await s.page.screenshot({path:`${out}/${p}~${n.replace(/[^\p{L}\p{N}]+/gu,"_")}.png`,fullPage:true,timeout:60000}).catch(()=>{});console.log(p,n,r.H,r.url);return r};
const u=await s.page.evaluate(()=>location.pathname);if(su.has(u)){console.log(p,x,"=",u);continue}su.add(u);await nimm(x);
const q=".content :is([role=tablist],.seg2,.uk-tabs,.tabs) :is(button,[role=tab])";const n=Math.min(await s.page.locator(q).count(),14);const namen=[];for(let i=0;i<n;i++)namen.push(((await s.page.locator(q).nth(i).innerText().catch(()=>""))||"").replace(/[\d()+]+/g,"").trim().slice(0,24));
for(let i=1;i<n;i++){const b=s.page.locator(q).filter({hasText:namen[i]}).first();if(!namen[i]||!(await b.count()))continue;if(!(await b.click({timeout:2000}).then(()=>1,()=>0)))continue;await s.page.waitForTimeout(700);if(await s.page.evaluate(()=>location.pathname)!==u)await s.geh("/"+x);else await nimm(x+"~"+namen[i])}
}catch(e){console.log(p,x,"FEHLER",String(e.message).slice(0,100))}}await s.zu()}await bank.zu();process.exit(0)
