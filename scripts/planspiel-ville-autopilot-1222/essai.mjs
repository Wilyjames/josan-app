// ============================================================
//  PLANSPIEL 1222 · K7 — L'AUTOPILOTE DANS L'APP MONTÉE, vrais clics, base PGlite inventée (aucune requête hors 127.0.0.1).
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
try {
  { const s = await bank.sitzung({ drole: "chefin", breite: 1440 }); const wie = await hinein(s, "ap.netz"); await s.ruhig(8000); soll("clé AUS : le lieu s'ouvre, rien de K7", !!(await s.page.$(".pli")) && !(await s.page.$(".va")), wie); await s.zu(); }
  await bank.kartePosen([KEY], []);
  for (const breite of [1440, 390]) {
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page, wie = await hinein(s, "ap.netz");
    const da = await p.waitForSelector(".va .gb-raum", { timeout: 20000 }).then(() => true, () => false); soll(`${breite} : le bâtiment de l'autopilote est là`, da, wie); if (!da) { if (AUS) await s.bild(`${AUS}/rot-${breite}.png`); await s.zu(); continue; }
    await s.ruhig(8000); await p.waitForTimeout(500);
    soll(`${breite} : traces de la base`, /4 Aktionen in 2 Fällen in 28 Tagen/.test(await p.textContent(".va h2")), await p.textContent(".va .el-kopf"));
    soll(`${breite} : passage`, /etwa \d\d:\d\d Uhr/.test(await p.textContent(".va-lauf")), await p.textContent(".va-lauf dl"));
    if (AUS) await s.bild(`${AUS}/app-ap-netz-${breite}.png`);
    const zur = await p.evaluate(() => { const b = document.querySelector('.pli button'), r = b.getBoundingClientRect(); return [b.textContent.trim(), Math.round(r.top - document.querySelector('.va').getBoundingClientRect().top) < 0]; }); soll(`${breite} : « Zurück » avant le bloc`, /Zurück/.test(zur[0]) && zur[1], zur);
    const drin = (sel) => p.locator(sel).first();
    const tag = p.locator('.va [data-tag]').last(); await tag.scrollIntoViewIfNeeded(); await tag.click(); soll(`${breite} : le jour filtre`, /am \d\d\.\d\d\.\d{4}/.test(await p.textContent(".va h2")), await p.textContent(".va h2")); await p.click(".va-alle");
    await drin('.va .gb-schild[data-oid^="ausfuehrung|"]').click(); const f = await p.textContent(".va .el-fiche"); soll(`${breite} : quoi, pourquoi, résultat`, /Was hat er getan\?.*Warum\?.*Mit welchem Ergebnis\?/.test(f), f.slice(0, 240)); if (AUS) { await p.locator(".va .el").scrollIntoViewIfNeeded(); await s.bild(`${AUS}/app-ap-netz-fiche-${breite}.png`); }
    s.schreiben.length = 0; await drin(`.va [data-oid="stufe:${kat[0]}"]`).click(); await p.locator('[data-geste="autopilot-stufe"]').scrollIntoViewIfNeeded(); if (AUS) await s.bild(`${AUS}/app-ap-netz-stufe-${breite}.png`);
    await p.click('[data-geste="autopilot-stufe"]'); await p.waitForSelector(".va-meldung", { timeout: 10000 }); soll(`${breite} : Übernehmen écrit Stufe 3`, (await stufe()) === 3, await p.textContent(".va-meldung"));
    const j = (await q("select vorher, nachher, grund from public.zwilling_regler_verlauf where art = 'autonomie' and ziel = $1 order by am desc limit 1", [kat[0]]))[0]; soll(`${breite} : journal du serveur avec la raison`, j && j.nachher.stufe === 3 && /14 ausgeführt/.test(j.grund), j);
    await s.ruhig(8000); await p.locator('[data-geste="autopilot-zurueck"]').scrollIntoViewIfNeeded(); if (AUS) await s.bild(`${AUS}/app-ap-netz-uebernommen-${breite}.png`); await p.click('[data-geste="autopilot-zurueck"]'); await p.waitForFunction(() => /3 → 2 gespeichert/.test(document.querySelector(".va-meldung")?.textContent || ""), null, { timeout: 10000 }).catch(() => {}); soll(`${breite} : Rückgängig rend Stufe 2`, (await stufe()) === 2);
    soll(`${breite} : seulement zwilling_autonomie_setzen écrit un niveau`, s.schreiben.filter((x) => /autonomie|selbststaendigkeit|regler/.test(x.pfad)).every((x) => /zwilling_autonomie_setzen$/.test(x.pfad)), [...new Set(s.schreiben.map((x) => x.pfad))]);
    const quer = await p.evaluate(() => { const v = document.querySelector(".va"), r = v.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right - innerWidth)]; }); soll(`${breite} : rien ne déborde`, quer[0] >= 0 && quer[1] <= 0, quer);
    await p.evaluate(() => document.querySelector('.pli button').scrollIntoView({ block: 'center' })); await p.locator('.pli button').first().click(); await p.waitForTimeout(400); soll(`${breite} : « Zurück » rend la ville`, !(await p.$('.pli')));
    soll(`${breite} : console sans erreur du morceau`, !s.konsole.some((x) => /ville-autopilot|pageerror/.test(x)), s.konsole.slice(0, 4)); await s.zu();
  }
  for (const breite of [1440, 390]) {   // la rue : un vrai clic dans la ville, puis dans la maison
    const s = await bank.sitzung({ drole: "chefin", breite, skala: breite === 390 ? 2 : 1 }), p = s.page, wie = await hinein(s, "org.haende"); const da = await p.waitForSelector('[data-haus="ap.netz"]', { timeout: 20000 }).then(() => true, () => false); await s.ruhig(8000);
    soll(`${breite} : les Hände s'ouvrent par un vrai ${breite === 390 ? "toucher" : "clic"} sur la carte`, /^clic/.test(wie), wie);
    soll(`${breite} : la rue des huit maisons`, da && (await p.locator("[data-haus]").count()) === 8, wie); if (!da) { await s.zu(); continue; }
    await p.locator(".va-strasse").scrollIntoViewIfNeeded(); if (AUS) await s.bild(`${AUS}/app-strasse-${breite}.png`); soll(`${breite} : la maison Netz dit ses traces`, /4 ausgeführt/.test(await p.textContent('[data-haus="ap.netz"]')), await p.textContent('[data-haus="ap.netz"]'));
    await p.click('[data-haus="ap.netz"]'); await p.waitForTimeout(500); soll(`${breite} : un clic entre chez l'autopilote du Netz`, (await p.textContent(".va h3")) === "Autopilot Netz" && /4 Aktionen/.test(await p.textContent(".va h2")), await p.textContent(".va h3")); if (AUS) await s.bild(`${AUS}/app-strasse-netz-${breite}.png`);
    const lohn = await p.textContent(".va-treppe"); await p.click('[data-stufe="2"]'); await p.locator(".vt-stufen").scrollIntoViewIfNeeded(); soll(`${breite} : l'escalier dit l'historique de chaque action`, /14 ausgeführt, 1 korrigiert, 0 Fehler/.test(await p.textContent(".vt-liste")) && (await p.locator("[data-stufe]").count()) === 5, lohn.slice(0, 300)); if (AUS) await s.bild(`${AUS}/app-treppe-${breite}.png`);
    await p.click('[data-geste="autopilot-alle"]'); await p.waitForTimeout(300); soll(`${breite} : retour dans la rue`, (await p.locator("[data-haus]").count()) === 8);
    const quer = await p.evaluate(() => { const r = document.querySelector(".va-strasse").getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right - innerWidth)]; }); soll(`${breite} : la rue ne déborde pas`, quer[0] >= 0 && quer[1] <= 0, quer); await s.zu();
  }
  for (const o of ["org.haende", "ap.plan", "ap.geld"]) { const s = await bank.sitzung({ drole: "chefin", breite: 1440 }), wie = await hinein(s, o); const da = await s.page.waitForSelector(".va .gb-raum", { timeout: 20000 }).then(() => true, () => false); await s.ruhig(6000); soll(`${o} : là`, da, `${wie} · ${da ? await s.page.textContent(".va .el-kopf") : await s.page.evaluate(() => (document.querySelector(".pli")?.innerText || "aucun intérieur").slice(0, 300))}`); if (AUS && !da) await s.bild(`${AUS}/rot-${o}.png`); if (AUS && da) { await s.page.locator(".va").scrollIntoViewIfNeeded(); await s.bild(`${AUS}/app-${o.replace(".", "-")}-1440.png`); } await s.zu(); }
  { const s = await bank.sitzung({ drole: "einsatzleiter", breite: 1440 }), wie = await hinein(s, "ap.netz"); const da = await s.page.waitForSelector(".va .gb-raum", { timeout: 15000 }).then(() => true, () => false); soll("Einsatzleitung : ce qu'elle n'a pas le droit de lire est nommé, aucun geste de niveau", !da || (/Nicht gelesen/.test(await s.page.textContent(".va")) && !(await s.page.$('[data-geste="autopilot-stufe"]'))), `${wie} · ${da ? "ouvert" : "pas ouvert"}`); await s.zu(); }
} catch (e) { rot += 1; console.log("ROT", e); }
console.log(rot ? `${rot} rouge(s)` : "tout vert"); await bank.zu(); process.exit(rot ? 1 : 0);
