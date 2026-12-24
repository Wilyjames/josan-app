const o=[];const s=await neu("kv","master",1440,uhrAuf("09:00"));const p=s.page;p.setDefaultTimeout(6000);await p.waitForSelector("[data-anker=menue-suche]");await s.ruhig(6000,500);
let art="ok";const ruf=[];
await p.route(/rpc\/verlauf_seite|rpc\/verlauf_/,async r=>{const u=r.request().url().split("/rpc/")[1],b=r.request().postData()||"";ruf.push([Date.now(),u,(JSON.parse(b||"{}").p_domaene||""),(JSON.parse(b||"{}").p_von||"").slice(0,16),JSON.parse(b||"{}").p_limit]);if(art==="aus"&&/verlauf_seite/.test(u))return r.fulfill({status:503,headers:{"content-type":"application/json","access-control-allow-origin":"*"},body:'{"message":"x"}'});return r.fallback().catch(()=>{})});
const geh=v=>p.evaluate(x=>{history.pushState({},"","/"+x);window.dispatchEvent(new PopStateEvent("popstate",{state:{}}))},v);
const klick=async t=>{const l=p.locator(t).first();try{await l.scrollIntoViewIfNeeded();await l.click();return "ok"}catch(e){return "KEIN "+t+" "+String(e).slice(0,60)}};
const da=async sel=>{const l=p.locator(sel).last();return (await l.count())?(await l.innerText()).replace(/\s+/g," ").slice(0,420):"—"};

const txt=async sel=>{const l=p.locator(sel);const n=await l.count();return n?(await l.nth(n-1).innerText()).replace(/\s+/g," ").slice(0,330):"—"};
const foto=n=>p.screenshot({path:"/tmp/claude-0/s/785260397429/scratchpad/g/kv-"+n+".png"});
for(const a of ["aus","ok"]){art=a;ruf.length=0;await geh("lage");await p.waitForTimeout(700);
await geh("ln");await p.waitForTimeout(2500);await klick("[data-anker='zentrale.leistungsnachweise.archiv']");await p.waitForTimeout(800);o.push(a+" LN "+await klick("button[data-gruppe=archiv]:has-text('Verlauf')"));await p.waitForTimeout(1500);const L=".sec:has-text('wer hat was getan')";o.push("  "+await txt(L));
if(a==="aus"){await foto("ln");art="ok";o.push("  Erneut "+await klick(L+" button:has-text('Erneut laden')"));await p.waitForTimeout(2000);o.push("  → "+(await txt(L)).slice(0,160));art="aus"}
await geh("fzprotokoll");await p.waitForTimeout(2500);o.push(a+" FZ "+await klick("[data-anker='fp.akte-verlauf']"));if(!await p.locator("[data-anker='fp.akte-reiter-journal']").count())o.push("  Fahrtenbuch "+await klick("[data-anker='fp.fahrtenbuch'] .linkbtn"));await p.waitForTimeout(900);o.push("  Reiter "+await klick("[data-anker='fp.akte-reiter-journal']"));await p.waitForTimeout(1500);const F="[role=dialog]:has([data-anker='fp.akte-reiter'])";o.push("  "+await txt(F));
if(a==="aus"){await foto("fz");art="ok";o.push("  Erneut "+await klick(F+" button:has-text('Erneut laden')"));await p.waitForTimeout(2000);o.push("  → "+(await txt(F)).slice(0,260));art="aus"}else{ruf.length=0;await p.waitForTimeout(33000);o.push("  TAKT "+ruf.map(r=>r.slice(1).join(" ")).join(" ; "))}
await p.keyboard.press("Escape");
await geh("lohnmonat");await p.waitForTimeout(2500);await klick("[data-anker='lm-volet-zeit']");await p.waitForTimeout(2500);o.push(a+" ZE "+await klick("[data-anker='ze-historie']"));await p.waitForTimeout(1500);const Z="[data-anker='ze-historie-tafel']";o.push("  "+(await txt(Z)).slice(-300));
if(a==="aus"){await foto("ze");art="ok";o.push("  Erneut "+await klick(Z+" button:has-text('Erneut laden')"));await p.waitForTimeout(2000);o.push("  → "+(await txt(Z)).slice(-120));}
o.push("  RUFE "+ruf.map(r=>r.slice(1).join(" ")).join(" ; ").slice(0,600))}
return o.join("\n");
