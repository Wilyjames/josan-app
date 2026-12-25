// « Wieder bereit machen » : une ligne abandonnée pendant le contrôle revient à la Freigabe, rien ne part. 1440 et 390, clair et sombre.
for (const [br,dunkel] of [[1440,false],[1440,true],[390,false],[390,true]]) { const tag=br+(dunkel?"-dunkel":"-hell");
await sql(`update public.kraftstoff_lexoffice_belege set status='aufgegeben', letzter_fehler='suche:umfang', versuche=5, post_versucht=false, lexoffice_voucher_id=null, freigegeben_am=now(), erledigt_am=null, lease_bis=null, abgleich_am=now()+interval '1 hour' where beleg_id='w-b-3'`);
sim.frei(); const s=await neu("w","kraftstoff",br,{dunkel}),p=s.page; await s.geh("/fuel"); await warte(3500); if(dunkel) await p.evaluate(()=>document.documentElement.setAttribute("data-theme","dark"));
for(const w of ["Belege & Geld","Lexoffice"]){ await an(p,"^[^|]*\\|\\W*"+w); await warte(2500); }
const k=p.locator('[data-anker="kraftstoff.lexoffice-wieder-bereit"]').filter({visible:true}); const n=await k.count(); if(!n){ log("rot",tag,"Knopf fehlt",(await text(p)).slice(0,900)); await bild(p,"wieder-"+tag); continue; }
await k.first().scrollIntoViewIfNeeded(); const zeile=p.locator('[data-anker="kraftstoff.lexoffice-tab-zeile"]').filter({has:k.first()}); log(tag,"vorher ▸",(await zeile.first().innerText()).replace(/\s+/g," ")); const b=await k.first().boundingBox(); await bild(p,"wieder-"+tag+"-vorher");
await k.first().click(); await warte(3500); await bild(p,"wieder-"+tag+"-nachher");
const r=(await sql(`select status,letzter_fehler,freigegeben_am from public.kraftstoff_lexoffice_belege where beleg_id='w-b-3'`))[0]; const gut=r.status==="wartet_freigabe"&&sim.posts===0&&!(await k.count());
log(gut?"gut":"rot",tag,"Knopf",Math.round(b.width)+"×"+Math.round(b.height),"|",r.status,r.letzter_fehler,"| Posts",sim.posts,"| Breite",await p.evaluate(()=>document.documentElement.scrollWidth),"|",(await p.locator('.toast').allInnerTexts()).join(" / ")); }
