// ============================================================
//  AUDIT-SERVEUR (24.12.2026, compte 4, SRV2) · 20261224007300_geld_stufe1_behalten_1224 (PGlite, arbre entier, monde de banc).
//   ① AU HASARD : l'ancien corps, gardé sous un autre nom, et le nouveau, même sel, après chaque changement (nom et titres des Abläufe, classes, réglages,
//      clés, signaux avec un identifiant) : mêmes octets, dans la transaction qui change comme dans les suivantes ; ② relu sans changement : rien n'est
//      rejugé ; un changement d'une fonction qui juge fait rejuger ; ③ lecture seule : même réponse, rien n'est écrit ; ④ pose, rejeu, inverse.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224007300_geld_stufe1_behalten_1224.sql");
const INV = lies("supabase/rollback/20261224007300_geld_stufe1_behalten_1224_inverse.sql");
const F = "public.netz_geld_stufe1_verlauf";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async () => (await q(`select pg_get_functiondef('${F}(text)'::regprocedure) d`))[0].d;
const beide = async (salz) => (await q("select public.alt_geld_stufe1($1)::text a, public.netz_geld_stufe1_verlauf($1)::text n", [salz]))[0];
const zahl = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const schluessel = (o) => db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const AN = { "netz:geld_stufe1_1204": "an", "netz:kunde_stufe3_1204": "an", "netz:schutz_erweitert_1202": "an" };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec((await def()).replace("public.netz_geld_stufe1_verlauf(", "public.alt_geld_stufe1(")); await db.exec(MIG);
  await db.exec("set session_replication_role = replica"); await schluessel(AN);   // sans les gardes de saisie : ce qui se juge ici est la lecture
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224007300 : les gestes d'argent jugés une fois", () => {
  it("① mêmes octets après chaque changement, au hasard", async () => {
    const z = zahl(1224), wahl = (a) => a[Math.floor(z() * a.length)], gesehen = new Set();
    const WORT = ["Rechnung prüfen", "Kunde anrufen", "Zahlung freigeben", "Bagger bestellen", "Angebot senden", "Steuerung prüfen", "Bericht an den Kunden", "Überweisung"];
    const ids = (await q("select id from public.tagesbericht_ablaeufe order by id")).map((x) => x.id);
    for (let i = 0; i < 70; i++) {
      const offen = z() < 0.4; if (offen) await db.exec("begin");
      if (offen) await beide(`s${i}v`);
      const a = wahl(ids), w = wahl(WORT);
      await wahl([
        () => db.query("update public.tagesbericht_ablaeufe set name = $2 where id = $1", [a, w]),
        () => db.query("update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,titel}', to_jsonb($2::text)) where id = $1", [a, w]),
        () => db.query("update public.tagesbericht_ablaeufe set archiviert_am = case when archiviert_am is null then now() end where id = $1", [a]),
        () => db.query("update public.netz_schutz_klassen set kategorie = $1 where ctid = (select ctid from public.netz_schutz_klassen order by md5(element || $2) limit 1)", [wahl(["geld", "kunde", "paie"]), String(i)]),
        () => db.query("insert into public.netz_schutz_klassen select (x).* from (select jsonb_populate_record(k, jsonb_build_object('art', 'signal', 'element', $1::text, 'kategorie', $2::text, 'fingerabdruck', null)) x from public.netz_schutz_klassen k limit 1) y on conflict do nothing", [`ungedeckt:${crypto.randomUUID()}`, wahl(["geld", "kunde"])]),
        () => db.query("delete from public.netz_schutz_klassen where ctid = (select ctid from public.netz_schutz_klassen order by md5(element || $1) limit 1)", [String(i)]),
        () => schluessel({ [wahl(Object.keys(AN))]: wahl(["an", "an", "aus"]) }),
        () => schluessel(AN),
      ])();
      for (const s of [`s${i}`, `t${i}`]) { const r = await beide(s); expect(r.n, `Runde ${i}`).toBe(r.a); gesehen.add(r.a.replace(/pt_[0-9a-f]+/g, "")); }
      if (offen) await db.exec(z() < 0.5 ? "commit" : "rollback");
      const r = await beide(`u${i}`); expect(r.n, `Runde ${i} danach`).toBe(r.a);
      if (z() < 0.8) await schluessel(AN);
    }
    expect(gesehen.size).toBeGreaterThan(12); expect([...gesehen].some((x) => x.includes("signal:ungedeckt:"))).toBe(true);
  }, 300000);
  it("② sans changement rien n'est rejugé ; une fonction qui juge changée : rejugé", async () => {
    await schluessel(AN); await beide("a");
    const rufe = async () => { await db.exec("begin; set local track_functions = 'all'"); const z = async () => (await q("select coalesce(sum(calls), 0)::int c from pg_stat_xact_user_functions where funcname = 'netz_kunde_stufe3_geld'"))[0].c; const v = await z(); await q("select public.netz_geld_stufe1_verlauf('b')"); const n = await z(); await db.exec("commit"); return n - v; };
    expect(await rufe()).toBe(0);
    const d = (await q("select pg_get_functiondef('public.netz_kunde_stufe3_geldwort(text)'::regprocedure) d"))[0].d; await db.exec(d.replace("zahlung|", "zahlung|kunde|"));
    expect(await rufe()).toBeGreaterThan(10); const r = await beide("c"); expect(r.n).toBe(r.a); await db.exec(d); const s = await beide("c"); expect(s.n).toBe(s.a);
  }, 60000);
  it("③ lecture seule : même réponse, rien n'est écrit", async () => {
    await db.query("update public.tagesbericht_ablaeufe set name = name || ' Rechnung' where id = (select min(id) from public.tagesbericht_ablaeufe)");
    const st = () => q("select abdruck, urteil from public.netz_schutz_urteile_1223 where schluessel = 'geld_stufe1_1224'"), v = await st();
    await db.exec("begin read only"); const r = await beide("d"); await db.exec("rollback"); expect(r.n).toBe(r.a); expect(await st()).toEqual(v);
  }, 60000);
  it("④ pose, rejeu, inverse ; un corps inattendu arrête tout", async () => {
    const neu = await def(); await db.exec(MIG); expect(await def()).toBe(neu); await db.exec(INV); const alt = await def(); await db.exec(INV); expect(await def()).toBe(alt); expect(alt).not.toBe(neu);
    expect(alt.replace("netz_geld_stufe1_verlauf(", "x(")).toBe((await q("select pg_get_functiondef('public.alt_geld_stufe1(text)'::regprocedure) d"))[0].d.replace("alt_geld_stufe1(", "x("));
    await db.exec("begin"); await db.exec(alt.replace("'kunde_frei', true", "'kunde_frei', false")); await expect(db.exec(MIG)).rejects.toThrow(/erwartet 1/); await db.exec("rollback");
    await db.exec(MIG); expect(await def()).toBe(neu);
  }, 60000);
  it("⑤ le filtre des pas « 1 à 40 » (jumeau_nr_filter_setzen, en place en production) : posée, reprise et réglée dans les deux sens", async () => {
    const WEIT = "'^([1-9]|[1-3][0-9]|40)$'", ENG = "'^[1-8]$'", neu = await def(), setzen = (an) => db.query("select public.jumeau_nr_filter_setzen($1)", [an]);
    await schluessel({ "concept:jumeau_ablaeufe_1216": "an" });
    await db.exec(INV); const eng = await def(); await setzen(true); const weit = await def(); expect(weit).toBe(eng.replace(ENG, () => WEIT)); expect(weit).not.toBe(eng);
    await db.exec(weit.replace("public.netz_geld_stufe1_verlauf(", "public.alt_geld_stufe1("));
    await db.exec(MIG); const neuWeit = await def(); expect(neuWeit).toBe(neu.replace(ENG, () => WEIT)); await db.exec(MIG); expect(await def()).toBe(neuWeit);
    await db.query("update public.tagesbericht_ablaeufe set schritte = schritte || jsonb_build_array((schritte -> 0) || '{\"nr\": 23, \"titel\": \"Rechnung an den Kunden\"}') where id = (select min(id) from public.tagesbericht_ablaeufe where jsonb_array_length(schritte) > 0)");
    await schluessel(AN); const r = await beide("w"); expect(r.n).toBe(r.a);
    await setzen(false); expect(await def()).toBe(neu); await setzen(true); expect(await def()).toBe(neuWeit);
    await db.exec(INV); expect(await def()).toBe(weit); await setzen(false); await db.exec(MIG); expect(await def()).toBe(neu);
  }, 60000);
});
