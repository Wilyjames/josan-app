// ============================================================
//  W4 (27.10.2026) — L'ORDRE DE POSE : 3.1 PUIS 3.2.
//
//  Les migrations W4 de la Release 3.2 (20261027070000, 080000, 080100)
//  portent des numéros PLUS PETITS que des migrations de la 3.1 (100000,
//  104400, et celles qui suivront), qui arrivent en Production AVANT elles.
//  Le Deploy-Agent les pose donc hors ordre numérique (`include-all` ou une
//  à une). Ce banc prouve que l'ordre ne change rien :
//   A = toutes les migrations dans l'ordre numérique ;
//   B = tout sauf les W4-3.2, puis les W4-3.2, puis ENCORE les W4-3.2
//       (idempotence sur l'état d'après la 3.1) ;
//   A et B : même catalogue (empreinte de scripts/db-manifest.mjs : tables,
//   colonnes, fonctions et leurs corps, policies, droits, déclencheurs…) et
//   mêmes registres (kv_spiegel_quellen, kv_lese_quellen, tabellen_klassen).
//  27.10.2026 : + 110600 (porte 3.2 avec les gardes de 110500) — sans elle,
//  070000 posé après 110500 rendait une autre porte (le banc le voit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { MANIFEST_SQL } from "../../../scripts/db-manifest.mjs";

