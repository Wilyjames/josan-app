// ============================================================
//  r3638 · K1-BAU-TEMPO Folge (01.11.2026) — verlauf_richtigstellungen liefert
//  GENAU die Zeilen, die verlauf_seite blättern würde, eingeschränkt auf
//  Richtigstellungen und ihre Ziele (Migration 20261101572000).
//   ① jede der 16 Rollen : Zeilen (alle Spalten, Masken inklusive) ==
//     alle Seiten von verlauf_seite, gefiltert auf aktion = 'eintrag_richtiggestellt'
//     oder id ∈ "korrigiert" der Richtigstellungen — Ziele jeden Alters, auch 'ev-' || id ;
//   ② p_ziele : genannte Ids kommen dazu (Ziele aus dem eingefrorenen KV) ;
//   ③ ohne Anmeldung 42501 ; leere Aktion → keine Zeile ;
//   ④ STABLE SECURITY DEFINER, EXECUTE nur authenticated/service_role,
//     role_permissions unverändert, verlauf_seite unverändert.
//   ⑤ (Folge 2, Migration 20261101573000) verlauf_zu_refs : je Rolle genau die
//     Zeilen aller Seiten von verlauf_seite mit btrim(ref) ∈ p_refs oder
//     "entscheidung" ∈ p_refs ; > 2000 Bezüge 22023 ; leer → keine Zeile ; 42501 ;
//     STABLE SECURITY DEFINER, EXECUTE nur authenticated/service_role.
//   ⑥ (R73 A4) feste Masken-Bank : eine Rolle OHNE lohn.betraege_lesen bekommt aus
//     BEIDEN neuen Türen keine Beträge (buero_kondition vorher/nachher "—", details
//     ohne abweichungCent/satzCentProStunde) ; eine Rolle MIT dem Recht sieht sie.
//     Mutation « Betragsmaske raus » (in einer Transaktion, ROLLBACK) → die Prüfung schlägt an.
//  ROT OHNE DIE MIGRATIONEN (TEMPO_OHNE=1). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261101572000_r3638_verlauf_richtigstellungen.sql";
const MIGRATION2 = "20261101573000_r3638_verlauf_zu_refs.sql";
const OHNE = process.env.TEMPO_OHNE === "1";
const R = "eintrag_richtiggestellt";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e7f${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const DOM = ["plan", "durchfuehrung", "zeitbefund", "lohn", "kraftstoff", "notifications", "system", "material", "ln", "antraege", "quartal"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.message; } };
const rp = async () => (await q("select string_agg(rolle::text || ':' || permission, ',' order by rolle::text, permission) s from public.role_permissions"))[0].s;
const seiteKoerper = async () => (await q("select md5(prosrc) m from pg_proc where oid = 'public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)'::regprocedure"))[0].m;
const flach = (rows) => rows.map((r) => JSON.stringify(r));

