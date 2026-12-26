const s=await neu("l","teamleiter",1440),p=s.page; await p.waitForTimeout(5000); await s.geh("/lage"); await p.waitForTimeout(6000);
for(const re of [/^Bei dir:/,/^Mehr zur Lage/,/^Alle Zahlen und Ansichten/]){ await p.locator("button,summary").filter({hasText:re}).filter({visible:true}).first().click().catch(()=>{}); await p.waitForTimeout(4000); }
await p.waitForTimeout(5000); log(JSON.stringify((await p.evaluate(()=>(document.querySelector("main")||document.body).innerText)).split("\n").map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean))); await s.zu(); delete S.l;
