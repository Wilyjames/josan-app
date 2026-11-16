import { chromium } from "../lib/playwright-garde.mjs";
const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1440,height:900} });
await ctx.route(u => !/^https?:\/\/127\.0\.0\.1/.test(u.toString()) && !/^(data|blob):/.test(u.toString()), r => r.abort());
const p = await ctx.newPage();
await p.goto("http://127.0.0.1:5311/?dev=dispo",{waitUntil:"load"}); await p.waitForTimeout(4000);
await p.getByText("Administrator",{exact:true}).click(); await p.waitForTimeout(4000);
console.error("start"); const namen = await p.evaluate(()=>{ const s=document.querySelector(".side")||document.body; return [...s.querySelectorAll("button")].filter(e=>!e.className&&!/^[A-Z]{2} /.test(e.innerText)).map(e=>e.innerText.replace(/\s*\d+\s*$/,"").trim()); });
console.error("namen",namen.length); const out=[];
for (const n of namen) {
  const ok = await Promise.race([p.evaluate((n)=>{ const bt=[...document.querySelector(".side").querySelectorAll("button")].find(e=>!e.className&&e.innerText.replace(/\s*\d+\s*$/,"").trim()===n); if(!bt) return false; bt.click(); return true; }, n), new Promise(r=>setTimeout(()=>r("to"),8000))]);
  if (ok!==true) { console.log(JSON.stringify({n,err:ok})); continue; }
  console.error("klick",n); await p.waitForTimeout(2500); console.error("eval");
  const r = await p.evaluate(()=>{
    const side=document.querySelector(".side"); const vis=e=>{const c=getComputedStyle(e);const r=e.getBoundingClientRect();return c.display!=="none"&&c.visibility!=="hidden"&&r.width>0&&r.height>0;};
    const not=e=>!(side&&side.contains(e));
    const all=[...document.querySelectorAll("main.main *")].slice(0,6000);
    const inputs=all.filter(e=>e.tagName==="INPUT"&&vis(e)&&/search|text/.test(e.type||"text")&&/such|filter|search|find|name|kennz/i.test((e.placeholder||"")+(e.getAttribute("aria-label")||"")));
    const selects=all.filter(e=>e.tagName==="SELECT"&&vis(e)).length;
    const trs=all.filter(e=>e.tagName==="TR"&&e.parentElement.tagName==="TBODY"&&vis(e)).length;
    // repeated sibling groups: largest group of same-class siblings
    let best=0,bestCls="";
    for (const e of all){ if(!vis(e)||e.children.length<3) continue; const m={}; for(const c of e.children){ if(!c.className||typeof c.className!=="string") continue; const k=c.tagName+"."+c.className.split(" ")[0]; m[k]=(m[k]||0)+1;} for(const [k,v] of Object.entries(m)) if(v>best){best=v;bestCls=k;} }
    const h=document.querySelector("main h1, .main h1, h1, h2"); 
    return {trs,grp:best,grpCls:bestCls,suche:inputs.map(i=>i.placeholder||i.getAttribute("aria-label")).slice(0,3),selects,h:h&&h.innerText.slice(0,40)};
  });
  out.push({n,...r}); console.log(JSON.stringify({n,...r}));
}
await b.close();
