// =============================================================================
// M2 · 12.11.2026 — banc de 20261112431350 (verlauf-lohn-verdeckt, décision du propriétaire) :
// dans le Verlauf, les entrées de PAIE ne sont lisibles que par qui a lohn.betraege_lesen ; une
// session MA garde ses propres entrées ; tout le reste de l'historique est inchangé.
// Monde : toutes les migrations du tree + droits de PRODUCTION (audit-droits/_welt.js). Pour jouer
// « le 35 entier, puis 431350 » : AUDIT_DF_DIR=<dossier des 52 fichiers de FILE-35 v3 + 431220>.
// Chemins, profil par profil (15 dispo + 2 MA) :
//   direkt = select sur event_log (RLS) · seite = verlauf_seite() · refs = verlauf_zu_refs()
//   richt = verlauf_richtigstellungen() · nutzung = verlauf_nutzung(rôle) — les 4 RPC sont SECURITY DEFINER.
// ROUGE sans le correctif : VL_OHNE_431350=1 joue le même monde (le 35 entier) mais SAUTE seulement
// 20261112431350 ; anwenden() n'existe pas et ne fait rien ; les lectures AN = AUS. Rouges attendus,
// nommés : ① ③ ④ (TL, QM, EL lisent encore la paie) ⑥ ⑦ ⑧ ⑨ (Fixgehalt). ② et ⑤ restent verts (rien à changer).
// VERT avec 431350.
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../audit-droits/_welt.js";
import { ZEILEN, LOHN, REFS } from "./_zeilen.js";

const MIT_BETRAEGEN = ["master", "chefin", "lohn"];            // administrator, geschaeftsfuehrung, lohn
const MA = ["ma", "ma2"];
const ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lohn: "lohn", teamleiter: "teamleiter", qm: "qualitaetsmanagement" };
const OHNE = process.env.VL_OHNE_431350 === "1";
const MIGRATION = "20261112431350_m2_verlauf_lohn_verdeckt.sql";
const FN = ["event_log_partition_anlegen", "verlauf_seite", "verlauf_zu_refs", "verlauf_richtigstellungen", "verlauf_nutzung"];

let db;
let BRUT = false;
const ids = new Map();
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => q(an
  ? `update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from'`);
const anwenden = async () => (OHNE ? "sans 431350 : rien" : (await q(`select public.verlauf_lohn_maske_anwenden() r`))[0].r);
const namen = (rows) => [...new Set(rows.map((r) => ids.get(String(r.i))).filter(Boolean))].sort();
const versuch = async (f) => { try { return await f(); } catch (e) { return `refus:${e.code || "?"}`; } };
const bild = async () => ({
  fn: await q(`select p.proname n, md5(pg_get_functiondef(p.oid)) m from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.proname = any($1) order by 1, 2`, [FN]),
  pol: await q(`select tablename t, policyname n, permissive p, md5(coalesce(qual, '')) m from pg_policies
    where schemaname = 'public' and (tablename = 'event_log' or tablename like 'event_log\\_2%') order by 1, 2`),
});

async function lesen(wer) {
  return als(db, wer, async () => ({
    direkt: await versuch(async () => namen(await q(`select id i from public.event_log where id = any($1::bigint[])`, [[...ids.keys()]]))),
    seite: await versuch(async () => namen(await q(`select server_id i from public.verlauf_seite(null, null, null, null, null, null, 500)`))),
    refs: await versuch(async () => namen(await q(`select server_id i from public.verlauf_zu_refs($1::text[], 5000)`, [REFS]))),
    richt: await versuch(async () => namen(await q(`select server_id i from public.verlauf_richtigstellungen('eintrag_richtiggestellt', 5000, null)`))),
    // 20261112431200 (W1, dans le 35) : verlauf_seite_brut APPELLE verlauf_seite ; absente sans le 35.
    brut: BRUT ? await versuch(async () => namen(await q(`select server_id i from public.verlauf_seite_brut(null, null, null, null, null, null, 500)`))) : "absente",
    nutzung: ROLLE[wer] ? await versuch(async () => (await q(`select public.verlauf_nutzung($1, null, null)::text r`, [ROLLE[wer]]))[0].r) : null,
  }));
}
async function alleLesen() {
  const aus = {};
  for (const wer of Object.keys(KONTEN)) aus[wer] = await lesen(wer);
  return aus;
}
const WEGE = ["direkt", "seite", "refs", "richt", "brut"];
const ohneLohn = (x) => (Array.isArray(x) ? x.filter((n) => !LOHN.has(n)) : x);

