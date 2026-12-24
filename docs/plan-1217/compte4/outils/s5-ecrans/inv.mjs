import { bankStarten } from "/tmp/claude-0/s/376444473252/scratchpad/ganz/scripts/planspiel-abnahme-1222/bank.mjs"; import fs from "node:fs";
const E=process.env,O=E.OUT;fs.mkdirSync(O,{recursive:true});const b=await bankStarten({karte:E.KARTE,dist:E.DIST});
const sammeln=()=>{const aus=[];const sicht=(e)=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&e.getBoundingClientRect().width>1&&e.getBoundingClientRect().height>1;
 const menue=(e)=>e.closest('.side,.sidebar,nav.menue,[data-anker^="menue-"],.bottom,.tabbar,header.top,.topbar,[class*="menue"]');
 const T=(e)=>(e.innerText||e.textContent||"").replace(/\s+/g," ").trim().slice(0,90);
 for(const e of document.querySelectorAll('h1,h2,h3,h4,.sec-t,button,[role=tab],summary,th,a[href],[data-anker],.kf-lt-b .lbl,.kpi,caption,label')){if(menue(e))continue;const art=e.matches('h1,h2,h3,h4,.sec-t')?'T':e.matches('button,summary,a,[role=tab]')?'B':e.matches('th,caption')?'S':e.matches('[data-anker]')&&!e.matches('.lbl,label')?'A':'L';
  const r=e.getBoundingClientRect(),t=art==='A'?e.dataset.anker:T(e);if(!t)continue;let zu=false;let p=e.parentElement;while(p){if(p.tagName==='DETAILS'&&!p.open&&!e.closest('summary')){zu=true;break;}p=p.parentElement;}
  aus.push([art,t,sicht(e)?1:0,Math.round(r.top+scrollY),zu?1:0]);}
 return {hoehe:document.documentElement.scrollHeight,text:(document.querySelector('main')||document.body).innerText,aus};};
for(const [drole,views] of JSON.parse(E.PLAN))for(const breite of (E.BREITEN||"1440,390").split(",").map(Number)){
 const s=await b.sitzung({drole,breite,hoehe:breite>1000?900:844,planspiel:false}),p=s.page;
 for(const v of views){try{await s.geh("/"+v);await p.waitForTimeout(1500);await s.ruhig(45000,3000);await p.waitForTimeout(3500);
  const d=await p.evaluate(sammeln);const n=`${drole}-${v}-${breite}`;fs.writeFileSync(`${O}/${n}.json`,JSON.stringify(d));
  // ganze Seite
  await p.screenshot({path:`${O}/${n}.png`,fullPage:true});console.log(n,d.hoehe,d.aus.filter(x=>x[2]).length,d.text.length);}catch(e){console.log("FEHLER",drole,v,breite,String(e).slice(0,200));}}
 await p.context().close();}
await b.zu();process.exit(0);
