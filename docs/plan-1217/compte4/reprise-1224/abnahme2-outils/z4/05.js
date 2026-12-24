// wie krank/05, aber OHNE « Alle » : die Fragen müssen in « Nur offene » stehen
const s=Z.E,p=s.page;log("Fragen in « Nur offene »:",await p.locator('[data-testid="krank-tag-frage"]').count(),"Zeilen",await p.locator('[data-anker="df.zeile"]').count());await p.screenshot({path:R+"/df2.png",fullPage:true});
for(const [n,t,k] of [["Alba Testmann","18.11","gearbeitet"],["Bruno Probst-Probe","18.11","nicht"],["Cleo Musterfeld","18.11","gegangen"],["Dario Beispiel","18.11","gegangen"],["Elif Übungsberg","18.11","gegangen"],["Elif Übungsberg","19.11","nicht"]]){
 const z=p.locator('[data-anker="df.zeile"]').filter({hasText:n}).filter({hasText:t}).first();if(!await z.count()){log(n,t,"KEINE ZEILE");continue;}log("\n## "+n+" "+t+"\nvorher: "+(await z.innerText()).replace(/\n+/g," / ").slice(0,430));await z.locator(`[data-anker="df.krank-${k}"]`).click();await p.waitForTimeout(1500);if(await Z.dlg(s))await p.locator("[role=dialog]:visible button:visible").last().click();await p.waitForTimeout(3500);
 log("nachher: "+(await z.count()?(await z.innerText()).replace(/\n+/g," / ").slice(0,420):"(nicht mehr in « Nur offene »)"));}
log("noch offen:",(await p.locator('[data-anker="df.zeile"]').allInnerTexts()).map(x=>x.replace(/\s+/g," ").slice(0,60)));
const t=await Z.monat();log("\n[alle Antworten] "+(Z.kopf||"").replace(/\n/g," ")+"\n"+Z.nur(t)+"\n[vor Krank]\n"+Z.nur(Z.vor));Z.nach=t;
