import { pathToFileURL } from "node:url"; import fs from "node:fs";
const S="/tmp/claude-0/s/206761601032/scratchpad", [,, dist, karte, marke, wer="chefin", breiten="1440,390", sichten="finanzen,monat,rentab,defizit,statzuord,statkosten", ohne=""] = process.argv;
const { bankStarten } = await import(pathToFileURL(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs"));
const b = await bankStarten({ karte:`${S}/${karte}`, dist:`${S}/${dist}`, bauen:false, ohne: ohne ? ohne.split(",") : [] }); fs.mkdirSync(`${S}/schau-${marke}`,{recursive:true});
for (const drole of wer.split(",")) for (const br of breiten.split(",").map(Number)) {
  const s = await b.sitzung({ drole, breite: br, hoehe: br<800?844:900, planspiel:false }), p=s.page, f=[]; p.on("pageerror",(e)=>f.push(String(e).slice(0,200)));
  for (const v of sichten.split(";")) { try {
    const [sicht,reiter]=v.split("@"); await s.geh("/"+sicht); await s.ruhig(40000,4000); if(reiter){ const ok=await p.evaluate((r)=>{const e=[...document.querySelectorAll(".content button,.content [role=tab]")].find((x)=>x.innerText.trim()===r); if(e) e.click(); return !!e;}, reiter); if(!ok) throw new Error("Reiter fehlt "+reiter); await s.ruhig(20000,2500); for(let i=0;i<25&&await p.evaluate(()=>/Wird geladen/.test(document.querySelector(".content").innerText));i++) await p.waitForTimeout(1000); await s.ruhig(20000,4000);} 
    const z = await p.evaluate(() => { const W=document.querySelector(".content")||document.querySelector("main")||document.body, aus=[], topZ=W.getBoundingClientRect().top;
      const w=document.createTreeWalker(W,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const t=n.nodeValue.replace(/\s+/g," ").trim(); if(!t) continue; const e=n.parentElement; if(!e||e.closest("script,style")) continue;
        const r=document.createRange(); r.selectNodeContents(n); const q=r.getBoundingClientRect(), st=getComputedStyle(e); const zu=e.closest("details:not([open])"); const weg=!q.width||!q.height||st.visibility==="hidden"||!e.checkVisibility();
        aus.push({t,y:Math.round(q.top-topZ),x:Math.round(q.left),s:weg?(zu&&!e.closest("summary")?"zu":"weg"):"da",tag:(e.closest("button,th,h1,h2,h3,h4,summary,label,.sec-t,td,a")||e).tagName.toLowerCase(),k:e.closest("[data-anker]")?.dataset.anker||"",kl:(e.closest("details,.sec,section")?.className||"").toString().slice(0,60),zuVon:zu&&zu.querySelector("summary")?zu.querySelector("summary").innerText.slice(0,60):""}); }
      return { aus, h:document.documentElement.scrollHeight, ih:W.scrollHeight, ort:location.pathname }; });
    fs.writeFileSync(`${S}/schau-${marke}/${drole}-${br}-${v}.json`, JSON.stringify(z)); 
    await p.evaluate(()=>{const s=[...document.querySelectorAll(".content,main,.shell")];for(const e of s){e.style.height="auto";e.style.maxHeight="none";e.style.overflow="visible";}});
    await p.screenshot({ path:`${S}/schau-${marke}/${drole}-${br}-${v}.png`, fullPage:true }); console.log(marke,drole,br,v,z.ort,"textes",z.aus.length,"h",z.h,z.ih,JSON.stringify([...new Set(f)].slice(0,3))); f.length=0;
  } catch(e){ console.log(marke,drole,br,v,"ÉCHEC",String(e).slice(0,250)); } } await s.zu(); }
await b.zu(); process.exit(0);
