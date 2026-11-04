// ============================================================
//  LOT H2 (03.11.2026) — verlauf_seite / verlauf_nutzung finden die Zeilen
//  eines Kontos ohne verlauf.alle_lesen über event_log_verlauf_lese_idx
//  (Migration 20261103177500). ALT == NEU, Zeile für Zeile :
//   ① 16 Rollen + Mitarbeiter (Name, Ids, Bezug) + Mitarbeiter mit 250-Zeichen-
//     Namen (Kürzung des Index) + Konto ohne Profil : verlauf_seite — alle Seiten
//     (Cursor p_vor_am/p_vor_id, 500 und 37), Fenster p_von/p_bis, p_domaene
//     (auch domaene_roh), p_ref, p_limit null/0/1000 — und verlauf_nutzung
//     (jede Rolle, mit Leerzeichen, leer ; p_von ; p_ohne_ids) ;
//   ② dasselbe, wenn drei Rollen verlauf.alle_lesen fehlt (nur Domänen-Regel ;
//     in einer Transaktion, ROLLBACK) ;
//   ③ der Plan des Mitarbeiters benutzt den Index ; ALT/NEU-Zeit ;
//   ④ Mutation : ohne die 'n:'-Schlüssel (Name) wird die Bank ROT ;
//   ⑤ Rechte, Signaturen, role_permissions unverändert ; zweimal gespielt = einmal ;
//     die Garde bricht bei fremder Fassung ab.
//  ALT = die Funktionen VOR der Migration, unter anderem Namen behalten.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { h2Welt, als as alsIn, ROLLEN, SUB, KONTEN, DOM, N } from "./_h2-welt.js";

