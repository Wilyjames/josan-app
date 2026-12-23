// PLANSPIEL 1222 · K7 — le banc commun des essais de l'autopilote : l'app montée, une base inventée, des traces inventées, un vrai clic.
// Options : --karte <CLES….tsv> [--dist <build>] [--aus <captures>] [--fehler]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
export const BILD = "planspiel:ville_autopilot_bild_1222", KEY = "planspiel:ville_autopilot_1222", AUS = arg("aus", null), dist = arg("dist", undefined);
export const bank = await bankStarten({ karte: arg("karte"), dist, ohne: [KEY, BILD, "planspiel:fassung_1223"] }), { db } = bank;
export const q = async (s, p) => (await db.query(s, p)).rows; export let rot = 0; export const rotPlus = () => { rot += 1; };
export const soll = (name, ok, ist) => { if (!ok) rot += 1; console.log(`${ok ? "OK " : "ROT"} ${name}${ok && ist === undefined ? "" : ` — ${typeof ist === "string" ? ist : JSON.stringify(ist)}`}`); };

// ---- des traces inventées, à la forme du moteur ----
export const uuid = (n) => `7a7a0000-0000-4000-8000-${String(n).padStart(12, "0")}`, T = 1440;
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
if (process.argv.includes("--fehler")) await ak(9, abl[2], { vor: 3 * T, z: "kein_empfaenger", zu: false });   // deux échecs de suite (AU-6.9)
export const kat = (await q("select k.id from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id where k.art = 'aktion' and k.domaene = 'ablaeufe' and k.modul <> 'lohn' and s.grenze >= 3 order by k.id limit 3")).map((r) => r.id);
for (const [id, st, a, k, f] of [[kat[0], 2, 14, 1, 0], [kat[1], 4, 12, 1, 2], [kat[2], 2, 6, 0, 0]]) {
  await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1,$2) on conflict (katalog_id) do update set stufe = excluded.stufe", [id, st]);
  await q("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am) select $1, e, now() - interval '2 days' from (select 'ausgefuehrt' e from generate_series(1,$2::int) union all select 'korrigiert' from generate_series(1,$3::int) union all select 'fehler' from generate_series(1,$4::int)) x", [id, a, k, f]);
}
const paie = (await q("select public.netz_zwilling_verlauf_roh(28, null) r"))[0].r.paie; soll("aucune trace inventée n'est prise pour de la paie", paie.aktionen === 0, paie);
export const stufe = async () => (await q("select stufe from public.zwilling_autonomie where katalog_id = $1", [kat[0]]))[0].stufe;

export async function oeffnen(s, id) { if (s.page.viewportSize().width > 414) await s.page.evaluate((x) => { const el = document.querySelector(`.ps1215 [data-o="${CSS.escape(x)}"]`); if (el) el.scrollIntoView({ block: "center" }); }, id); return s.klick(id); }
export async function hinein(s, id) {   // clic dans la ville ; le lieu peut être replié dans un quartier : alors par la même porte que le clic (PL.waehle / PL_SEITE.innen)
  let r = null; const daneben = [];
  // la ville se redessine quand ses données arrivent : le clic peut tomber sur la maison voisine. On regarde QUEL lieu s'est ouvert, on ressort, on recommence (dit dans le résultat)
  for (let i = 1; i <= 4; i += 1) {
    r = await oeffnen(s, id); if (r !== true) break;
    if (!(await s.page.waitForSelector(".pli", { timeout: 8000 }).then(() => true, () => false))) break;
    const auf = await s.page.evaluate(() => { const x = window.PL_APP && window.PL_APP._innenSchicht; return x ? x.props.start : null; }); if (auf === id) return i === 1 ? "clic" : `clic (essai ${i}, d'abord ouvert : ${daneben.join(", ")})`; daneben.push(auf);
    await s.page.locator(".pli button").first().click(); await s.page.waitForTimeout(400);
  }
  if (!(await s.page.$(".pli"))) { const wie = await s.page.evaluate((x) => { const S = window.PL_SEITE, P = window.PL; if (S && typeof S.innen === "function") { S.innen(x); return "PL_SEITE.innen"; } if (P && typeof P.waehle === "function") { P.waehle(x); return "PL.waehle"; } return "aucune porte"; }, id); await s.page.waitForTimeout(600); return `${r} → ${wie}`; }
  return "clic";
}
