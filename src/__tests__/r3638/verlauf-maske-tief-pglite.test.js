// ============================================================
//  Folge-Lot r3638 · K1-BAU-FOLGE (01.11.2026) — die Betragsmaske von
//  verlauf_seite wirkt auf ALLEN Ebenen von details (R61 A1/A2, #43 6550069938).
//  Befund : `details - array['abweichungCent','satzCentProStunde']` traf nur die
//  oberste Ebene ; Beträge in Arrays von Objekten oder verschachtelt blieben für
//  die 13 Rollen ohne lohn.betraege_lesen sichtbar (seit 20261027040600).
//   ① alle 16 Rollen : ohne Recht sind Beträge in Arrays / tief verschachtelt
//     unsichtbar, mit Recht sichtbar ; Skalare/Strings/null unverändert, kein Fehler ;
//   ② zweimal einspielbar (create or replace), Ergebnis gleich ;
//   ③ Leistung : Seite mit 200 Einträgen, alte Maske (560300) gegen neue ;
//   ④ gleiche Signatur, SECURITY DEFINER, search_path, Rechte ; Hilfsfunktion
//     intern ; role_permissions unverändert ;
//   ⑤ dieselbe Lücke in der Fixgehalt-Maske (buero_kondition, vorher/nachher) :
//     tiefer/Array ohne Recht ganzer Text "—", mit Recht sichtbar ; flache Form wie vorher.
//  ROT OHNE DIE MIGRATION (MASKE_OHNE=1) : ① ⑤. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261101563800_r3638_verlauf_maske_tief.sql";
const ALT = "20261031560300_r3637_verlauf_seite_skalar.sql";
const OHNE = process.env.MASKE_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const MIT_RECHT = ["administrator", "geschaeftsfuehrung", "lohn"];
const uid = (i) => `00000000-0000-4000-8000-0000000f3a${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const mig = (f) => fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations", f), "utf8");

// [fall, details, erwartet ohne Recht] — mit Recht immer unverändert.
// ENTSCHIEDEN Koordinator (#20, nach ROT R63) : oberste Ebene wie in der Basis ; steht ein Betragsname
// tiefer (oder als Wert), ist details als Ganzes "—" (im Zweifel überdeckend).
const S = "—";
const FAELLE = [
  ["flach", { abweichungCent: 100, satzCentProStunde: 2500, stunden: 8 }, { stunden: 8 }],
  ["array-obj", [{ abweichungCent: 7, satzCentProStunde: 2500, x: 1 }, { y: 2 }], S],
  ["verschachtelt", { pos: { abweichungCent: 7, z: 1 }, satzCentProStunde: 2500, y: 2 }, S],
  ["tief", { a: [{ b: { c: [{ abweichungCent: 1, z: 3 }, [{ satzCentProStunde: 9 }]] } }], abweichungCent: 5 }, S],
  ["obj-in-array-in-obj", { korrekturen: [{ satzCentProStunde: 2600, abweichungCent: -50, tag: "2026-10-01" }] }, S],
  ["array-text", ["abweichungCent", "satzCentProStunde", 3], S],
  ["ohne-betrag", { stunden: 8, k: [1, 2, { m: null }] }, { stunden: 8, k: [1, 2, { m: null }] }],
  ["text-wert", { notiz: "abweichungCent ist 7" }, S],
  // R63 N2 : nur satzCentProStunde, verschachtelt.
  ["nur-satz", { pos: { satzCentProStunde: 9, z: 1 } }, S],
  ["satz-text-esc", { a: [{ satzCentProStunde: "x\"y, }", b: "c" }], abweichungCent: { y: 1 } }, S],
  // R63 B2 : Schlüssel mit maskiertem Anführungszeichen — kein 22P02, kein Betrag.
  ["schluessel-esc", { a: { "\"abweichungCent": 1 }, b: 2 }, S],
  ["oben-wert-objekt", { abweichungCent: { euro: 5 }, stunden: 8 }, { stunden: 8 }],
  ["zahl", 5, 5],
  ["text", "abweichungCent", "abweichungCent"],
  ["wahr", true, true],
  ["jnull", null, null],
];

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
const lese = (r) => als(r, async () => {
  const euro = (await q("select public.app_state_lese_recht('lohn.betraege_lesen') e"))[0].e;
  const z = await q("select ref, details from public.verlauf_seite(p_domaene => 'plan', p_limit => 500) where ref like $1", [`mt-%-${r}`]);
  return { euro, nachRef: Object.fromEntries(z.map((x) => [x.ref, x.details])) };
});

// [fall, vorher (Text), erwartet ohne Recht (geparst, oder der Text "—")]
const KOND = [
  ["k-flach", JSON.stringify({ modus: "fix", fixgehalt: 3210 }), { modus: "fix", fixgehalt: "—" }],
  ["k-null", JSON.stringify({ modus: "stunden", fixgehalt: null }), { modus: "stunden", fixgehalt: null }],
  ["k-tief", JSON.stringify({ modus: "fix", alt: { fixgehalt: 3000 }, liste: [{ fixgehalt: 2900, ab: "2026-01" }] }), S],
  ["k-array", JSON.stringify([{ fixgehalt: 2800 }, 1]), S],
  ["k-ohne", JSON.stringify({ modus: "x" }), { modus: "x" }],
  ["k-unicode", '{"modus":"fix","fixgeh\\u0061lt":3210}', { modus: "fix", fixgehalt: "—" }],
  ["k-unicode-tief", '{"alt":{"fixgeh\\u0061lt":3000}}', S],
];

let rpVorher;
beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.mtief@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.mtief@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
    for (const [fall, details] of FAELLE) {
      await db.query(
        `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
         values (now(), 'plan.mt_test', 'plan', 'mt_test', $1, $2, $3, $4, $5::jsonb, false, 'verlauf')`,
        [uid(i), `Test ${r}`, r, `mt-${fall}-${r}`, JSON.stringify({ details })]);
    }
    for (const [fall, vorher] of KOND) {
      await db.query(
        `insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
         values (now(), 'lohn.mt_kond', 'lohn', 'buero_kondition', $1, $2, $3, $4, $5, $5, '{}'::jsonb, false, 'verlauf')`,
        [uid(i), `Test ${r}`, r, `mk-${fall}-${r}`, vorher]);
    }
  }
  rpVorher = await rp();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r3638 · verlauf_seite : Betragsmaske auf allen Ebenen", () => {
  it("① alle 16 Rollen : ohne Recht Beträge in Arrays/tief unsichtbar, mit Recht sichtbar ; Skalare ohne Fehler", async () => {
    const rot = [];
    for (const r of ROLLEN) {
      let erg;
      const f = await fehler(async () => { erg = await lese(r); });
      if (f) { rot.push(`${r}:${f}`); continue; }
      expect(erg.euro, `${r} Recht`).toBe(MIT_RECHT.includes(r));
      expect(Object.keys(erg.nachRef).length, `${r} sieht seine ${FAELLE.length} Zeilen`).toBe(FAELLE.length);
      for (const [fall, details, ohne] of FAELLE) {
        const soll = erg.euro ? details : ohne;
        expect(erg.nachRef[`mt-${fall}-${r}`], `${r} ${fall}`).toEqual(soll);
      }
    }
    expect(rot, "Rollen mit Fehler").toEqual([]);
  }, 300000);

  it("⑤ Fixgehalt-Maske : verschachtelt/Array ohne Recht « — », mit Recht sichtbar ; flach wie vorher", async () => {
    const rot = [];
    for (const r of ROLLEN) {
      let z;
      const f = await fehler(() => als(r, async () => {
        z = await q("select ref, vorher, nachher from public.verlauf_seite(p_domaene => 'lohn', p_limit => 500) where ref like $1", [`mk-%-${r}`]);
      }));
      if (f) { rot.push(`${r}:${f}`); continue; }
      const nachRef = Object.fromEntries(z.map((x) => [x.ref, x]));
      expect(Object.keys(nachRef).length, `${r} sieht ${KOND.length} Zeilen`).toBe(KOND.length);
      for (const [fall, vorher, ohne] of KOND) {
        const soll = MIT_RECHT.includes(r) ? JSON.parse(vorher) : ohne;
        const lies = (t) => (t === S ? S : JSON.parse(t));
        expect(lies(nachRef[`mk-${fall}-${r}`].vorher), `${r} ${fall} vorher`).toEqual(soll);
        expect(lies(nachRef[`mk-${fall}-${r}`].nachher), `${r} ${fall} nachher`).toEqual(soll);
      }
    }
    expect(rot, "Rollen mit Fehler").toEqual([]);
    const fn = async (x) => (await q("select public.verlauf_ohne_fixgehalt($1) r", [x]))[0].r;
    for (const [ein, aus] of [[null, null], ["kein json", "—"], ["5", "—"], ["[1]", "[1]"], ['{"modus":"x"}', '{"modus":"x"}'], ["null", "null"]])
      expect(await fn(ein), String(ein)).toBe(aus);
    const h = "public.verlauf_ohne_fixgehalt(text)";
    expect((await q(`select has_function_privilege('authenticated', '${h}', 'execute') x`))[0].x).toBe(false);
  }, 300000);

  it("② zweimal einspielbar : die Migration noch einmal, Ergebnis gleich", async () => {
    const vor = await lese("teamleiter");
    expect(await fehler(() => db.exec(mig(MIGRATION)))).toBeNull();
    expect(await lese("teamleiter")).toEqual(vor);
    expect(await lese("lohn")).toEqual(await lese("lohn"));
  }, 120000);

  it("③ Leistung : Seite mit 200 Einträgen, alte Maske gegen neue (Median aus 7)", async () => {
    const vorlagen = [
      { abweichungCent: 120, satzCentProStunde: 2500, stunden: 8, maId: "ma-x", tag: "2026-10-01" },
      { stunden: 7.5, maId: "ma-y", tag: "2026-10-02", quelle: "plan" },
      { korrekturen: [{ satzCentProStunde: 2600, abweichungCent: -50, tag: "2026-10-03" }], maId: "ma-z" },
    ];
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
             select now() - (g || ' seconds')::interval, 'perf.mt', 'perf', 'mt_perf', $1, 'Perf', 'teamleiter', 'perf-' || g,
                    jsonb_build_object('details', ($2::jsonb) -> (g % 3)), false, 'verlauf'
               from generate_series(1, 600) g`, [SUB.teamleiter, JSON.stringify(vorlagen)]);
    const messe = async () => {
      const t = [];
      for (let k = 0; k < 7; k++) {
        const a = performance.now();
        const n = await als("teamleiter", () => q("select count(*)::int n, count(details)::int d from public.verlauf_seite(p_domaene => 'perf', p_limit => 200)"));
        t.push(performance.now() - a);
        expect(n[0].n).toBe(200);
      }
      return t.sort((x, y) => x - y)[3];
    };
    await messe();   // Aufwärmen
    const alte = [], neue = [];
    for (let runde = 0; runde < 2; runde++) {   // abwechselnd, damit keine Reihenfolge bevorzugt wird
      await db.exec(mig(ALT)); alte.push(await messe());
      await db.exec(mig(MIGRATION)); neue.push(await messe());
    }
    const alt = Math.min(...alte), neu = Math.min(...neue);
    process.stderr.write(`[R3638-LEISTUNG] verlauf_seite 200 Einträge, Median ms : alt(560300)=${alt.toFixed(1)} neu=${neu.toFixed(1)} faktor=${(neu / alt).toFixed(2)}\n`);
    expect(neu).toBeLessThan(alt * 3 + 50);
  }, 300000);

  it("④ gleiche Signatur, SECURITY DEFINER, search_path, Rechte ; Hilfsfunktion intern ; role_permissions unverändert", async () => {
    const sig = "public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)";
    const f = (await q(`select p.prosecdef, p.provolatile, p.proconfig, pg_get_function_result(p.oid) r, pg_get_function_identity_arguments(p.oid) a from pg_proc p where p.oid = '${sig}'::regprocedure`))[0];
    expect(f.prosecdef).toBe(true);
    expect(f.provolatile).toBe("s");
    expect(String(f.proconfig)).toMatch(/search_path=public, pg_temp/);
    expect(f.r).toMatch(/^TABLE\(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean\)$/);
    const recht = async (rolle, fn) => (await q(`select has_function_privilege('${rolle}', '${fn}', 'execute') x`))[0].x;
    expect(await recht("authenticated", sig)).toBe(true);
    expect(await recht("service_role", sig)).toBe(true);
    expect(await recht("anon", sig)).toBe(false);
    const h = "public.verlauf_ohne_betraege(jsonb)";
    expect(await recht("authenticated", h)).toBe(false);
    expect(await recht("anon", h)).toBe(false);
    expect(await rp()).toBe(rpVorher);
  }, 120000);
});
