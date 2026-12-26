import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad"; const b=await bankStarten({karte:S+"/karte-heute.tsv",dist:process.env.DIST,bauen:false,an:[]});
const ctx0=1;const s=await b.sitzung({drole:"chefin",breite:1440,planspiel:process.env.PS!=="0"}),p=s.page; const z={};
p.on("pageerror",e=>console.log("FEHLER",e.message.slice(0,200)));
s.page.context().on("response",async r=>{const m=/rpc\/(zwilling_frist_wirkung|zwilling_hebel_rejeu)/.exec(r.url());if(!m)return;let d={};try{d=r.request().postDataJSON()||{};}catch{} const k=`${m[1]} ${d.p_element} ${d.p_wert} -> ${r.status()}`;z[k]=(z[k]||0)+1;});
await s.ruhig(20000); await p.waitForTimeout(15000);

for (const f of p.frames()) { const r=await f.evaluate(()=>[location.href.slice(0,120),[...document.querySelectorAll("button,a,[role=tab]")].filter(e=>/einstell/i.test(e.textContent+e.title+(e.getAttribute("aria-label")||""))).map(e=>(e.id||e.className)+"::"+e.textContent.slice(0,40)).slice(0,8)]).catch(e=>String(e)); console.log("RAHMEN",JSON.stringify(r)); }
for (const f of p.frames()) if(/direkt.html/.test(f.url())) { await f.evaluate(()=>parent.postMessage({von:"josan-planspiel",art:"lesen",wirkung:true},"*")); } await p.waitForTimeout(60000);
console.log(p.url(),(await p.evaluate(()=>document.body.innerText)).slice(0,300).replace(/\n+/g," | ")); console.log(JSON.stringify(z,null,1));
await p.screenshot({path:S+"/fr.png"}); await b.zu(); process.exit(0);