const W4_32 = ["20261027070000", "20261027080000", "20261027080100", "20261027110600"];
const istW4 = (f) => W4_32.includes(f.split("_")[0]);
// 28.10.2026 (EXT-13) : 20261030130* redéfinit la porte de 110600 — elle s'appuie dessus et ne se pose
// qu'APRÈS la 3.2, jamais avant (en Production la porte W4 n'est pas encore posée du tout). B la pose donc
// après les W4-3.2, comme le Deploy-Agent ; tout le reste de B est inchangé, la zusicherung aussi.
// 03.11.2026 (PERF RLS) : 20261103120000 ersetzt app_state_ma_sitzung nur, wenn die EXT-13-Fassung
// (20261030130300) schon liegt — sie folgt ihr also, in B wie in der Production.
// 12.11.2026 (M2 lot cloche) : 20261112431240 redéfinit glocke_meldungen de 20261111423100 (NACH) — posée après elle, comme 110700/423100.
// 07.11.2026 (doku-mineurs) : 202611082099* (sous-plage doku, A) redéfinit deux vues de 20261107192600 — posée après elle.
const NACH_32 = ["20261030130", "20261103120000", "20261103120200", "20261103177600", "20261103180000", "20261106120500", "20261106120520", "20261106140300", "20261107192", "20261108100", "202611082099", "20261107132600", "20261107170100", "20261107135200", "20261109110100", "20261109110200", "20261109110400", "20261110110700", "20261110111100", "20261110112000", "20261111101000", "20261111102000", "20261111106000", "20261111106100", "20261111106200", "20261111106300", "20261111104000", "20261111104100", "20261111104200", "20261111306000", "20261111306100", "20261111309000", "20261111310000", "20261111400200", "20261111410000", "20261111421000", "20261111301000", "20261111303000", "20261111305000", "20261111308000", "20261111426000", "20261111423100", "20261111423110", "20261111423120", "20261111424000", "20261111426200", "20261111423130", "20261111425100", "20261111111", "20261111424010", "20261111304000", "20261111304100", "20261111304200", "20261111304300", "20261111421970", "20261111421980", "20261111428500", "20261111428510", "20261111428800", "20261111429500"];   // AUS-06 (M2.chef-serveur-2) : 429500 greffe app_state_lesbar sur le corps de S1 180000 (dans NACH_32) : elle la suit   // zéro EIN (M2.chef-serveur-2, 11.11) : 428500/428510 reprennent les corps de 111970 (app_state_spec_recht, app_state_eigen_ohne, app_state_eigen_lesen_ohne) : elles la suivent   // reste du 32 (M2.chef-serveur) : 424010 retire la policy posée par 424000 (dans NACH_32) : elle la suit   // train 29 : 112000 greffe ma_voraussetzung_offen sur le corps de 111100 ;   // train 28 (10.11) : 110700 (glocke_meldungen, corps de 110400) et 111100 (planbar_medizinisch, exemption Bahnarzt/Psycho) greffent après la 3.2, comme en Production ;   // audit-Business (Wilfrid 09.11) : G41 110100 et G25 110200 posent trg_05/trg_18b (110200 réaligne la sonde), G39 110400 greffe glocke_meldungen (corps de 140300) — après la 3.2, comme en Production   // admin-a3 (07.11) : 135200 greffe aktuelle_rollen sur le corps de 20261103120000 (perf), qui la remplacerait sinon — après, comme en Production   // train 24 (A.t24, décision A) : brett 132600 (app_state_ma_projektion) et glocke-droits 170100 (glocke_zurueckziehen) redéfinissent après la 3.2 ;   // t24 : ln-l123 L-1/L-2 et KV-DROITS greffent app_state_ma_projektion (redéfinie par 130400) et passent après 120520 (sondes) — après, comme en Production   // droits-fuites B2 : greffe sur verlauf_seite / verlauf_zu_refs après H2 177600   // ZUG5 (04.11) : H2 177600 (verlauf_lesbare_domaenen) et S1 180000 (app_state_lesbar/schreibbar) redéfinissent après 120000, gardés sur sa forme   // 03.11 : 120200 (lese_form_cache) redéfinit kvl_quelle_sql/kvl_gemerkt_domaenen après 130300
// 07.11.2026 (doku-mineurs) : 202611082099* (sous-plage doku, A) redéfinit deux vues de 20261107192600 — posée après elle.   // dat-05 (M1.ba-02, 12.11) : 418600 reprend les corps de 421970 (kommt_vor, kommt_vor_wert, vorkommen_bauen) et référence sa table : elle la suit   // ln-04 (M1.ba-02, 12.11) : 418550 greffe ln_einreichen sur le corps de lot L 111200 (dans NACH_32) : elle la suit
const NACH_32 = ["20261030130", "20261103120000", "20261103120200", "20261103177600", "20261103180000", "20261106120500", "20261106120520", "20261106140300", "20261107192", "20261108100", "202611082099", "20261107132600", "20261107170100", "20261107135200", "20261109110100", "20261109110200", "20261109110400", "20261110110700", "20261110111100", "20261110112000", "20261111101000", "20261111102000", "20261111106000", "20261111106100", "20261111106200", "20261111106300", "20261111104000", "20261111104100", "20261111104200", "20261111306000", "20261111306100", "20261111309000", "20261111310000", "20261111400200", "20261111410000", "20261111421000", "20261111301000", "20261111303000", "20261111305000", "20261111308000", "20261111426000", "20261111423100", "20261111423110", "20261111423120", "20261111424000", "20261111426200", "20261111423130", "20261111425100", "20261111111", "20261111424010", "20261111304000", "20261111304100", "20261111304200", "20261111304300", "20261111421970", "20261111421980", "20261112418550", "20261112418600", "20261111428500", "20261111428510", "20261111428800"];   // zéro EIN (M2.chef-serveur-2, 11.11) : 428500/428510 reprennent les corps de 111970 (app_state_spec_recht, app_state_eigen_ohne, app_state_eigen_lesen_ohne) : elles la suivent   // reste du 32 (M2.chef-serveur) : 424010 retire la policy posée par 424000 (dans NACH_32) : elle la suit   // train 29 : 112000 greffe ma_voraussetzung_offen sur le corps de 111100 ;   // train 28 (10.11) : 110700 (glocke_meldungen, corps de 110400) et 111100 (planbar_medizinisch, exemption Bahnarzt/Psycho) greffent après la 3.2, comme en Production ;   // audit-Business (Wilfrid 09.11) : G41 110100 et G25 110200 posent trg_05/trg_18b (110200 réaligne la sonde), G39 110400 greffe glocke_meldungen (corps de 140300) — après la 3.2, comme en Production   // admin-a3 (07.11) : 135200 greffe aktuelle_rollen sur le corps de 20261103120000 (perf), qui la remplacerait sinon — après, comme en Production   // train 24 (A.t24, décision A) : brett 132600 (app_state_ma_projektion) et glocke-droits 170100 (glocke_zurueckziehen) redéfinissent après la 3.2 ;   // t24 : ln-l123 L-1/L-2 et KV-DROITS greffent app_state_ma_projektion (redéfinie par 130400) et passent après 120520 (sondes) — après, comme en Production   // droits-fuites B2 : greffe sur verlauf_seite / verlauf_zu_refs après H2 177600   // ZUG5 (04.11) : H2 177600 (verlauf_lesbare_domaenen) et S1 180000 (app_state_lesbar/schreibbar) redéfinissent après 120000, gardés sur sa forme   // 03.11 : 120200 (lese_form_cache) redéfinit kvl_quelle_sql/kvl_gemerkt_domaenen après 130300
const NACH_32 = ["20261030130", "20261103120000", "20261103120200", "20261103177600", "20261103180000", "20261106120500", "20261106120520", "20261106140300", "20261107192", "20261108100", "202611082099", "20261107132600", "20261107170100", "20261107135200", "20261109110100", "20261109110200", "20261109110400", "20261110110700", "20261110111100", "20261110112000", "20261111101000", "20261111102000", "20261111106000", "20261111106100", "20261111106200", "20261111106300", "20261111104000", "20261111104100", "20261111104200", "20261111306000", "20261111306100", "20261111309000", "20261111310000", "20261111400200", "20261111410000", "20261111421000", "20261111301000", "20261111303000", "20261111305000", "20261111308000", "20261111426000", "20261111423100", "20261111423110", "20261111423120", "20261111424000", "20261111426200", "20261111423130", "20261111425100", "20261111111", "20261111424010", "20261111304000", "20261111304100", "20261111304200", "20261111304300", "20261111421970", "20261111421980", "20261111428500", "20261111428510", "20261111428800", "20261111429500", "20261112431140"];   // p046 serveur (M2.reste-partiel, 12.11) : 431140 reprend les corps de 111100 (planbar_medizinisch) et de 20261105050000 (dok_ablauf_ma_soll) : elle les suit   // AUS-06 (M2.chef-serveur-2) : 429500 greffe app_state_lesbar sur le corps de S1 180000 (dans NACH_32) : elle la suit   // zéro EIN (M2.chef-serveur-2, 11.11) : 428500/428510 reprennent les corps de 111970 (app_state_spec_recht, app_state_eigen_ohne, app_state_eigen_lesen_ohne) : elles la suivent   // reste du 32 (M2.chef-serveur) : 424010 retire la policy posée par 424000 (dans NACH_32) : elle la suit   // train 29 : 112000 greffe ma_voraussetzung_offen sur le corps de 111100 ;   // train 28 (10.11) : 110700 (glocke_meldungen, corps de 110400) et 111100 (planbar_medizinisch, exemption Bahnarzt/Psycho) greffent après la 3.2, comme en Production ;   // audit-Business (Wilfrid 09.11) : G41 110100 et G25 110200 posent trg_05/trg_18b (110200 réaligne la sonde), G39 110400 greffe glocke_meldungen (corps de 140300) — après la 3.2, comme en Production   // admin-a3 (07.11) : 135200 greffe aktuelle_rollen sur le corps de 20261103120000 (perf), qui la remplacerait sinon — après, comme en Production   // train 24 (A.t24, décision A) : brett 132600 (app_state_ma_projektion) et glocke-droits 170100 (glocke_zurueckziehen) redéfinissent après la 3.2 ;   // t24 : ln-l123 L-1/L-2 et KV-DROITS greffent app_state_ma_projektion (redéfinie par 130400) et passent après 120520 (sondes) — après, comme en Production   // droits-fuites B2 : greffe sur verlauf_seite / verlauf_zu_refs après H2 177600   // ZUG5 (04.11) : H2 177600 (verlauf_lesbare_domaenen) et S1 180000 (app_state_lesbar/schreibbar) redéfinissent après 120000, gardés sur sa forme   // 03.11 : 120200 (lese_form_cache) redéfinit kvl_quelle_sql/kvl_gemerkt_domaenen après 130300
const NACH_32 = ["20261030130", "20261103120000", "20261103120200", "20261103177600", "20261103180000", "20261106120500", "20261106120520", "20261106140300", "20261107192", "20261108100", "202611082099", "20261107132600", "20261107170100", "20261107135200", "20261109110100", "20261109110200", "20261109110400", "20261110110700", "20261110111100", "20261110112000", "20261111101000", "20261111102000", "20261111106000", "20261111106100", "20261111106200", "20261111106300", "20261111104000", "20261111104100", "20261111104200", "20261111306000", "20261111306100", "20261111309000", "20261111310000", "20261111400200", "20261111410000", "20261111421000", "20261111301000", "20261111303000", "20261111305000", "20261111308000", "20261111426000", "20261111423100", "20261111423110", "20261111423120", "20261111424000", "20261111426200", "20261111423130", "20261111425100", "20261111111", "20261111424010", "20261111304000", "20261111304100", "20261111304200", "20261111304300", "20261111421970", "20261111421980", "20261111428500", "20261111428510", "20261111428800", "20261112431240"];   // zéro EIN (M2.chef-serveur-2, 11.11) : 428500/428510 reprennent les corps de 111970 (app_state_spec_recht, app_state_eigen_ohne, app_state_eigen_lesen_ohne) : elles la suivent   // reste du 32 (M2.chef-serveur) : 424010 retire la policy posée par 424000 (dans NACH_32) : elle la suit   // train 29 : 112000 greffe ma_voraussetzung_offen sur le corps de 111100 ;   // train 28 (10.11) : 110700 (glocke_meldungen, corps de 110400) et 111100 (planbar_medizinisch, exemption Bahnarzt/Psycho) greffent après la 3.2, comme en Production ;   // audit-Business (Wilfrid 09.11) : G41 110100 et G25 110200 posent trg_05/trg_18b (110200 réaligne la sonde), G39 110400 greffe glocke_meldungen (corps de 140300) — après la 3.2, comme en Production   // admin-a3 (07.11) : 135200 greffe aktuelle_rollen sur le corps de 20261103120000 (perf), qui la remplacerait sinon — après, comme en Production   // train 24 (A.t24, décision A) : brett 132600 (app_state_ma_projektion) et glocke-droits 170100 (glocke_zurueckziehen) redéfinissent après la 3.2 ;   // t24 : ln-l123 L-1/L-2 et KV-DROITS greffent app_state_ma_projektion (redéfinie par 130400) et passent après 120520 (sondes) — après, comme en Production   // droits-fuites B2 : greffe sur verlauf_seite / verlauf_zu_refs après H2 177600   // ZUG5 (04.11) : H2 177600 (verlauf_lesbare_domaenen) et S1 180000 (app_state_lesbar/schreibbar) redéfinissent après 120000, gardés sur sa forme   // 03.11 : 120200 (lese_form_cache) redéfinit kvl_quelle_sql/kvl_gemerkt_domaenen après 130300
const istNach = (f) => NACH_32.some((p) => f.startsWith(p));
NACH_32.push("20261111429930");   // 429930 greffe app_state_lesbar (corps de S1 180000, apres la 3.2) — apres, comme en Production ; ligne a part pour ne pas toucher la ligne NACH_32 que G10 429910 modifie
NACH_32.push("20261111429942");   // M2 zero-abschluss-oeffnen (12.11) : greffe app_state_journal_nur_anhaengen, posée par G41 110100 (dans NACH_32) — après, comme en Production
NACH_32.push("20261112431180");   // Anträge eigene (M2.reste-partiel, 12.11) : 431180 reprend le corps de app_state_spec_recht de 428500 : elle la suit

