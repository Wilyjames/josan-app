// RETEST 3.5.4 · Punkt « Listen-Wache » (EXT-19, 20261030290000) — ein Ganzschreiben, das eine
// bewachte Liste verkürzt, wird mit P0001 (schrumpfen_verboten) abgelehnt ; die Geste
// app_state_setzen_mit_entfernen (window.storage.setMitEntfernen) geht.
// Gekürzt wird NUR um den eigenen Test-Antrag (07, id retest354-buero-urlaub) — mit CAS auf die gelesene
// Version : selbst eine kaputte Wache könnte nichts anderes verlieren. Der Antrag geht in den Papierkorb (05 holt ihn zurück).
import { sitzung, ende, punkt, pruefe, melde, kvLesen, istHaupt, MARKE } from "./tuer.mjs";
import { ANTRAG_ID } from "./07-buero-urlaub.mjs";

const P = "Listen-Wache (EXT-19)";
const KEY = "state:antraege";

export async function lauf(rolle = "chefin") {
  const s = await sitzung(rolle);
  const { page, netz } = s;
  try {
    await punkt(P, async () => {
      const vor = await kvLesen(page, KEY);
      const liste = Array.isArray(vor && vor.value) ? vor.value : [];
      if (!liste.some((a) => a && a.id === ANTRAG_ID)) { melde("NICHT GEPRÜFT", P, "Kürzen ohne Geste", rolle, "Test-Antrag fehlt (erst 07 laufen lassen)"); return; }
      const ohne = JSON.stringify(liste.filter((a) => !a || a.id !== ANTRAG_ID));

      // ① Ganzschreiben, das die Liste um den Test-Antrag kürzt → abgelehnt
      let m = netz.marke();
      const r1 = await page.evaluate(async ({ j, v }) => {
        try { const r = await window.storage.set("state:antraege", j, { da: true, v }); return { ok: true, r }; }
        catch (e) { return { ok: false, msg: String(e && e.message || e), code: e && e.code, status: e && e.status }; }
      }, { j: ohne, v: vor.version });
      const nach1 = await kvLesen(page, KEY);
      const blieb = (nach1.value || []).some((a) => a && a.id === ANTRAG_ID);
      pruefe(!r1.ok && /schrumpfen_verboten|P0001/.test(`${r1.msg} ${r1.code}`) && blieb, P, "Ganzschreiben, das die Liste kürzt → P0001 abgelehnt, nichts geändert", rolle,
        `${r1.ok ? "ANGENOMMEN" : `code=${r1.code || "?"} status=${r1.status || "?"} ${r1.msg}`} · Antrag noch da: ${blieb} · Version ${vor.version}→${nach1.version} · ${netz.text(m) || "—"}`);

      // ② dieselbe Kürzung über die Geste → geht, nur der Test-Antrag fehlt danach
      m = netz.marke();
      const frisch = await kvLesen(page, KEY);
      const ohne2 = JSON.stringify((frisch.value || []).filter((a) => !a || a.id !== ANTRAG_ID));
      const r2 = await page.evaluate(async ({ j, v, id, g }) => {
        try { const r = await window.storage.setMitEntfernen("state:antraege", j, { da: true, v }, [id], g); return { ok: true, r }; }
        catch (e) { return { ok: false, msg: String(e && e.message || e), code: e && e.code, status: e && e.status }; }
      }, { j: ohne2, v: frisch.version, id: ANTRAG_ID, g: `${MARKE} — Listen-Wache: Geste` });
      const nach2 = await kvLesen(page, KEY);
      const weg = !(nach2.value || []).some((a) => a && a.id === ANTRAG_ID);
      const rest = (nach2.value || []).length === (frisch.value || []).length - 1;
      pruefe(r2.ok && weg && rest, P, "Geste app_state_setzen_mit_entfernen → ok, nur der Test-Antrag entfernt", rolle,
        `${r2.ok ? "ok, Version " + (r2.r && r2.r.version) : `code=${r2.code || "?"} ${r2.msg}`} · Einträge ${(frisch.value || []).length}→${(nach2.value || []).length} · ${netz.text(m) || "HTTP ok"}`);
    });
  } finally { await s.schliessen(); }
}

if (istHaupt(import.meta.url)) { await lauf(process.argv[2] || "chefin"); await ende(); }
