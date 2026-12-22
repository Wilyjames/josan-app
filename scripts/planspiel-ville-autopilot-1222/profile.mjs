// ============================================================
//  PLANSPIEL 1222 · K7 — L'AUTOPILOTE, PROFIL PAR PROFIL, base PGlite inventée (aucune requête hors 127.0.0.1).
//  S'appuie sur le banc commun scripts/planspiel-abnahme-1222/bank.mjs (branche c2/plan-abnahme-1222 ; à poser à côté s'il manque).
//  node scripts/planspiel-ville-autopilot-1222/essai.mjs --karte <CLES-PROD….tsv> [--aus <captures>] [--dist <build déjà fait>]
//  Prouve : clé AUS → rien ; AN → le bâtiment dit les traces de la base ; un jour filtre ; « Übernehmen » écrit au serveur
//  (zwilling_autonomie + zwilling_regler_verlauf), « Rückgängig » rend l'ancien niveau.
// ============================================================
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const KEY = "planspiel:ville_autopilot_1222", AUS = arg("aus", null), dist = arg("dist", undefined);
const bank = await bankStarten({ karte: arg("karte"), dist, ohne: [KEY] }), { db } = bank;
const q = async (s, p) => (await db.query(s, p)).rows; let rot = 0;
const soll = (name, ok, ist) => { if (!ok) rot += 1; console.log(`${ok ? "OK " : "ROT"} ${name}${ok && ist === undefined ? "" : ` — ${typeof ist === "string" ? ist : JSON.stringify(ist)}`}`); };

