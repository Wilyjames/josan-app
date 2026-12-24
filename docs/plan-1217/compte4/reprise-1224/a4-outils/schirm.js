await reset(); const T0=Date.now(), z=()=>((Date.now()-T0)/1000|0)+"s";
const [a,b]=await Promise.all([auf("a","kraftstoff",390),auf("b","administrator",1440).catch(e=>(log("b:",e.message.slice(0,200)),null))]);
log(z(),"offen; Zeilen a", await a.page.locator('[data-anker="kraftstoff.lexoffice-tab-zeile"]').count());
// 1 · deux personnes, la même ligne ouverte
if(b){ const na=await a.blatt(0), nb=await b.blatt(0); log("Nummern",na,nb); await a.sende(); await warte(2500); log("a:",JSON.stringify(await a.stand())); await b.sende(); await warte(2500); log("b:",JSON.stringify(await b.stand())); await bild(b.page,TAG+"-zwei-b"); await zeig("zwei Personen"); await b.zu(); }
// 2 · la réponse de la Freigabe se perd
a.verloren=(pf)=>/kraftstoff_lexoffice_vorschau_senden/.test(pf); const n2=await a.blatt(0); await a.sende(); await warte(4000); log(z(),"Antwort verloren",n2,JSON.stringify(await a.stand())); await bild(a.page,TAG+"-verloren"); await zeig("verloren");
a.verloren=null; if((await a.stand()).blatt){ await a.sende(); await warte(3000); log("noch einmal",JSON.stringify(await a.stand())); await bild(a.page,TAG+"-verloren2"); }
await sim.lauf(); await zeig("nach dem Lauf"); await a.zu(); delete S.a; delete S.b;
