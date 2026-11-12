// MA-DESIGN-2 · Captures 390×844 de la maquette (m/ma.html = git show origin/coord/uebergabe:maquettes/ma-mitarbeiter-app.html), barre de démo masquée → shots/maq-*.png
require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const {chromium}=require("../../lib/playwright-garde.mjs");
(async()=>{const b=await chromium.launch();
for(const dark of [false]){
const p=await b.newPage({viewport:{width:390,height:844},colorScheme:dark?'dark':'light'});await p.addInitScript(()=>{const s=document.createElement('style');s.textContent='#demo{display:none!important}.device{height:844px!important}';document.addEventListener('DOMContentLoaded',()=>document.head.appendChild(s))});
await p.goto('file://'+__dirname+'/m/ma.html');await p.waitForTimeout(300);
const st=[['plan',null],['plan','shift:s5'],['plan','shift:s1'],['stunden',null],['stunden','stdDay'],['tank',null],['tank','tkDet:KA-121']];
for(const [tab,sh] of st){
 await p.evaluate(([tab,sh])=>{W.tab=tab;W.sheet=null;render();
   if(sh){const [k,v]=sh.split(':');if(k==='shift'){W.shift=v;}if(k==='stdDay'){W.stdDay=stdRows()[0].id}if(k==='tkDet'){W.tkId=v}W.sheet=k;render();}},[tab,sh]);
 await p.waitForTimeout(400);
 const n=`maq-${tab}${sh?'-'+sh.replace(':','-'):''}${dark?'-dark':''}.png`;
 await p.screenshot({path:'shots/'+n,fullPage:false});
 // full scroll of main
 const h=await p.evaluate(()=>{const m=document.getElementById('main');return m.scrollHeight});
 if(!sh){await p.evaluate(()=>{document.querySelector('.device').style.height='auto';});}
}
await p.close();}
await b.close();})();
