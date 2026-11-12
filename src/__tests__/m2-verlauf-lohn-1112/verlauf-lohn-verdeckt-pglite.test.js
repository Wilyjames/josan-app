// =============================================================================
// M2 · 12.11.2026 — banc de la migration « verlauf-lohn-verdeckt » (décision du propriétaire) :
// dans le Verlauf, les entrées de PAIE ne sont lisibles que par qui a lohn.betraege_lesen.
// Monde : toutes les migrations + droits de PRODUCTION (audit-droits/_welt.js). Lignes INVENTÉES.
// Chemins mesurés, profil par profil (15 dispo + 2 MA) :
//   direkt = select sur event_log (RLS event_log_select)
//   seite  = verlauf_seite()            (SECURITY DEFINER, le chemin de l'app en mode 'tables')
//   refs   = verlauf_zu_refs(refs)      (SECURITY DEFINER)
//   richt  = verlauf_richtigstellungen() (SECURITY DEFINER)
// ROUGE sans la migration (fonctions absentes) ; VERT avec.
// AUS (Standard) = aucune ligne cachée par ce lot ; AN = la paie disparaît pour qui n'a pas
// lohn.betraege_lesen, et RIEN d'autre ne change.
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../audit-droits/_welt.js";

const MIT_BETRAEGEN = ["master", "chefin", "lohn"];         // administrator, geschaeftsfuehrung, lohn
// Les lignes posées : [schlüssel, est de paie ?, colonnes]
const ZEILEN = [
  ["v-lohn", true, { quelle_key: "verlauf", typ: "lohn.lohn_freigegeben", domaene: "lohn", aktion: "lohn_freigegeben", ref_text: "ma:zora-z", payload: { id: "v-lohn", details: { maId: "zora-z", betrag: 1234.5 } } }],
  ["v-satz", true, { quelle_key: "verlauf", typ: "lohn.grundlohn_geaendert", domaene: "lohn", aktion: "grundlohn_geaendert", ref_text: "ma:zora-z", payload: { id: "v-satz", details: { wert: 15 } } }],
  ["v-abschl", true, { quelle_key: "verlauf", typ: "monatsabschluss.geschlossen", domaene: "monatsabschluss", aktion: "lohn_monat_geschlossen", ref_text: "2026-10", payload: { id: "v-abschl", details: {} } }],
  ["v-roh", true, { quelle_key: "verlauf", typ: "app.x", domaene: "app", aktion: "lohn_konfig_geaendert", ref_text: "konfig", payload: { id: "v-roh", domaene_roh: "lohn", details: {} } }],
  ["v-richt-lohn", true, { quelle_key: "verlauf", typ: "lohn.eintrag_richtiggestellt", domaene: "lohn", aktion: "eintrag_richtiggestellt", ref_text: "ma:zora-z", payload: { id: "v-richt-lohn", details: { korrigierteAktion: "lohn_freigegeben" } } }],
  ["a-klaer", true, { typ: "lohn_klaerungsfaelle.insert", tabelle: "lohn_klaerungsfaelle", payload: { grund: "x" } }],
  ["a-ma", true, { typ: "monatsabschluesse.update", tabelle: "monatsabschluesse", payload: { alt: {}, neu: {} } }],
  ["a-buero", true, { typ: "buero_konditionen.update", tabelle: "buero_konditionen", payload: { alt: {}, neu: {} } }],
  ["a-kfz-lohn", true, { typ: "kraftstoff_lohnabzuege.insert", tabelle: "kraftstoff_lohnabzuege", payload: { betrag: 9 } }],
  ["v-plan", false, { quelle_key: "verlauf", typ: "plan.schicht_geaendert", domaene: "plan", aktion: "schicht_geaendert", ref_text: "ma:zora-z", payload: { id: "v-plan", details: { maId: "zora-z" } } }],
  ["v-zeit", false, { quelle_key: "verlauf", typ: "zeitbefund.zeitbefund_gemeldet", domaene: "zeitbefund", aktion: "zeitbefund_gemeldet", ref_text: "ma:zora-z", payload: { id: "v-zeit", details: {} } }],
  ["v-richt-plan", false, { quelle_key: "verlauf", typ: "plan.eintrag_richtiggestellt", domaene: "plan", aktion: "eintrag_richtiggestellt", ref_text: "ma:zora-z", payload: { id: "v-richt-plan", details: { korrigierteAktion: "schicht_geaendert" } } }],
  ["a-fz", false, { typ: "fahrzeuge.update", tabelle: "fahrzeuge", payload: { alt: {}, neu: {} } }],
  ["a-kfz", false, { typ: "kraftstoff_anfragen.insert", tabelle: "kraftstoff_anfragen", payload: { km: 3 } }],
];
const LOHN = new Set(ZEILEN.filter((z) => z[1]).map((z) => z[0]));

let db;
const ids = new Map();             // event_log.id → schlüssel
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => q(an
  ? `update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from'`);
const namen = (rows) => [...new Set(rows.map((r) => ids.get(String(r.i))).filter(Boolean))].sort();
const versuch = async (f) => { try { return await f(); } catch (e) { return `refus:${e.code || "?"}`; } };

