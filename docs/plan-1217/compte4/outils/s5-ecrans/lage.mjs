// ARBRE, DIST, KARTE, OUT, DROLES, BREITEN, GROSS=1
import path from "node:path"; import fs from "node:fs";
const E=process.env,A=E.ARBRE,O=E.OUT; fs.mkdirSync(O,{recursive:true});
const { bankStarten } = await import(path.join(A,"scripts/planspiel-abnahme-1222/bank.mjs"));
const gross = E.GROSS==="1" ? (await import("/home/user/josan-app/scripts/zwilling-neu-1223/gross.mjs")).grossMachen : null;
const b = await bankStarten({ karte:E.KARTE, dist:E.DIST, ohne:(E.OHNE||"").split(",").filter(Boolean), ...(gross?{weltFertig:(db)=>gross(db,1)}:{}) });
const messen = () => { const sicht=(e)=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&e.getBoundingClientRect().height>1;
  const w=document.querySelector('[data-anker="lage.neu"],[data-anker="lage.tor"]')||document.body, aus=[];
  for(const e of w.querySelectorAll('[data-anker],h1,h2,h3,h4')){ if(!sicht(e))continue; const r=e.getBoundingClientRect(); aus.push([Math.round(r.top+scrollY),Math.round(r.height),e.dataset.anker||"",/^H/.test(e.tagName)?e.innerText.replace(/\s+/g," ").slice(0,60):""]); }
  aus.sort((a,c)=>a[0]-c[0]); return { h:document.documentElement.scrollHeight, breit:document.documentElement.scrollWidth, aus, text:w.innerText }; };
for (const drole of (E.DROLES||"chefin").split(",")) for (const breite of (E.BREITEN||"1440,360").split(",").map(Number)) { let s;
  try { s=await b.sitzung({drole,breite,hoehe:breite>1000?900:780,planspiel:false}); const p=s.page; await s.geh("/lage"); await p.waitForTimeout(3000); await s.ruhig(45000,3000); await p.waitForTimeout(4000);
    const d=await p.evaluate(messen), n=`${drole}-${breite}`; fs.writeFileSync(`${O}/${n}.json`,JSON.stringify(d)); await p.screenshot({path:`${O}/${n}.png`,fullPage:true}); console.log(n,d.h,"breit",d.breit,"Fehler",s.konsole.filter(x=>/pageerror/.test(x)).length);
  } catch(e){ console.log("FEHLER",drole,breite,String(e).slice(0,200)); } if(s) await s.page.context().close(); }
await b.zu(); process.exit(0);
