// ============================================================
//  LOT H2 Folge (03.11.2026) — Migration 20261103177600 :
//  verlauf_richtigstellungen / verlauf_zu_refs über den Lese-Index für Konten
//  ohne verlauf.alle_lesen, verlauf_lesbare_domaenen() in einem Zug.
//  ALT == NEU, Zeile für Zeile :
//   ① 16 Rollen + Mitarbeiter + Mitarbeiter mit langem Namen + ohne Profil +
//     Mehrfachrollen (droles) + inaktives Profil : verlauf_lesbare_domaenen() ;
//     verlauf_richtigstellungen (Vorgabe, p_ziele, andere Aktion, leere Aktion,
//     p_limit 3/null/9999) ; verlauf_zu_refs (Bezüge, "entscheidung",
//     Leerzeichen, unbekannt, p_limit) ;
//   ② dasselbe, wenn drei Rollen verlauf.alle_lesen fehlt (ROLLBACK) ;
//   ③ der Mitarbeiter liest beide Türen über event_log_verlauf_lese_idx ; Zeit ;
//   ④ Mutationen : Domänen ohne Rollenfilter, zu_refs ohne 'r:', richtigstellungen ohne 'n:' → ROT ;
//   ⑤ Rechte, Signaturen, role_permissions unverändert ; zweimal = einmal ; Garde.
//  ALT = die Fassungen VOR der Migration, unter anderem Namen behalten (die
//  alten Türen rufen dabei die alte Domänen-Funktion). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { h2Welt, als as alsIn, SUB, KONTEN, N } from "./_h2-welt.js";

