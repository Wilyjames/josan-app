// côté serveur seul : chaque panne, puis les passages suivants (le délai d'attente est avancé à la main)
const los=async()=>sql(`update public.kraftstoff_lexoffice_belege set status='wartet', freigegeben_am=now(), betrag_gesendet=betrag_aktuell, naechster_versuch=now() where beleg_id like 't-b-%'`);
const vor=async()=>sql(`update public.kraftstoff_lexoffice_belege set naechster_versuch=now(), lease_bis=null where beleg_id like 't-b-%' and status in ('fehler','wartet')`);
for (const m of ["antwort_weg","datei_weg","ablehnen","500","schluessel"]) { await reset(); await los(); sim.modus=m; await sim.lauf(); await zeig(m+" 1:"); sim.modus="normal"; await vor(); await sim.lauf(); await zeig(m+" 2:"); await vor(); await sim.lauf(); await zeig(m+" 3:"); }
await reset(); await los(); const zwei=await Promise.all([sim.lauf(),sim.lauf()]); await zeig("zwei Läufe zugleich:"); log(zwei.join(" ")); log(JSON.stringify(sim.log));
