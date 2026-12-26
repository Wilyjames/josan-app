import { bankStarten } from "/tmp/claude-0/s/379402078876/scratchpad/app/scripts/planspiel-abnahme-1222/bank.mjs";
const K="/tmp/claude-0/s/379402078876/scratchpad/k7",warte=(ms)=>new Promise(r=>setTimeout(r,ms));
const bank=await bankStarten({karte:K+"/cles-prod-1226.tsv",dist:K+"/bank/dist",an:["smart:vorschau_1226"]});
for (const drole of (process.argv[2]||"verwaltung,chefin").split(",")) try {
 const s=await bank.sitzung({drole,planspiel:false}),p=s.page;await s.geh("/lage");await p.waitForSelector('.lgn-denkt .lgn-reiter',{timeout:30000});await s.ruhig(15000);await warte(1500);
 const lage=()=>p.evaluate(()=>[...document.querySelectorAll('.lgn-denkt [data-anker="lage.horizonte"] [data-horizont]')].map(x=>x.innerText.replace(/\s+/g," ")).join(" | "));
 console.log(drole,"LAGE:",await lage(),"| oben:",await p.evaluate(()=>(document.querySelector('[data-anker="lage.beidir"]')||{}).innerText));
 await p.evaluate(()=>{history.pushState({josanOrt:"/assistent"},"","/assistent");dispatchEvent(new PopStateEvent("popstate",{state:{josanOrt:"/assistent"}}));});await s.ruhig(12000,700);
 for(const q of ["Was kommt diese Woche?","Was kommt diesen Monat?","Was kommt heute?"]){const e=p.locator("#assistent-eingabe").filter({visible:true}).first();await e.fill(q);await e.press("Enter");let r="",g=0;for(let i=0;i<60&&g<5;i++){await warte(250);const x=await p.evaluate(()=>{const w=[...document.querySelectorAll(".ja-wechsel")].pop();return w?w.innerText.replace(/\s+/g," ").trim():"";});if(x&&x===r&&!/wird gelesen|wird geladen|liest/i.test(x))g++;else g=0;r=x;}console.log("  ",r.slice(0,520));}
 await s.zu();
} catch(e){console.log(drole,String(e.message||e).slice(0,200));}
process.exit(0);
