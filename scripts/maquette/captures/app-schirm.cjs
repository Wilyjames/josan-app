// MA-DESIGN-2 · Capture 390×844 de l'app (vite local, ?dev=ma&mid=dorian-hellmann). Lancer depuis un dossier de travail : node app-schirm.cjs <light|dark> <Reiter> <nom> [js] [full] → shots/<nom>.png
require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const {chromium}=require("../../lib/playwright-garde.mjs");
// node shota.cjs <light|dark> <TabLabel> <outname> [js-after]
(async()=>{const b=await chromium.launch();const dark=process.argv[2]==='dark';const tab=process.argv[3];const out=process.argv[4];
const p=await b.newPage({viewport:{width:390,height:844},colorScheme:dark?'dark':'light'});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
await p.goto('http://localhost:5179/?dev=ma&mid=dorian-hellmann',{waitUntil:'networkidle'}).catch(e=>console.log(e.message));
await p.waitForTimeout(2500);
if(dark)await p.evaluate(()=>document.documentElement.setAttribute('data-theme','dark'));
// close toasts/notifications
await p.evaluate(()=>{document.querySelectorAll('[aria-label="Schließen"],[aria-label="schließen"]').forEach(b=>{if(!b.closest('.mq2'))b.click()})});
await p.getByRole('button',{name:new RegExp('^'+tab)}).last().click().catch(e=>console.log('tab?',e.message.slice(0,100)));
await p.waitForTimeout(1500);
if(process.argv[5]){await p.evaluate(process.argv[5]);await p.waitForTimeout(800);}
await p.screenshot({path:'shots/'+out+'.png'});
if(process.argv[6]==='full'){const h=await p.evaluate(()=>document.documentElement.scrollHeight);await p.setViewportSize({width:390,height:Math.min(h,6000)});await p.screenshot({path:'shots/'+out+'-full.png'});}
console.log(out,errs.slice(0,4));await b.close();})();
