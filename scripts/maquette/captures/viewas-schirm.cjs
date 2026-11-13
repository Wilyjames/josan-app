// MA-DESIGN-2 · Vue Dispo viewAs : ?dev=dispo → Administrator → Mitarbeiter-Ansicht → Dorian, puis 390×844 ; compte les requêtes auth/v1 après le choix de l'onglet.
require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const {chromium}=require("../../lib/playwright-garde.mjs");
// node viewas.cjs <TabLabel> <out> [js]
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const req=[];p.on('request',r=>{const u=r.url();if(/auth\/v1\//.test(u))req.push(u.slice(0,120))});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:5179/?dev=dispo',{waitUntil:'networkidle'});await p.waitForTimeout(2500);
await p.getByText('Administrator',{exact:true}).first().click().catch(()=>{});await p.waitForTimeout(3000);
let hat=await p.evaluate(()=>!!document.querySelector('[data-anker="chefin-ma-ansicht"]'));
if(!hat){await p.evaluate(()=>{const m=[...document.querySelectorAll('button')].find(x=>/men[üu]/i.test(x.getAttribute('aria-label')||''));if(m)m.click();});await p.waitForTimeout(600);}
await p.evaluate(()=>{const b=document.querySelector('[data-anker="chefin-ma-ansicht"]');if(b)b.click();});await p.waitForTimeout(400);
const ok=await p.evaluate(()=>{const g=document.querySelector('.mvs-grp');if(!g)return 'kein Umschalter';const b=[...g.querySelectorAll('.side-grp-items button')].find(x=>/Dorian/.test(x.textContent));if(!b)return 'kein Dorian';b.click();return 'ok';});
console.log('umschalter',ok);await p.waitForTimeout(2500);
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(800);
const before=req.length;
await p.getByRole('button',{name:new RegExp('^'+process.argv[2])}).last().click({timeout:5000}).catch(e=>console.log('tab?',e.message.slice(0,80)));
await p.waitForTimeout(2000);
if(process.argv[4]){await p.evaluate(process.argv[4]);await p.waitForTimeout(800);}
await p.screenshot({path:'shots/'+process.argv[3]+'.png'});
console.log('auth-Anfragen nach Reiterwahl:',req.length-before,'· gesamt',req.length,errs.slice(0,3));await b.close();})();