async function lesen(wer) {
  return als(db, wer, async () => ({
    direkt: await versuch(async () => namen(await q(`select id i from public.event_log where id = any($1::bigint[])`, [[...ids.keys()]]))),
    seite: await versuch(async () => namen(await q(`select server_id i from public.verlauf_seite(null, null, null, null, null, null, 500)`))),
    refs: await versuch(async () => namen(await q(`select server_id i from public.verlauf_zu_refs(array['ma:zora-z', '2026-10', 'konfig'], 5000)`))),
    richt: await versuch(async () => namen(await q(`select server_id i from public.verlauf_richtigstellungen('eintrag_richtiggestellt', 5000, null)`))),
  }));
}
async function alleLesen() {
  const aus = {};
  for (const wer of Object.keys(KONTEN)) aus[wer] = await lesen(wer);
  return aus;
}
const ohneLohn = (x) => (Array.isArray(x) ? x.filter((n) => !LOHN.has(n)) : x);

describe("verlauf-lohn-verdeckt · la paie du Verlauf réservée à lohn.betraege_lesen", () => {
  let aus, an;
  beforeAll(async () => {
    db = await weltAufbauen();
    await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
    for (const [name, , z] of ZEILEN) {
      const cols = Object.keys(z);
      const r = await q(`insert into public.event_log (${cols.join(", ")}) values (${cols.map((c, i) => (c === "payload" ? `$${i + 1}::jsonb` : `$${i + 1}`)).join(", ")}) returning id`,
        cols.map((c) => (c === "payload" ? JSON.stringify(z[c]) : z[c])));
      ids.set(String(r[0].id), name);
    }
    await schalter(false);
    aus = await alleLesen();
    await schalter(true);
    an = await alleLesen();
    await schalter(false);
  }, 900000);

  it("① AUS (Standard) : aucune ligne n'est cachée par ce lot — TL et QM lisent encore la paie en direct (la fuite mesurée)", async () => {
    for (const wer of ["teamleiter", "qm"]) for (const n of LOHN) expect(aus[wer].direkt, `${wer} ${n}`).toContain(n);
    expect((await q(`select count(*)::int n from public.event_log l where id = any($1::bigint[])
      and public.verlauf_lohn_verdeckt(l.domaene, l.aktion, l.tabelle, l.payload)`, [[...ids.keys()]]))[0].n).toBe(0);
    expect(await lesen("teamleiter")).toEqual(aus.teamleiter);   // AUS relu après AN : identique
  });

  it("② AN : TL et QM ne lisent plus AUCUNE ligne de paie, par aucun chemin ; le reste est intact", () => {
    for (const wer of ["teamleiter", "qm"]) for (const weg of ["direkt", "seite", "refs", "richt"]) {
      const v = an[wer][weg];
      if (typeof v === "string") { expect(aus[wer][weg], `${wer} ${weg}`).toBe(v); continue; }
      expect(v.filter((n) => LOHN.has(n)), `${wer} ${weg}`).toEqual([]);
      expect(v, `${wer} ${weg} : le reste de l'historique`).toEqual(ohneLohn(aus[wer][weg]));
    }
  });

  it("③ AN : administrator, geschaeftsfuehrung et lohn lisent EXACTEMENT comme sous AUS (paie comprise)", () => {
    for (const wer of MIT_BETRAEGEN) expect(an[wer], wer).toEqual(aus[wer]);
    expect(aus.master.direkt.filter((n) => LOHN.has(n)).length).toBe(LOHN.size);
  });

  it("④ AN : chaque autre profil perd la paie et seulement la paie, sur chaque chemin", () => {
    for (const wer of Object.keys(KONTEN).filter((w) => !MIT_BETRAEGEN.includes(w))) {
      for (const weg of ["direkt", "seite", "refs", "richt"]) {
        expect(an[wer][weg], `${wer} ${weg}`).toEqual(ohneLohn(aus[wer][weg]));
      }
    }
  });

  it("⑤ les partitions à venir et les 4 RPC portent la clause ; la policy du parent et de chaque partition aussi", async () => {
    const pol = await q(`select tablename, qual from pg_policies where schemaname = 'public' and policyname = 'event_log_select'`);
    expect(pol.length).toBeGreaterThan(1);
    for (const p of pol) expect(p.qual, p.tablename).toContain("verlauf_lohn_verdeckt(domaene, aktion, tabelle, payload)");
    const def = (await q(`select pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure) d`))[0].d;
    expect(def).toContain("verlauf_lohn_verdeckt(domaene, aktion, tabelle, payload)");
    for (const f of ["verlauf_seite", "verlauf_zu_refs", "verlauf_richtigstellungen", "verlauf_nutzung"]) {
      const src = (await q(`select string_agg(prosrc, ' ') s from pg_proc where proname = $1`, [f]))[0].s;
      const lesungen = (src.match(/[lr]\.quelle_key = 'verlauf'/g) || []).length;
      const geschuetzt = (src.match(/[lr]\.quelle_key = 'verlauf' and not public\.verlauf_lohn_verdeckt\(/g) || []).length;
      expect(lesungen, f).toBeGreaterThan(0);
      expect(geschuetzt, f).toBe(lesungen);
    }
    await q(`select public.event_log_partition_anlegen(date '2031-01-01')`);
    const neu = await q(`select qual from pg_policies where tablename = 'event_log_2031_01' and policyname = 'event_log_select'`);
    expect(neu[0].qual).toContain("verlauf_lohn_verdeckt");
  });

  it("⑥ le prédicat : chaque ligne posée est classée comme prévu", async () => {
    const r = await q(`select id::text i, public.verlauf_lohn_zeile(domaene, aktion, tabelle, payload) z from public.event_log where id = any($1::bigint[])`, [[...ids.keys()]]);
    for (const x of r) expect(x.z, ids.get(x.i)).toBe(LOHN.has(ids.get(x.i)));
  });
});
