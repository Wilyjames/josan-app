// eine Quelle bleibt gefallen (503) : was steht auf dem Schirm ? Q= view|Schlüsselmuster|Anker ; …
import fs from "node:fs";const S="/tmp/claude-0/s/742886069821/scratchpad",Z="/home/user/josan-app/scripts/planspiel-abnahme-1222/";const{bankStarten}=await import(Z+"bank.mjs");const{weltFaelle}=await import(Z+"welt-faelle.mjs");
const b=await bankStarten({karte:S+"/k-heute.tsv",dist:S+"/bank/ec-n9",bauen:false,welt:weltFaelle({})});
for(const q of process.env.Q.split(";")){const[v,muster,sel]=q.split("|");const R=new RegExp(muster);let n=0;
 for(const tot of [true]){const s=await b.sitzung({drole:process.env.WER||"master",breite:1440,planspiel:false,stoerung:(pf,m,u)=>{const x=m!=="OPTIONS"&&R.test(u);if(x)n++;return x;}});
  await s.geh("/"+v);await s.page.waitForTimeout(7000);await s.page.mouse.move(800,500);for(let i=0;i<7;i++){await s.page.mouse.wheel(0,900);await s.page.waitForTimeout(150);}await s.ruhig(9000,600);await s.page.waitForTimeout(3000);
  const t=await s.page.evaluate((q)=>[...document.querySelectorAll(q)].slice(0,4).map(e=>e.innerText.replace(/\s+/g," ").slice(0,260)),sel);console.log("\n## "+v+" "+muster+" TOT("+n+") "+new URL(s.page.url()).pathname,JSON.stringify(t));const k=await s.page.evaluate(()=>(document.body.innerText.match(/[^\n]*(konnte[^\n]*nicht (gelesen|geladen)|Nochmal lesen|Erneut laden)[^\n]*/g)||[]).slice(0,3));console.log("   Hinweis",JSON.stringify(k).slice(0,400));await s.zu();}}
await b.zu();process.exit(0);