/** Alle Seiten von verlauf_seite (ohne Fenster), gefiltert auf Richtigstellungen und Ziele. */
async function perSeiten(ziele, passt = (r) => r.aktion === R || ziele.has(r.id)) {
  const aus = []; let vorAm = null; let vorId = null; let n = 0;
  for (;;) {
    const z = await q("select * from public.verlauf_seite(p_vor_am => $1, p_vor_id => $2, p_limit => 500)", [vorAm, vorId]);
    for (const r of z) { n++; if (passt(r)) aus.push(r); }
    if (z.length < 500) return { aus, n };
    vorAm = z[z.length - 1].ts; vorId = z[z.length - 1].server_id;
  }
}
let ZIELE;
let rpVorher, seiteVorher;
beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION, MIGRATION2] } : undefined);
  seiteVorher = await seiteKoerper();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.tempo2@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.tempo2@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  // 1 200 Zeilen : Ziele jeden Alters (bis 60 Tage), Beträge (buero_kondition), fremde Quelle, ohne payload-id.
  const ins = (w) => db.query(
    `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
     values ($1, 'tempo.test', $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, false, $11) returning id`, w);
  for (let i = 0; i < 1200; i++) {
    const r = ROLLEN[i % ROLLEN.length];
    const am = new Date(Date.now() - (i % 61) * 86400000 - i * 1000).toISOString();
    const kond = i % 9 === 0;
    const payload = { ...(i % 19 === 0 ? {} : { id: "tq-" + i }), details: { wer: i % 5 === 0 ? `${ROLLEN[(i + 1) % 16]}.tempo2` : "Bank Person", text: "x", ...(kond ? { abweichungCent: 12345, satzCentProStunde: 1890 } : {}) } };
    await ins([am, DOM[i % DOM.length], kond ? "buero_kondition" : "tempo_test", uid(ROLLEN.indexOf(r)), `Test ${r}`, ROLLEN[(i * 7) % 16],
      i % 11 === 0 ? `ma:${uid(i % 16)}` : JSON.stringify({ weekTag: "45-26", bi: i % 4, tag: i % 7 }),
      kond ? "1 234,00 €" : "A", kond ? "1 500,00 €" : "B", JSON.stringify(payload), i % 31 === 0 ? "andere" : "verlauf"]);
  }
  const evIds = (await q("select 'ev-' || id e from public.event_log where payload ->> 'id' is null and quelle_key = 'verlauf' order by id limit 3")).map((x) => x.e);
  // 70 Richtigstellungen : jsonb-Text (wie verlauf_anhaengen), kompakt, ev-Ziele, Ziele mit Beträgen, ein Ziel, das es nicht gibt.
  for (let k = 0; k < 70; k++) {
    const ziel = k < 3 ? evIds[k] : k === 69 ? "gibt-es-nicht" : "tq-" + ((k * 17) % 1200);
    const ref = k % 4 === 0 ? `{"korrigiert":"${ziel}"}` : JSON.stringify({ korrigiert: ziel }).replace(":", ": ");
    const r = ROLLEN[(k * 3) % 16];
    await ins([new Date(Date.now() - (k % 5) * 3600000).toISOString(), "plan", R, uid(ROLLEN.indexOf(r)), `Test ${r}`, r, ref, null, null,
      JSON.stringify({ id: "rq-" + k, details: { wer: "Bank Chefin" } }), k % 13 === 0 ? "andere" : "verlauf"]);
  }
  // Gesten zu Entscheidungen (Lage-Bilanz) : ref = id, mit Leerzeichen, ref.entscheidung als jsonb-Text, mit Beträgen, fremde Quelle.
  const GESTEN = [["urlaub:1", "dossier_entschieden"], [" lohn:8 ", "dossier_entschieden"], ['{"entscheidung": "plan:9", "x": 1}', "dossier_aufgeschoben"],
    ["kond:1", "buero_kondition"], ["urlaub:1", "dossier_loesung_bestaetigt"], ["plan:4", "dossier_entschieden"], ["{\"weekTag\": \"plan:4\"}", "status"]];
  for (const [k, [ref, aktion]] of GESTEN.entries()) {
    for (let j = 0; j < 16; j++) {
      const r = ROLLEN[(k + j) % 16];
      await ins([new Date(Date.now() - (k * 16 + j) * 3 * 3600000).toISOString(), DOM[(k + j) % DOM.length], aktion, uid(ROLLEN.indexOf(r)), `Test ${r}`, r, ref,
        "1 234,00 €", "1 500,00 €", JSON.stringify({ id: `gq-${k}-${j}`, details: { wer: j % 3 === 0 ? `${r}.tempo2` : "Bank Person", betrag: 99, abweichungCent: 12345, satzCentProStunde: 1890 } }), j === 7 ? "andere" : "verlauf"]);
    }
  }
  ZIELE = new Set((await q(`select substring(ref_text from '"korrigiert"\\s*:\\s*"([^"\\\\]*)"') z from public.event_log where quelle_key = 'verlauf' and aktion = $1`, [R])).map((x) => x.z).filter(Boolean));
  rpVorher = await rp();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r3638 TEMPO Folge · verlauf_richtigstellungen", () => {
  it("① jede Rolle : genau die gefilterten Zeilen aller Seiten von verlauf_seite (Masken inklusive)", async () => {
    expect(ZIELE.size, "Ziele inkl. ev-").toBeGreaterThan(50);
    const rot = []; const jeRolle = new Set(); let summe = 0;
    for (const r of ROLLEN) {
      const f = await fehler(() => als(r, async () => {
        const { aus: soll } = await perSeiten(ZIELE);
        const ist = await q("select * from public.verlauf_richtigstellungen()");
        jeRolle.add(ist.length); summe += ist.length;
        if (JSON.stringify(flach(ist)) !== JSON.stringify(flach(soll))) rot.push(`${r}: ist ${ist.length} soll ${soll.length}`);
      }));
      if (f) rot.push(`${r}: ${f}`);
    }
    expect(rot, "Abweichungen").toEqual([]);
    expect(summe, "die Rollen sehen Zeilen").toBeGreaterThan(100);
    expect(jeRolle.size, "die Leseregel greift").toBeGreaterThan(1);
    const adm = await als("administrator", () => q("select id, ts from public.verlauf_richtigstellungen() where aktion <> $1", [R]));
    expect(adm.some((x) => Date.now() - new Date(x.ts).getTime() > 30 * 86400000), "Ziele älter als das Fenster").toBe(true);
    expect(adm.some((x) => x.id.startsWith("ev-")), "ev-Ziele").toBe(true);
  }, 300000);

  it("② p_ziele : genannte Ids kommen dazu", async () => {
    await als("administrator", async () => {
      const extra = ["tq-1", "tq-2", "tq-3", "unbekannt"].filter((x) => !ZIELE.has(x));
      const { aus: soll } = await perSeiten(new Set([...ZIELE, ...extra]));
      const ist = await q("select * from public.verlauf_richtigstellungen(p_ziele => $1::text[])", [extra]);
      expect(flach(ist)).toEqual(flach(soll));
      expect(ist.length).toBeGreaterThan((await q("select count(*)::int n from public.verlauf_richtigstellungen()"))[0].n);
    });
  }, 120000);

  it("③ ohne Anmeldung 42501 ; leere Aktion → keine Zeile", async () => {
    await db.exec("set role authenticated");
    try { expect(await fehler(() => q("select * from public.verlauf_richtigstellungen()"))).toBe("42501"); } finally { await db.exec("reset role"); }
    expect(await als("administrator", () => q("select * from public.verlauf_richtigstellungen('  ')"))).toEqual([]);
  }, 120000);

  it("④ STABLE SECURITY DEFINER, Rechte wie verlauf_seite ; role_permissions und verlauf_seite unverändert", async () => {
    const sig = "public.verlauf_richtigstellungen(text, integer, text[])";
    const f = (await q(`select p.prosecdef, p.provolatile, p.proconfig c from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
    expect(f.prosecdef).toBe(true);
    expect(f.provolatile).toBe("s");
    expect(String(f.c)).toMatch(/search_path=public, pg_temp/);
    const recht = async (rolle) => (await q(`select has_function_privilege('${rolle}', '${sig}', 'execute') x`))[0].x;
    expect(await recht("authenticated")).toBe(true);
    expect(await recht("service_role")).toBe(true);
    expect(await recht("anon")).toBe(false);
    expect(await rp()).toBe(rpVorher);
    expect(await seiteKoerper()).toBe(seiteVorher);
  }, 120000);

  it("⑤ verlauf_zu_refs : je Rolle genau die gefilterten Zeilen aller Seiten von verlauf_seite ; Grenzen ; Rechte", async () => {
    const REFS = ["urlaub:1", "lohn:8", "plan:9", "kond:1", "plan:4", "gibt-es-nicht"];
    const passt = (r) => r.ref != null && (REFS.includes(String(r.ref).trim())
      || (String(r.ref).startsWith("{") && REFS.includes((/"entscheidung"\s*:\s*"([^"\\]*)"/.exec(r.ref) || [])[1])));
    const rot = []; const jeRolle = new Set(); let summe = 0;
    for (const r of ROLLEN) {
      const f = await fehler(() => als(r, async () => {
        const { aus: soll } = await perSeiten(null, passt);
        const ist = await q("select * from public.verlauf_zu_refs($1::text[])", [REFS]);
        jeRolle.add(ist.length); summe += ist.length;
        if (JSON.stringify(flach(ist)) !== JSON.stringify(flach(soll))) rot.push(`${r}: ist ${ist.length} soll ${soll.length}`);
      }));
      if (f) rot.push(`${r}: ${f}`);
    }
    expect(rot, "Abweichungen").toEqual([]);
    expect(summe).toBeGreaterThan(50);
    expect(jeRolle.size, "die Leseregel greift").toBeGreaterThan(1);
    const adm = await als("administrator", () => q("select ref, aktion from public.verlauf_zu_refs($1::text[])", [REFS]));
    expect(adm.some((x) => x.ref === " lohn:8 ") && adm.some((x) => x.ref.includes("entscheidung")), "Leerzeichen und ref.entscheidung").toBe(true);
    expect(adm.some((x) => x.aktion === "status"), "weekTag ist kein Bezug").toBe(false);
    expect(await als("administrator", () => q("select * from public.verlauf_zu_refs('{}'::text[])"))).toEqual([]);
    expect(await fehler(() => als("lohn", () => q("select * from public.verlauf_zu_refs($1::text[])", [Array.from({ length: 2001 }, (_, i) => "x" + i)])))).toBe("22023");
    await db.exec("set role authenticated");
    try { expect(await fehler(() => q("select * from public.verlauf_zu_refs(array['a'])"))).toBe("42501"); } finally { await db.exec("reset role"); }
    const sig = "public.verlauf_zu_refs(text[], integer)";
    const f = (await q(`select p.prosecdef, p.provolatile, p.proconfig c from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
    expect([f.prosecdef, f.provolatile]).toEqual([true, "s"]);
    expect(String(f.c)).toMatch(/search_path=public, pg_temp/);
    const recht = async (rolle) => (await q(`select has_function_privilege('${rolle}', '${sig}', 'execute') x`))[0].x;
    expect([await recht("authenticated"), await recht("service_role"), await recht("anon")]).toEqual([true, true, false]);
    expect(await rp()).toBe(rpVorher);
    expect(await seiteKoerper()).toBe(seiteVorher);
  }, 300000);

  // R73 A4 : die Masken-Prüfung beider neuen Türen für eine Rolle.
  const REFS_A4 = ["urlaub:1", "lohn:8", "plan:9", "kond:1", "plan:4"];
  const BETRAG_KEYS = ["abweichungCent", "satzCentProStunde"];
  async function betraegeIn(rolle) {
    return als(rolle, async () => {
      const z = [...await q("select 'r' t, * from public.verlauf_richtigstellungen()"), ...await q("select 'z' t, * from public.verlauf_zu_refs($1::text[])", [REFS_A4])];
      const kond = z.filter((r) => r.aktion === "buero_kondition");
      const sichtbar = kond.filter((r) => [r.vorher, r.nachher].some((v) => v != null && v !== "—")).length
        + z.filter((r) => r.details && typeof r.details === "object" && BETRAG_KEYS.some((k) => k in r.details)).length;
      return { sichtbar, kond: kond.length, tueren: new Set(kond.map((r) => r.t)).size };
    });
  }
  async function rolleOhneBetraege() {
    for (const r of ROLLEN) {
      if (r === "mitarbeiter") continue;
      const [x] = await als(r, () => q("select public.app_state_lese_recht('lohn.betraege_lesen') b, public.app_state_lese_recht('verlauf.alle_lesen') a"));
      if (!x.b && x.a) return r;
    }
    return null;
  }

  it("⑥ (R73 A4) ohne lohn.betraege_lesen : keine Beträge aus beiden Türen ; mit dem Recht : sichtbar ; Mutation « Maske raus » → rot", async () => {
    const ohne = await rolleOhneBetraege();
    expect(ohne, "eine Bank-Rolle ohne lohn.betraege_lesen, die den Verlauf liest").not.toBeNull();
    const o = await betraegeIn(ohne);
    expect(o.kond, `${ohne} sieht buero_kondition-Zeilen`).toBeGreaterThan(0);
    expect(o.tueren, "aus beiden Türen").toBe(2);
    expect(o.sichtbar, `${ohne} : Beträge sichtbar`).toBe(0);
    const m = await betraegeIn("administrator");
    expect(m.sichtbar, "administrator (mit Recht) sieht Beträge").toBeGreaterThan(0);
    // Mutation : beide Türen ohne Betragsmaske (Fixgehalt und details) — in einer Transaktion.
    const roh = ["20261101572000_r3638_verlauf_richtigstellungen.sql", "20261101573000_r3638_verlauf_zu_refs.sql"]
      .map((f) => fs.readFileSync(new URL(`../../../supabase/migrations/${f}`, import.meta.url), "utf8"));
    const mutiert = roh.map((t) => t.replace(/public\.verlauf_ohne_fixgehalt\((l\.(?:vorher|nachher))\)/g, "$1")
      .replace(/public\.verlauf_ohne_betraege\(l\.payload -> 'details'\)/g, "l.payload -> 'details'"));
    expect(mutiert.every((t, i) => t !== roh[i]), "die Mutation trifft beide Türen").toBe(true);
    await db.exec("begin");
    try {
      for (const t of mutiert) await db.exec(t);
      const mu = await betraegeIn(ohne);
      expect(mu.sichtbar, "Mutation « Betragsmaske raus » wird rot").toBeGreaterThan(0);
    } finally { await db.exec("rollback"); }
    expect((await betraegeIn(ohne)).sichtbar, "nach ROLLBACK wieder maskiert").toBe(0);
  }, 300000);
});