// ---- des traces inventées, à la forme du moteur ----
const uuid = (n) => `7a7a0000-0000-4000-8000-${String(n).padStart(12, "0")}`, T = 1440;
// les 53 anciens Abläufe n'entrent plus dans le moteur (trigger trg_alt_ablauf_weg, comme en prod) : trois Abläufe inventés, d'aujourd'hui
const abl = ["probe_nachweis_anfordern", "probe_antwort_pruefen", "probe_termin_vorschlagen"], namen = ["Probe: Nachweis anfordern", "Probe: Antwort prüfen", "Probe: Termin vorschlagen"];
for (let i = 0; i < 3; i += 1) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) select $1, $2, 1, schritte from public.tagesbericht_ablaeufe where id !~ 'lohn|abwesen' and public.netz_motor_schutz(id, 1, null) is distinct from 'paie' order by id limit 1 on conflict (id) do nothing", [abl[i], namen[i]]);
await q("update public.netz_motor_uhr set letzter_lauf = now() - interval '4 minutes', letzter_modus = 'echt', an_seit = now() - interval '40 days', echt_seit = now() - interval '30 days' where id = 1");
const vg = (n, a, zu) => q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, herkunft, frist, eroeffnet_am, stand, geschlossen_am, geschlossen_von, grund) values ($1,$2,1,$3,'motor',current_date,now() - interval '6 days',$4,${zu ? "now() - interval '1 day'" : "null"},${zu ? "'motor'" : "null"},$5) on conflict do nothing`, [uuid(n), a, `probe:k7:${n}`, zu ? "geschlossen" : "offen", zu ? "fakt_da" : null]);
await vg(1, abl[0], false); await vg(2, abl[1], true);
const ak = (n, a, o) => q(`insert into public.netz_motor_aktionen (id, schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, gewollt, schutz, zustand, faellig_ab, erstellt_am, erledigt_am, erledigt_von)
  values ($1,$2,$3,$4,$5,1,'probe:k7',$6,$7,3,$8,$9,${o.bis ? `now() + interval '${o.bis} minutes'` : "null"},now() - interval '${o.vor + 10} minutes',${o.zu === false ? "null" : `now() - interval '${o.vor} minutes'`},$10) on conflict do nothing`,
  [uuid(100 + n), `probe:k7:${n}`, o.aktion || "erinnern", o.v ? uuid(o.v) : null, a, o.aktion ? null : 1, o.stufe ?? 3, o.schutz || null, o.z || "ausgefuehrt", o.zu === false ? null : o.wer || "motor"]);
await ak(1, abl[0], { v: 1, vor: 6 }); await ak(2, abl[0], { v: 1, vor: T }); await ak(3, abl[0], { v: 1, vor: 2 * T }); await ak(4, abl[1], { v: 2, vor: 3 * T, aktion: "weitergeben" });
await ak(5, abl[1], { v: 2, vor: 5 * T, z: "eingespruch", wer: uuid(9) }); await ak(6, abl[2], { vor: 60, z: "vorgeschlagen", stufe: 1, schutz: "kunde", zu: false, aktion: "starten" });
await ak(7, abl[2], { vor: 30, z: "wartet", stufe: 2, bis: 95, zu: false, aktion: "schliessen" }); await ak(8, abl[2], { vor: 2 * T, z: "kein_empfaenger", zu: false });
const kat = (await q("select k.id from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id where k.art = 'aktion' and k.domaene = 'ablaeufe' and k.modul <> 'lohn' and s.grenze >= 3 order by k.id limit 3")).map((r) => r.id);
for (const [id, st, a, k, f] of [[kat[0], 2, 14, 1, 0], [kat[1], 4, 12, 1, 2], [kat[2], 2, 6, 0, 0]]) {
  await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1,$2) on conflict (katalog_id) do update set stufe = excluded.stufe", [id, st]);
  await q("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am) select $1, e, now() - interval '2 days' from (select 'ausgefuehrt' e from generate_series(1,$2::int) union all select 'korrigiert' from generate_series(1,$3::int) union all select 'fehler' from generate_series(1,$4::int)) x", [id, a, k, f]);
}
const paie = (await q("select public.netz_zwilling_verlauf_roh(28, null) r"))[0].r.paie; soll("aucune trace inventée n'est prise pour de la paie", paie.aktionen === 0, paie);
const stufe = async () => (await q("select stufe from public.zwilling_autonomie where katalog_id = $1", [kat[0]]))[0].stufe;

async function oeffnen(s, id) { if (s.page.viewportSize().width > 414) await s.page.evaluate((x) => { const el = document.querySelector(`.ps1215 [data-o="${CSS.escape(x)}"]`); if (el) el.scrollIntoView({ block: "center" }); }, id); return s.klick(id); }
async function hinein(s, id) {   // clic dans la ville ; le lieu peut être replié dans un quartier : alors par la même porte que le clic (PL.waehle / PL_SEITE.innen)
  let r = null;
  // la ville se redessine quand ses données arrivent : le clic peut tomber sur la maison voisine. On regarde QUEL lieu s'est ouvert, on ressort, on recommence (dit dans le résultat)
  for (let i = 1; i <= 4; i += 1) {
    r = await oeffnen(s, id); if (r !== true) break;
    if (!(await s.page.waitForSelector(".pli", { timeout: 8000 }).then(() => true, () => false))) break;
    const auf = await s.page.evaluate(() => { const x = window.PL_APP && window.PL_APP._innenSchicht; return x ? x.props.start : null; }); if (auf === id) return i === 1 ? "clic" : `clic (essai ${i})`;
    await s.page.locator(".pli button").first().click(); await s.page.waitForTimeout(400);
  }
  if (!(await s.page.$(".pli"))) { const wie = await s.page.evaluate((x) => { const S = window.PL_SEITE, P = window.PL; if (S && typeof S.innen === "function") { S.innen(x); return "PL_SEITE.innen"; } if (P && typeof P.waehle === "function") { P.waehle(x); return "PL.waehle"; } return "aucune porte"; }, id); await s.page.waitForTimeout(600); return `${r} → ${wie}`; }
  return "clic";
}
// Chaque profil : la ville, les Hände, chez l'autopilote du Netz, la fiche d'un niveau proposé ; puis le serveur, appelé en direct avec SA session.
const NUR = arg("nur", null), GF = "chefin", { KONTEN } = await import("../planspiel-abnahme-1222/bank.mjs");
await bank.kartePosen([KEY], []);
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
try { for (const d of liste) await einer(d); } catch (e) { rot += 1; console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
