await reset(); const [a,b,c,d]=await Promise.all([auf("a","kraftstoff",390),auf("b","chefin",1440),auf("c","kraftstoff",390),auf("d","chefin",1440)]);
const n=await Promise.all([a.blatt(0),b.blatt(0),c.blatt(1),d.blatt(2)]); log(n.join(" "));
const kurz=(s)=>s.stand().then(x=>JSON.stringify({...x,alarm:x.alarm.replace(/^.*Belege & Konten/s,"")}));
let ab=0; await d.page.context().route(/kraftstoff_lexoffice_vorschau_senden/,(r)=>{ab++; return ab>1?r.fallback():undefined;}); const t=Date.now(); await d.sende();
await a.sende(); await warte(1500); await b.sende(); await warte(1200); log("2. Person",await kurz(b)); await bild(b.page,TAG+"-zwei-b");
c.verloren=(pf)=>/kraftstoff_lexoffice_vorschau_senden/.test(pf); await c.sende(); await warte(1500); log("verloren",await kurz(c)); await bild(c.page,TAG+"-verloren"); c.verloren=null;
await warte(Math.max(0,20000-(Date.now()-t))); log("stumm 20s",await kurz(d)); await warte(Math.max(0,32500-(Date.now()-t))); log("stumm 32s",await kurz(d)); await bild(d.page,TAG+"-stumm");
if((await d.stand()).blatt){ await d.sende(); await warte(2500); log("noch einmal",await kurz(d)); } await zeig("vor dem Lauf"); await sim.lauf(); await sim.lauf(); await zeig("nach zwei Läufen");
for(const s of [a,b,c,d]) await s.zu(); for(const k of ["a","b","c","d"]) delete S[k];