const MIGRATION = "20261103177600_h2_verlauf_tueren_und_domaenen.sql";
const RICHT = "public.verlauf_richtigstellungen(text, integer, text[])";
const REFS = "public.verlauf_zu_refs(text[], integer)";
const DOMF = "public.verlauf_lesbare_domaenen()";
SUB.mehrfach = "00000000-0000-4000-8000-0000000a2050";
SUB.mehrfach2 = "00000000-0000-4000-8000-0000000a2051";
SUB.inaktiv = "00000000-0000-4000-8000-0000000a2052";
const ALLE = [...KONTEN, "mehrfach", "mehrfach2", "inaktiv"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = (wer, fn) => alsIn(db, wer, fn);
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.message; } };
const rp = async () => (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
const flach = (z) => JSON.stringify(z);

const R_FAELLE = [
  ["Vorgabe", "select * from public.FN()"],
  ["p_ziele", "select * from public.FN(p_ziele => array['h2-5', 'h2-503', 'h2-1006', 'ev-1', 'gibt-es-nicht'])"],
  ["andere Aktion", "select * from public.FN(p_aktion => 'buero_kondition')"],
  ["leere Aktion", "select * from public.FN(p_aktion => '  ')"],
  ["limit 3", "select * from public.FN(p_limit => 3)"],
  ["limit null", "select * from public.FN(p_limit => null)"],
  ["limit 9999", "select * from public.FN(p_aktion => 'h2_test', p_limit => 9999)"],
];
const Z_FAELLE = [
  ["eigene", "select * from public.FN(array['ma:ma-h2', 'ma-h2', 'ma:ma-lang'])"],
  ["fremde", "select * from public.FN(array['ref-3', 'ref-7', 'ma:4'])"],
  ["entscheidung", "select * from public.FN(array['ent-1', 'ent-3'])"],
  ["gemischt + Leerzeichen", "select * from public.FN(array[' ref-5', 'ref-5', 'ent-0', 'ma:ma-h2', 'unbekannt'])"],
  ["limit 2", "select * from public.FN(array['ref-1', 'ref-2', 'ma:ma-h2'], 2)"],
  ["leer", "select * from public.FN(array[]::text[])"],
];

async function vergleichen(wer, rot, zaehl) {
  await als(wer, async () => {
    const dA = (await q("select public.h2_alt_dom() d"))[0].d;
    const dN = (await q("select public.verlauf_lesbare_domaenen() d"))[0].d;
    if (flach(dA) !== flach(dN)) rot.push(`${wer} · domaenen : alt ${flach(dA)} neu ${flach(dN)}`);
    zaehl.dom = (zaehl.dom || 0) + dN.length;
    for (const [n, s] of R_FAELLE) {
      const a = await q(s.replace("FN", "h2_alt_richt")); const b = await q(s.replace("FN", "verlauf_richtigstellungen"));
      if (flach(a) !== flach(b)) rot.push(`${wer} · richt · ${n} : alt ${a.length} neu ${b.length}`);
      zaehl[wer + ":richt"] = (zaehl[wer + ":richt"] || 0) + b.length;
    }
    for (const [n, s] of Z_FAELLE) {
      const a = await q(s.replace("FN", "h2_alt_zu_refs")); const b = await q(s.replace("FN", "verlauf_zu_refs"));
      if (flach(a) !== flach(b)) rot.push(`${wer} · zu_refs · ${n} : alt ${a.length} neu ${b.length}`);
      zaehl[wer + ":refs"] = (zaehl[wer + ":refs"] || 0) + b.length;
    }
  });
}

let rpVorher;
beforeAll(async () => {
  db = await h2Welt([MIGRATION]);
  await db.query(`insert into auth.users (id, email) values ($1, 'mehrfach.h2@test'), ($2, 'mehrfach2.h2@test'), ($3, 'inaktiv.h2@test') on conflict do nothing`,
    [SUB.mehrfach, SUB.mehrfach2, SUB.inaktiv]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv) values
      ($1, 'mehrfach.h2@test', 'disposition', 'lnb', array['lnb', 'kraftstoff'], true),
      ($2, 'mehrfach2.h2@test', 'disposition', 'einsatzleiter', array['einsatzleiter', 'material', 'qm'], true),
      ($3, 'inaktiv.h2@test', 'disposition', 'lohn', array['lohn'], false)`, [SUB.mehrfach, SUB.mehrfach2, SUB.inaktiv]);
  // ALT : die Fassungen vor der Migration ; die alten Türen rufen die alte Domänen-Funktion.
  for (const [sig, alt] of [[DOMF, "h2_alt_dom"], [RICHT, "h2_alt_richt"], [REFS, "h2_alt_zu_refs"]]) {
    const d = (await q(`select pg_get_functiondef('${sig}'::regprocedure) d`))[0].d;
    await db.exec(d.replace(/public\.verlauf_(lesbare_domaenen|richtigstellungen|zu_refs)\(/, `public.${alt}(`)
      .replace(/public\.verlauf_lesbare_domaenen\(\)/g, "public.h2_alt_dom()"));
  }
  await spielen(db, MIGRATION);
  await db.exec("analyze public.event_log");
  rpVorher = await rp();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("H2 Folge · Türen des Verlaufs und Menü-Domänen", () => {
  it("① alle Konten : Domänen, verlauf_richtigstellungen, verlauf_zu_refs ALT == NEU", async () => {
    const rot = []; const z = {};
    for (const w of ALLE) await vergleichen(w, rot, z);
    expect(rot, "Abweichungen").toEqual([]);
    expect((await q("select prosrc like '%h2_verlauf_tueren%' x from pg_proc where oid = $1::regprocedure", [DOMF]))[0].x,
      "die Domänen-Funktion ist die neue (authorize = Prod-Fassung)").toBe(true);
    expect(z.dom, "Domänen werden gesehen").toBeGreaterThan(50);
    expect(z["administrator:richt"]).toBeGreaterThan(z["mitarbeiter:richt"]);
    expect(z["mitarbeiter:richt"], "der Mitarbeiter sieht eigene Richtigstellungen").toBeGreaterThan(0);
    expect(z["mitarbeiter:refs"], "… und eigene Bezüge").toBeGreaterThan(0);
    expect(z["administrator:refs"]).toBeGreaterThan(z["mitarbeiter:refs"]);
  }, 900000);

  it("② ohne verlauf.alle_lesen (nur Domänen-Regel, ROLLBACK) : ALT == NEU", async () => {
    const rot = []; const z = {};
    for (const r of ["kraftstoff", "materialwirtschaft", "lohn"]) {
      await db.exec("begin");
      try {
        await db.query("delete from public.role_permissions where rolle::text = $1 and permission = 'verlauf.alle_lesen'", [ROLLE_ZU_DROLE[r] || r]);
        await vergleichen(r, rot, z);
      } finally { await db.exec("rollback"); }
    }
    expect(rot).toEqual([]);
    expect(z["lohn:refs"] + z["lohn:richt"], "die Domänen-Regel zeigt Zeilen").toBeGreaterThan(0);
    expect(await rp()).toBe(rpVorher);
  }, 900000);

  it("③ der Mitarbeiter liest beide Türen über event_log_verlauf_lese_idx ; Zeit", async () => {
    const scans = async () => Number((await q("select coalesce(sum(s.idx_scan), 0) n from pg_inherits h join pg_stat_user_indexes s on s.indexrelid = h.inhrelid where h.inhparent = 'public.event_log_verlauf_lese_idx'::regclass"))[0].n);
    const zeit = async (sql) => { const t = performance.now(); for (let i = 0; i < 5; i++) await q(sql); return (performance.now() - t) / 5; };
    const t = {};
    for (const [n, alt, neu] of [["richt", "select * from public.h2_alt_richt()", "select * from public.verlauf_richtigstellungen()"],
      ["zu_refs", "select * from public.h2_alt_zu_refs(array['ma:ma-h2', 'ref-3', 'ent-1'])", "select * from public.verlauf_zu_refs(array['ma:ma-h2', 'ref-3', 'ent-1'])"],
      ["domaenen", "select public.h2_alt_dom()", "select public.verlauf_lesbare_domaenen()"]]) {
      const vor = await scans();
      t[n] = await als("mitarbeiter", async () => ({ alt: await zeit(alt), neu: await zeit(neu) }));
      await q("select pg_stat_force_next_flush()").catch(() => null);
      t[n].scans = (await scans()) - vor;
    }
    console.log(`H2 Folge PGlite (${N} Zeilen) Mitarbeiter : ` + Object.entries(t).map(([n, v]) => `${n} ALT ${v.alt.toFixed(1)} ms · NEU ${v.neu.toFixed(1)} ms · idx_scan +${v.scans}`).join(" ; "));
    expect(t.richt.scans, "verlauf_richtigstellungen benutzt den Index").toBeGreaterThan(0);
    expect(t.zu_refs.scans, "verlauf_zu_refs benutzt den Index").toBeGreaterThan(0);
    expect(t.richt.neu).toBeLessThan(t.richt.alt);
    expect(t.domaenen.neu).toBeLessThan(t.domaenen.alt);
  }, 300000);

  it("④ Mutationen : Domänen ohne Rollenfilter, zu_refs ohne 'r:', richtigstellungen ohne 'n:' → ROT", async () => {
    for (const [sig, von, nach, wer] of [
      [DOMF, "rp.rolle = any (v_r)", "true", "mitarbeiter"],
      [REFS, "array(select 'r:' || left(r, 200) from unnest(v_refs) r)", "array[]::text[]", "mitarbeiter"],
      [RICHT, "|| ('n:' || left(v_name, 200)), null);", "|| ('n:' || left(v_name, 200) || '#'), null);", "mitarbeiter"]]) {
      const d = (await q(`select pg_get_functiondef('${sig}'::regprocedure) d`))[0].d;
      expect(d, sig).toContain(von);
      await db.exec("begin");
      try {
        await db.exec(d.replace(von, nach));
        const rot = []; await vergleichen(wer, rot, {});
        expect(rot.length, `Mutation in ${sig} muss auffallen`).toBeGreaterThan(0);
      } finally { await db.exec("rollback"); }
    }
  }, 600000);

  it("⑤ Rechte und Signaturen unverändert ; zweimal gespielt = einmal ; Garde", async () => {
    for (const sig of [RICHT, REFS, DOMF]) {
      const f = (await q(`select p.prosecdef, p.provolatile, p.proconfig c from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
      expect(f.prosecdef, sig).toBe(true);
      expect(f.provolatile, sig).toBe("s");
      expect(String(f.c)).toMatch(/search_path=public, pg_temp/);
      const recht = async (rolle) => (await q(`select has_function_privilege('${rolle}', '${sig}', 'execute') x`))[0].x;
      expect(await recht("authenticated")).toBe(true);
      expect(await recht("service_role")).toBe(true);
      expect(await recht("anon")).toBe(false);
    }
    expect(await fehler(() => q("select * from public.verlauf_richtigstellungen()"))).toBe("42501");
    expect(await fehler(() => q("select * from public.verlauf_zu_refs(array['x'])"))).toBe("42501");
    const md5 = async () => (await q(`select md5(string_agg(prosrc, '|' order by proname)) m from pg_proc where proname in ('verlauf_richtigstellungen', 'verlauf_zu_refs', 'verlauf_lesbare_domaenen')`))[0].m;
    const m1 = await md5();
    await spielen(db, MIGRATION);
    expect(await md5()).toBe(m1);
    expect(await rp()).toBe(rpVorher);
    await db.exec("begin");
    try {
      const d = (await q(`select pg_get_functiondef('${REFS}'::regprocedure) d`))[0].d;
      await db.exec(d.replace(/h2_verlauf_tueren/g, "fremd"));
      expect(await fehler(() => spielen(db, MIGRATION))).toMatch(/nicht die erwartete Fassung/);
    } finally { await db.exec("rollback"); }
  }, 300000);
});