describe("431350 · la paie du Verlauf réservée à lohn.betraege_lesen", () => {
  let bildVorher, ersteAnwendung, aus, an, anErgebnis, zurueckErgebnis, bildZurueck, zurueck;
  beforeAll(async () => {
    db = await weltAufbauen({ ohne: OHNE ? [MIGRATION] : [] });
    BRUT = (await q(`select to_regprocedure('public.verlauf_seite_brut(text,timestamptz,timestamptz,text,timestamptz,bigint,integer)') is not null b`))[0].b;
    await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
    for (const [name, , z] of ZEILEN) {
      const cols = Object.keys(z);
      const r = await q(`insert into public.event_log (${cols.join(", ")}) values (${cols.map((c, i) => (c === "payload" ? `$${i + 1}::jsonb` : `$${i + 1}`)).join(", ")}) returning id`,
        cols.map((c) => (c === "payload" ? JSON.stringify(z[c]) : z[c])));
      ids.set(String(r[0].id), name);
    }
    await schalter(false);
    bildVorher = await bild();
    ersteAnwendung = await anwenden();
    aus = await alleLesen();
    await schalter(true);
    anErgebnis = await anwenden();
    an = await alleLesen();
    await schalter(false);
    zurueckErgebnis = await anwenden();
    bildZurueck = await bild();
    zurueck = await alleLesen();
  }, 900000);

  it("① AUS (Standard) : la migration ne change aucun objet existant — anwenden() ne pose rien, aucune policy event_log_lohn, aucun corps greffé", async () => {
    expect(ersteAnwendung).toBe("aus : ");
    expect(bildVorher.pol.filter((p) => p.n === "event_log_lohn")).toEqual([]);
    for (const f of FN) {
      const src = (await q(`select string_agg(prosrc, ' ') s from pg_proc where proname = $1`, [f]))[0].s;
      expect(src, f).not.toContain("verlauf_lohn");
    }
  });

  it("② AN : administrator, geschaeftsfuehrung et lohn lisent EXACTEMENT comme sous AUS, paie comprise", () => {
    for (const wer of MIT_BETRAEGEN) expect(an[wer], wer).toEqual(aus[wer]);
    expect(aus.master.direkt.filter((n) => LOHN.has(n)).length).toBeGreaterThan(0);
  });

  it("③ AN : chaque autre rôle dispo perd la paie, et SEULEMENT la paie, sur chaque chemin", () => {
    for (const wer of Object.keys(KONTEN).filter((w) => !MIT_BETRAEGEN.includes(w) && !MA.includes(w))) {
      for (const weg of WEGE) {
        if (typeof aus[wer][weg] === "string") { expect(an[wer][weg], `${wer} ${weg}`).toBe(aus[wer][weg]); continue; }
        expect(an[wer][weg].filter((n) => LOHN.has(n)), `${wer} ${weg} : paie`).toEqual([]);
        expect(an[wer][weg], `${wer} ${weg} : hors paie, à l'identique`).toEqual(ohneLohn(aus[wer][weg]));
      }
    }
  });

  it("④ AN : TL et QM (la fuite mesurée en prod) lisaient la paie sous AUS et ne la lisent plus ; EL non plus par les RPC", () => {
    // n°1001 (22.11) : baseline = export prod du 22.11 (+71/−4 vs 03.11) : [einsatzleiter, lohn.select] fait partie
    // des 4 retraits (G40 posée en prod) — l'EL ne lit plus la paie, ni sous AUS ni sous AN (au 03.11 : > 0 sous AUS).
    expect(aus.einsatzleiter.seite.filter((n) => LOHN.has(n)).length, "einsatzleiter seite AUS").toBe(0);
    for (const weg of WEGE) if (Array.isArray(an.einsatzleiter[weg])) expect(an.einsatzleiter[weg].filter((n) => LOHN.has(n)), `einsatzleiter ${weg}`).toEqual([]);
    for (const wer of ["teamleiter", "qm"]) {
      expect(aus[wer].direkt.filter((n) => LOHN.has(n)).length, wer).toBeGreaterThan(0);
      for (const weg of WEGE) if (Array.isArray(an[wer][weg])) expect(an[wer][weg].filter((n) => LOHN.has(n)), `${wer} ${weg}`).toEqual([]);
      expect(an[wer].nutzung, `${wer} nutzung`).not.toBeNull();
    }
  });

  it("⑤ une session MA voit ses propres entrées comme avant (paie comprise), sous AUS et AN", () => {
    for (const wer of MA) expect(an[wer], wer).toEqual(aus[wer]);
    expect(aus.ma.seite).toContain("v-eigen-lohn");
    expect(aus.ma.seite).not.toContain("v-buero-kond");
  });

  it("⑥ RETOUR : interrupteur retiré puis anwenden() — corps et policies identiques, octet pour octet ; lectures identiques à AUS", () => {
    expect(anErgebnis.startsWith("an : +policy event_log")).toBe(true);
    for (const f of FN) expect(anErgebnis, f).toContain("+" + f);
    expect(zurueckErgebnis.startsWith("aus : -policy event_log")).toBe(true);
    expect(bildZurueck).toEqual(bildVorher);
    expect(zurueck).toEqual(aus);
  });

  it("⑦ AN : une partition créée plus tard porte la policy ; anwenden() deux fois = une seule greffe", async () => {
    await schalter(true);
    await anwenden();
    expect(await anwenden()).toBe("an : ");
    await q(`select public.event_log_partition_anlegen(date '2031-01-01')`);
    const p = await q(`select permissive from pg_policies where tablename = 'event_log_2031_01' and policyname = 'event_log_lohn'`);
    expect(p).toEqual([{ permissive: "RESTRICTIVE" }]);
    const src = (await q(`select prosrc s from pg_proc where proname = 'verlauf_seite'`))[0].s;
    expect((src.match(/verlauf_lohn_frei/g) || []).length).toBe((src.match(/[lr]\.quelle_key = 'verlauf'/g) || []).length);
    await schalter(false);
    await anwenden();
    const bildEnde = await bild();
    expect(bildEnde.fn).toEqual(bildVorher.fn);
    expect(bildEnde.pol.filter((x) => x.n === "event_log_lohn")).toEqual([]);
  });

  it("⑧ le prédicat : chaque ligne posée est classée comme prévu (faux positifs nommés exclus)", async () => {
    const r = await q(`select id::text i, public.verlauf_lohn_zeile(typ, domaene, tabelle, ref_text) z from public.event_log where id = any($1::bigint[])`, [[...ids.keys()]]);
    for (const x of r) expect(x.z, ids.get(x.i)).toBe(LOHN.has(ids.get(x.i)));
  });

  it("⑨ G10 / Fixgehalt : sous AN, AUCUNE ligne qui montre un Fixgehalt n'est lisible sans lohn.betraege_lesen ; admin et GF la lisent", () => {
    const fix = new Set(ZEILEN.filter(([, , z]) => JSON.stringify(z).includes("fixgehalt")).map((z) => z[0]));
    expect([...fix].sort()).toEqual(["a-buero-kond", "v-buero-kond"]);
    const sichtbar = new Set();
    for (const wer of Object.keys(KONTEN).filter((w) => !MIT_BETRAEGEN.includes(w))) for (const weg of WEGE) {
      if (Array.isArray(an[wer][weg])) for (const n of an[wer][weg]) if (fix.has(n)) sichtbar.add(`${wer}:${weg}:${n}`);
    }
    expect([...sichtbar]).toEqual([]);
    for (const wer of ["teamleiter", "qm"]) {                 // l'audit buero_konditionen : en direct sous AUS, plus sous AN
      expect(aus[wer].direkt, wer).toContain("a-buero-kond");
      expect(an[wer].direkt, wer).not.toContain("a-buero-kond");
    }
    for (const weg of WEGE) if (Array.isArray(an.einsatzleiter[weg])) expect(an.einsatzleiter[weg], `einsatzleiter ${weg}`).not.toContain("v-buero-kond");
    for (const wer of ["master", "chefin"]) expect(an[wer].direkt, wer).toEqual(expect.arrayContaining(["a-buero-kond", "v-buero-kond"]));
    expect(an.lohn.seite).toContain("v-buero-kond");          // lohn : par les RPC (pas de verlauf.select en direct)
  });
});
