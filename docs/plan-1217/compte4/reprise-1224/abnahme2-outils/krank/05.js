// die Antworten, eine nach der anderen ; nach jeder der Lohn-Monat
const s=Z.E,p=s.page;
const alle=async()=>{const b=p.locator("main button:visible").filter({hasText:/^Alle\b/});log("Alle-Knöpfe",await b.allInnerTexts());if(await b.count())await b.first().click();await p.waitForTimeout(1500);};await alle();
log("Fragen nach « Alle »:",await p.locator('[data-testid="krank-tag-frage"]').count());await p.screenshot({path:R+"/df2.png",fullPage:true});
const zeile=(n,t)=>p.locator('[data-anker="df.zeile"]').filter({hasText:n}).filter({hasText:t});Z.zeile=zeile;
for(const [n,t,k] of [["Alba Testmann","18.11","gearbeitet"],["Bruno Probst-Probe","18.11","nicht"],["Cleo Musterfeld","18.11","gegangen"],["Dario Beispiel","18.11","gegangen"],["Elif Übungsberg","18.11","gegangen"]]){
 const z=zeile(n,t).first();if(!await z.count()){log(n,"KEINE ZEILE");continue;}log("\n## "+n+"\nvorher: "+(await z.innerText()).replace(/\n+/g," / ").slice(0,900));const b=z.locator(`[data-anker="df.krank-${k}"]`);if(!await b.count()){log("KEIN KNOPF",k);continue;}await b.scrollIntoViewIfNeeded();await b.click();await p.waitForTimeout(1500);const f=await Z.dlg(s);if(f){log("Frage:",f.replace(/\n+/g," / ").slice(0,300));await p.locator("[role=dialog]:visible button:visible").last().click();}await p.waitForTimeout(3500);
 log("nachher: "+(await z.innerText().catch(()=>"(weg)")).replace(/\n+/g," / ").slice(0,700));}
await p.screenshot({path:R+"/df3.png",fullPage:true});
const t=await Z.monat();log("\n[alle Antworten] "+(Z.kopf||"").replace(/\n/g," ")+"\n"+Z.nur(t)+"\n[vor Krank]\n"+Z.nur(Z.vor));Z.nach=t;
