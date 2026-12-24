const ist=await G("state:ist"),T="16.11-22.11.26_";const set=(k,v,b)=>{ist[T+k]={...ist[T+k],von:v,bis:b,st:"ok"};};
set("0_2_1","07:00","15:00");set("0_2_2","07:00","15:00");set("1_2_1","07:00","09:00");set("2_2_1","22:00","01:00");delete ist[T+"1_2_2"];await W("state:ist",ist);
Z.nur=(t)=>t.split("\n").filter(z=>/^(Alba|Bruno|Cleo|Dario|Elif)/.test(z)).join("\n");
await Z.G.zu();let t=await Z.monat();Z.vor=t;log("[vor Krank] "+(Z.kopf||"").replace(/\n/g," ")+"\n"+Z.nur(t));
Z.G=await Z.auf("lohn");const s=Z.G,p=s.page;await s.geh("/lohnmonat");await p.waitForTimeout(5000);log(await Z.k(s,"main button",/Zeiterfassung$/));await p.waitForTimeout(4000);
Z.box=async(txt)=>{const d=p.locator("[role=dialog]:visible").last();const f=d.locator("textarea,input").first();if(await f.count())await f.fill(txt);await p.waitForTimeout(300);const b=d.locator("button:visible").last();const w=await b.innerText();await b.click();await p.waitForTimeout(3500);return w;};
for(const [n,v] of [["Alba Testmann","2026-11-18"],["Bruno Probst-Probe","2026-11-18"],["Cleo Musterfeld","2026-11-18"],["Dario Beispiel","2026-11-18"],["Elif Übungsberg","2026-11-19"]]){log(n,await Z.k(s,'[data-anker="ze-abwesenheit"]'),await Z.box(`${n}; Krank; ${v}; ${v}`),(await Z.dlg(s)).slice(0,300),(await p.locator('[data-anker="ze-meldung"]').allInnerTexts()).join().slice(0,200));if(await Z.dlg(s))await p.keyboard.press("Escape");}
log((await G("state:antraege")).filter(x=>/^2026-11-1[89]/.test(x.von)).map(x=>[x.name,x.typ,x.von,x.bis,x.status].join(" ")).join("\n"));
t=await Z.monat();Z.mit=t;log("[Krank, ohne Antwort] "+(Z.kopf||"").replace(/\n/g," ")+"\n"+Z.nur(t));