const MIGRATION = "20261103177500_h2_verlauf_lese_index.sql";
const FOLGE = "20261103177600_h2_verlauf_tueren_und_domaenen.sql";   // braucht 177500 : hier nicht gespielt
const SEITE = "public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)";
const NUTZ = "public.verlauf_nutzung(text, timestamptz, text[])";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = (wer, fn) => alsIn(db, wer, fn);
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.message; } };
const rp = async () => (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
const T = (d) => new Date(Date.now() - d * 86400000).toISOString();

/** Alle Seiten (Cursor wie der Client) einer Funktion fn ∈ {verlauf_seite, h2_alt_seite}. */
async function seiten(fn, args, limit, max = 1e9) {
  const aus = []; let vorAm = null; let vorId = null;
  for (let s = 0; s < max; s++) {
    const z = await q(`select * from public.${fn}(p_domaene => $1, p_von => $2, p_bis => $3, p_ref => $4, p_vor_am => $5, p_vor_id => $6, p_limit => $7)`,
      [args.domaene ?? null, args.von ?? null, args.bis ?? null, args.ref ?? null, vorAm, vorId, limit]);
    aus.push(...z.map((r) => JSON.stringify(r)));
    if (z.length < (limit ?? 200) || limit === 0 || limit == null) return aus;
    vorAm = z[z.length - 1].ts; vorId = z[z.length - 1].server_id;
  }
  return aus;
}
const FAELLE = [
  { name: "alle Seiten 500", a: {}, l: 500 },
  { name: "14 Tage, Seiten 37", a: { von: T(14) }, l: 37, max: 6 },
  { name: "Fenster 9..3 Tage", a: { von: T(9), bis: T(3) }, l: 500 },
  ...DOM.map((d) => ({ name: `Domäne ${d}`, a: { domaene: d }, l: 500 })),
  { name: "domaene_roh", a: { domaene: "roh-plan" }, l: 500 },
  { name: "ref ma:ma-h2", a: { ref: "ma:ma-h2" }, l: 500 },
  { name: "ref ref-3", a: { ref: "ref-3" }, l: 500 },
  { name: "limit null", a: {}, l: null, max: 1 },
  { name: "limit 0", a: {}, l: 0, max: 1 },
  { name: "limit 1000", a: { von: T(2) }, l: 1000, max: 1 },
];
const NUTZ_ROLLEN = [...ROLLEN, " mitarbeiter ", "nur-domaene", ""];

async function vergleichen(wer, rot, zaehl) {
  await als(wer, async () => {
    for (const f of FAELLE) {
      const alt = await seiten("h2_alt_seite", f.a, f.l, f.max);
      const neu = await seiten("verlauf_seite", f.a, f.l, f.max);
      zaehl.push(neu.length);
      if (JSON.stringify(alt) !== JSON.stringify(neu)) rot.push(`${wer} · seite · ${f.name} : alt ${alt.length} neu ${neu.length}`);
    }
    const ids = (await q("select id from public.verlauf_seite(p_von => $1, p_limit => 500)", [T(14)])).map((z) => z.id).filter((_, i) => i % 3 === 0);
    for (const p of NUTZ_ROLLEN) {
      for (const [von, ohne] of [[null, null], [T(14), null], [T(14), ids]]) {
        const a = (await q("select public.h2_alt_nutzung($1, $2, $3::text[]) j", [p, von, ohne]))[0].j;
        const n = (await q("select public.verlauf_nutzung($1, $2, $3::text[]) j", [p, von, ohne]))[0].j;
        const s = (o) => JSON.stringify(Object.entries(o || {}).sort());
        if (s(a) !== s(n)) rot.push(`${wer} · nutzung · '${p}' ${von ? "14T" : "∞"} ${ohne ? "ohne" : ""} : alt ${s(a)} neu ${s(n)}`);
      }
    }
  });
}

let rpVorher;
beforeAll(async () => {
  db = await h2Welt([MIGRATION, FOLGE]);
  // Alte Fassungen unter anderem Namen behalten (ALT).
  for (const [sig, alt] of [[SEITE, "h2_alt_seite"], [NUTZ, "h2_alt_nutzung"]]) {
    const d = (await q(`select pg_get_functiondef('${sig}'::regprocedure) d`))[0].d;
    await db.exec(d.replace(/public\.verlauf_(seite|nutzung)\(/, `public.${alt}(`));
  }
  await spielen(db, MIGRATION);
  await db.exec("analyze public.event_log");
  rpVorher = await rp();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("H2 · verlauf_seite / verlauf_nutzung über den Lese-Index", () => {
  it("① 16 Rollen + Mitarbeiter (lang) + ohne Profil : ALT == NEU (Seiten, Cursor, Filter ; Nutzung)", async () => {
    const rot = []; const z = {};
    for (const w of KONTEN) { const zz = []; await vergleichen(w, rot, zz); z[w] = zz[0]; }
    expect(rot, "Abweichungen").toEqual([]);
    expect(z.administrator, "der Admin sieht viel").toBeGreaterThan(5000);
    expect(z.mitarbeiter, "der Mitarbeiter sieht seine Zeilen").toBeGreaterThan(20);
    expect(z.mitarbeiter, "… und nur sie").toBeLessThan(400);
    expect(z.ma_lang, "langer Name : Zeilen über Akteur/Bezug/Name").toBeGreaterThan(5);
    expect(z.ohne_profil, "ohne Profil : nur eigene Einträge").toBeGreaterThan(0);
  }, 900000);

  it("② ohne verlauf.alle_lesen (nur Domänen-Regel, ROLLBACK) : ALT == NEU", async () => {
    const rot = []; const z = [];
    for (const r of ["kraftstoff", "materialwirtschaft", "lohn"]) {
      await db.exec("begin");
      try {
        await db.query("delete from public.role_permissions where rolle::text = $1 and permission = 'verlauf.alle_lesen'", [ROLLE_ZU_DROLE[r] || r]);
        await vergleichen(r, rot, z);
      } finally { await db.exec("rollback"); }
    }
    expect(rot).toEqual([]);
    expect(z.some((n) => n > 50), "die Domänen-Regel zeigt Zeilen").toBe(true);
    expect(await rp()).toBe(rpVorher);
  }, 900000);

  it("③ der Mitarbeiter liest über event_log_verlauf_lese_idx ; ALT/NEU-Zeit", async () => {
    const vor = Number((await q("select coalesce(sum(s.idx_scan), 0) n from pg_inherits h join pg_stat_user_indexes s on s.indexrelid = h.inhrelid where h.inhparent = 'public.event_log_verlauf_lese_idx'::regclass"))[0].n);
    const zeit = async (fn) => { const t = performance.now(); for (let i = 0; i < 5; i++) await q(`select * from public.${fn}(p_von => $1, p_limit => 500)`, [T(14)]); return (performance.now() - t) / 5; };
    const { alt, neu } = await als("mitarbeiter", async () => ({ alt: await zeit("h2_alt_seite"), neu: await zeit("verlauf_seite") }));
    await q("select pg_stat_force_next_flush()").catch(() => null);
    const nach = Number((await q("select coalesce(sum(s.idx_scan), 0) n from pg_inherits h join pg_stat_user_indexes s on s.indexrelid = h.inhrelid where h.inhparent = 'public.event_log_verlauf_lese_idx'::regclass"))[0].n);
    // Plan des NEU-Zweigs mit den Werten des Mitarbeiters.
    const plan = JSON.stringify((await q(`explain (format json) select l.id from public.event_log l
       where l.quelle_key = 'verlauf' and public.verlauf_lese_schluessel(l.payload, l.domaene, l.akteur, l.ref_text) && array['a:${SUB.mitarbeiter}', 'r:ma-h2', 'i:ma-h2', 'n:hans h2-bank']
         and l.am >= now() - interval '14 days' order by l.am desc, l.id desc limit 500`))[0]);
    console.log(`H2 PGlite (${N} Zeilen) verlauf_seite Mitarbeiter 14 Tage : ALT ${alt.toFixed(1)} ms · NEU ${neu.toFixed(1)} ms ; idx_scan +${nach - vor}`);
    expect(plan).toMatch(/Bitmap Index Scan/);
    expect(plan).toMatch(/verlauf_lese_schluessel_idx/);
    expect(nach - vor, "die Funktion benutzt den Index").toBeGreaterThan(0);
    expect(neu).toBeLessThan(alt);
  }, 300000);

  it("④ Mutation : ohne die Namens-Schlüssel ('n:') wird die Bank ROT", async () => {
    const d = (await q(`select pg_get_functiondef('${SEITE}'::regprocedure) d`))[0].d;
    expect(d).toContain("|| ('n:' || left(v_name, 200)), null);");
    await db.exec("begin");
    try {
      await db.exec(d.replace("|| ('n:' || left(v_name, 200)), null);", "|| ('n:' || left(v_name, 200) || '#'), null);"));
      const rot = [];
      await als("mitarbeiter", async () => {
        const alt = await seiten("h2_alt_seite", {}, 500);
        const neu = await seiten("verlauf_seite", {}, 500);
        if (JSON.stringify(alt) !== JSON.stringify(neu)) rot.push(`alt ${alt.length} neu ${neu.length}`);
      });
      expect(rot.length, "die Mutation muss auffallen").toBe(1);
    } finally { await db.exec("rollback"); }
  }, 300000);

  it("⑤ Rechte und Signaturen unverändert ; zweimal gespielt = einmal ; Garde", async () => {
    for (const sig of [SEITE, NUTZ]) {
      const f = (await q(`select p.prosecdef, p.provolatile, p.proconfig c from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
      expect(f.prosecdef).toBe(true);
      expect(f.provolatile).toBe("s");
      expect(String(f.c)).toMatch(/search_path=public, pg_temp/);
      const recht = async (rolle) => (await q(`select has_function_privilege('${rolle}', '${sig}', 'execute') x`))[0].x;
      expect(await recht("authenticated")).toBe(true);
      expect(await recht("service_role")).toBe(true);
      expect(await recht("anon")).toBe(false);
    }
    const k = "public.verlauf_lese_schluessel(jsonb, text, uuid, text)";
    expect((await q(`select has_function_privilege('authenticated', '${k}', 'execute') x`))[0].x).toBe(false);
    expect((await q(`select provolatile from pg_proc where oid = '${k}'::regprocedure`))[0].provolatile).toBe("i");
    expect(await fehler(() => q("select * from public.verlauf_seite()"))).toBe("42501");
    const md5 = async () => (await q(`select md5(string_agg(prosrc, '|' order by proname)) m from pg_proc where proname in ('verlauf_seite', 'verlauf_nutzung', 'verlauf_lese_schluessel')`))[0].m;
    const idx = async () => (await q("select count(*)::int n from pg_indexes where tablename like 'event_log%' and indexname like '%verlauf_lese%'"))[0].n;
    const m1 = await md5(); const i1 = await idx();
    await spielen(db, MIGRATION);
    expect(await md5()).toBe(m1);
    expect(await idx()).toBe(i1);
    expect(await rp()).toBe(rpVorher);
    // Garde : eine fremde Fassung von verlauf_seite → Abbruch.
    await db.exec("begin");
    try {
      const d = (await q(`select pg_get_functiondef('${SEITE}'::regprocedure) d`))[0].d;
      await db.exec(d.replace(/h2_verlauf_lese_index/g, "fremd"));
      expect(await fehler(() => spielen(db, MIGRATION))).toMatch(/verlauf_seite ist nicht die erwartete Fassung/);
    } finally { await db.exec("rollback"); }
  }, 300000);
});
