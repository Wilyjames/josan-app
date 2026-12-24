// Statistik November gegen Lohn-Monat, vor und nach einer Abrechnung auf 6 h
Z.rent=async(w)=>{const s=await Z.auf("chefin"),p=s.page;await s.geh("/rentab");await p.waitForTimeout(7000);if(w==="vor")log("Wahl",(await p.locator("main button:visible").allInnerTexts()).slice(0,30).map(x=>x.replace(/\s+/g," ").slice(0,30)),await p.locator("main input[type=date],main input[type=month]").count());
await p.locator("main button:visible").filter({hasText:/^Monat$/}).first().click({timeout:3000}).catch(()=>log("kein Monat"));await p.waitForTimeout(2500);for(let i=0;i<3&&!/November 2026/.test(await Z.t(s));i++){await p.locator("main button:visible").filter({hasText:/^‹$/}).first().click({timeout:3000}).catch(()=>{});await p.waitForTimeout(3000);}
await p.waitForTimeout(3000);const t=await Z.t(s);log("## "+w,t.split("\n").filter(x=>/November 2026|^(BAUSTELLE|SUMME|Summe)|Mindestlohn-Aufst|\t.*€.*\t/.test(x)).slice(0,25).map(x=>x.slice(0,230)).join("\n"));await p.screenshot({path:R+"/rent-"+w+".png",fullPage:true});await s.zu();};

await Z.rent("nach");const t=await Z.monat();log(t.split("\n").filter(x=>/^(Linus|Summe)/.test(x)).join("\n"));
