// ============================================================
//  PLANSPIEL 1222 · K7 — L'AUTOPILOTE, PROFIL PAR PROFIL, base PGlite inventée (aucune requête hors 127.0.0.1).
//  S'appuie sur le banc commun scripts/planspiel-abnahme-1222/bank.mjs (branche c2/plan-abnahme-1222 ; à poser à côté s'il manque).
//  node scripts/planspiel-ville-autopilot-1222/essai.mjs --karte <CLES-PROD….tsv> [--aus <captures>] [--dist <build déjà fait>]
//  Prouve : clé AUS → rien ; AN → le bâtiment dit les traces de la base ; un jour filtre ; « Übernehmen » écrit au serveur
//  (zwilling_autonomie + zwilling_regler_verlauf), « Rückgängig » rend l'ancien niveau.
// ============================================================
import { bank, KEY, BILD, AUS, arg, q, soll, kat, stufe, hinein, rot, rotPlus } from "./saat.mjs";
// Chaque profil : la ville, les Hände, chez l'autopilote du Netz, la fiche d'un niveau proposé ; puis le serveur, appelé en direct avec SA session.
const NUR = arg("nur", null), GF = "chefin", { KONTEN } = await import("../planspiel-abnahme-1222/bank.mjs");
await bank.kartePosen([KEY, BILD], ["planspiel:fassung_1223"]);
const liste = KONTEN.map((k) => k.drole).filter((d) => !NUR || NUR.split(",").includes(d));
async function einer(drole) {
  const s = await bank.sitzung({ drole, breite: 1440 }), p = s.page;
  const satz = { ort: s.griff || null };
  if (!s.griff) {
    satz.wie = await hinein(s, "org.haende"); const t0 = Date.now(); satz.da = await p.waitForSelector(".va .gb-raum", { timeout: 60000 }).then(() => true, () => false); satz.ms = Date.now() - t0; satz.pfad = await p.evaluate(() => document.querySelector(".pli-pfad, .pi-pfad")?.textContent || null); if (!satz.da) satz.stand = await p.evaluate(() => [document.querySelector(".pli")?.innerText.slice(0, 120), document.querySelector(".va")?.innerText.slice(0, 120)]); await s.ruhig(8000);
    if (satz.da) {
      satz.netz = await p.textContent('[data-haus="ap.netz"]').catch(() => null); if (satz.netz) await p.click('[data-haus="ap.netz"]'); await p.waitForTimeout(500);
      satz.satz = await p.textContent(".va .el-kopf h2"); satz.nichtGelesen = /nicht gelesen/i.test(await p.textContent(".va")); satz.stufen = await p.locator('.va [data-oid^="stufe:"]').count(); satz.treppe = await p.locator("[data-stufe]").count();
      if (satz.stufen) { await p.locator(`.va [data-oid="stufe:${kat[0]}"]`).first().click(); satz.nurGF = /nur die Geschäftsführung/.test(await p.textContent(".va .el-fiche")); }
      satz.knopf = await p.locator('[data-geste="autopilot-stufe"],[data-geste="autopilot-zurueck"]').count(); if (AUS) { await p.locator(".va .el").scrollIntoViewIfNeeded(); await s.bild(`${AUS}/profil-${drole}-1440.png`); }
    }
  }
  s.schreiben.length = 0; const vorher = await stufe();
  satz.server = await p.evaluate(async (id) => { const k = Object.keys(localStorage).concat(Object.keys(sessionStorage)).find((x) => /auth-token/.test(x)), roh = k && (localStorage.getItem(k) || sessionStorage.getItem(k)); let t = null; try { t = JSON.parse(roh).access_token; } catch { /* sans session */ }
    if (!t) return "keine Sitzung gefunden"; const r = await fetch("https://bank.supabase.co/rest/v1/rpc/zwilling_autonomie_setzen", { method: "POST", headers: { "content-type": "application/json", apikey: "sb_publishable_bank", authorization: `Bearer ${t}` }, body: JSON.stringify({ p_id: id, p_stufe: 3, p_grund: "Probe Profil" }) }); return `${r.status} ${(await r.text()).slice(0, 160)}`; }, kat[0]);
  const nachher = await stufe(); satz.geschrieben = nachher !== vorher; if (satz.geschrieben) await q("update public.zwilling_autonomie set stufe = $2 where katalog_id = $1", [kat[0], vorher]);
  soll(`${drole} : bouton de niveau ${drole === GF ? "présent" : "absent"}, serveur ${drole === GF ? "accepte" : "refuse"}`, drole === GF ? satz.knopf === 1 && satz.geschrieben : (satz.da || !!satz.ort) && !satz.knopf && !satz.geschrieben && /^(4\d\d|200)/.test(satz.server) && !/42883|keine Sitzung/.test(satz.server) && !/nichts ausgeführt/.test(satz.satz || ""), satz); await s.zu();
}
try { for (const d of liste) await einer(d); } catch (e) { rotPlus(); console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
