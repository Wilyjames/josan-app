import path from "node:path"; const E=process.env; const { bankStarten } = await import(path.join(E.ARBRE,"scripts/planspiel-abnahme-1222/bank.mjs")); const b=await bankStarten({karte:E.KARTE,dist:E.DIST});
const s=await b.sitzung({drole:"chefin",breite:1440,planspiel:false,stoerung:(pf,m,g)=>/conf2/.test(g)&&!/app_config/.test(pf)}),p=s.page; s.geh("/lage").catch(()=>{}); const t0=Date.now();
for(const t of [3,8,15,25,45]){await p.waitForTimeout(Math.max(0,t*1000-(Date.now()-t0)));
 const o=await p.evaluate(()=>({skel:[...document.querySelectorAll('.content [class*=skel],.content [aria-busy=true],.content [data-skelett]')].filter(e=>e.getBoundingClientRect().height>1).length,ng:(document.querySelector('.content')?.innerText.match(/nicht gelesen/g)||[]).length,t:(document.querySelector('[data-anker="lage.schirm"]')?.innerText||document.body.innerText).replace(/\s+/g," ").slice(0,260)}));console.log(t+" s",JSON.stringify(o)); await p.screenshot({path:`${S_()}/grau-${t}.png`});}
function S_(){return E.OUT;}
console.log("503:",s.http4.length,[...new Set(s.http4.map(x=>x.slice(0,70)))].slice(0,8).join(" ; ")); await b.zu(); process.exit(0);