async function bauen(reihe) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of reihe) await spielen(db, f);
  await supabaseTischrechte(db);
  return db;
}
async function abdruck(db) {
  const schema = {};
  for (const { s, k, v } of (await db.query(MANIFEST_SQL)).rows) schema[`${s}:${k}`] = v;
  const register = {
    spiegel: (await db.query("select domaene, schluessel, praefix, funktion, paritaet, weitere_schluessel from public.kv_spiegel_quellen order by 1")).rows,
    lesen: (await db.query("select domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen order by 1")).rows,
    klassen: (await db.query("select tabelle, klasse, quelle_key from public.tabellen_klassen order by 1")).rows,
    ausloeser: (await db.query("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal order by 1")).rows,
  };
  return { schema, register };
}

let A, B;
beforeAll(async () => {
  const alle = migrationsListe();
  expect(alle.filter(istW4).map((f) => f.split("_")[0])).toEqual(W4_32);   // toutes sont là
  const dbA = await bauen(alle);
  A = await abdruck(dbA);
  await dbA.close();
  const dbB = await bauen([...alle.filter((f) => !istW4(f) && !istNach(f)), ...alle.filter(istW4), ...alle.filter(istW4), ...alle.filter(istNach)]);
  B = await abdruck(dbB);
  await dbB.close();
}, 600000);
afterAll(() => {});

describe("W4 · 3.1 puis 3.2 = l'ordre numérique", () => {
  it("des migrations 3.1 portent un numéro plus grand que les W4-3.2 (sinon ce banc ne prouverait rien)", () => {
    const spaeter = migrationsListe().filter((f) => !istW4(f) && f.split("_")[0] > W4_32[0]);
    expect(spaeter.length).toBeGreaterThan(0);
  });
  it("même catalogue", () => {
    const diff = [...new Set([...Object.keys(A.schema), ...Object.keys(B.schema)])]
      .filter((k) => A.schema[k] !== B.schema[k])
      .map((k) => ({ k, numerisch: A.schema[k] ?? null, r31_dann_r32: B.schema[k] ?? null }));
    expect(diff).toEqual([]);
  });
  it("mêmes registres et déclencheurs de l'app_state", () => {
    expect(B.register).toEqual(A.register);
  });
});
