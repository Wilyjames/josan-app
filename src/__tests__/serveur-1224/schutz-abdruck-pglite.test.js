// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224010800 : l'empreinte des verdicts gardés ne prend que les clés que le juge lit (PGlite, monde de banc).
//   ① les clés lues sont TIRÉES du code de la base, tous les appels suivis : chacune est couverte ; ② chacune change les deux empreintes, une clé étrangère aucune ;
//   ③ 90 changements tirés au sort (clés, classes, modèles, réglages) : la réponse avec mémoire = la réponse mémoire vidée ; ④ rejeu, retour exact, autre texte laissé.
//      DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224010800_schutz_abdruck_schluessel_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
const KATALOG = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json")).ablaeufe;   // sans aucun nom de personne
let db, s = 9; const q = async (x, p) => (await db.query(x, p)).rows, rnd = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); }, eins = (a) => a[rnd(a.length)];
const schalter = (k, w) => q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]);
const lesen = async () => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === "chefin").id, role: "authenticated" })]); const [x] = await q("select public.netz_eskalation_lesen()::text a, public.netz_zwilling_verlauf_roh(30, null)::text b, public.netz_geld_stufe1_verlauf(null)::text c"); await db.exec("commit"); return x; } catch (e) { await db.exec("rollback"); throw e; } };
const abdruck = async () => (await q("select public.netz_schutz_abdruck_1223() a"))[0].a, karte = async () => { await lesen(); return (await q("select stand from public.netz_schutz_karte_gemerkt_1223"))[0]?.stand; };
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
let GELESEN = [];

beforeAll(async () => {
  db = (await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING })).db; await db.exec("set session_replication_role = replica");
  for (const id of new Set(KATALOG.flatMap((x) => (x.schritte || []).map((y) => y.funktion_id).filter(Boolean)))) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, 1) on conflict do nothing", [id, `Funktion ${id}`]);
  for (const x of KATALOG) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [x.id, x.name, JSON.stringify(x.schritte || [])]);
  for (const k of ["zwilling:eskalation_1204", "tagesbericht:modul", "tagesbericht:ablauf"]) await schalter(k, "an");
  const je = new Map(); for (const x of await q("select proname n, prosrc s from pg_proc where pronamespace = 'public'::regnamespace")) je.set(x.n, (je.get(x.n) || "") + "\n" + x.s.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""));
  const gesehen = new Set(), offen = ["netz_motor_schutz", "netz_reglage_schutz", "netz_geld_stufe1_verlauf"], keys = new Set();
  while (offen.length) { const n = offen.pop(); if (gesehen.has(n) || n === "netz_schutz_abdruck_1223") continue; gesehen.add(n); for (const m of je.get(n).matchAll(/public\.([a-z_0-9]+)\s*\(/g)) if (je.has(m[1])) offen.push(m[1]); for (const m of je.get(n).matchAll(/'([a-z0-9_]+:[A-Za-z0-9_:.]+)'/g)) keys.add(m[1]); }
  GELESEN = [...keys].sort(); expect(gesehen.size).toBeGreaterThan(25);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("der Abdruck der gemerkten Urteile", () => {
  it("①② jeder gelesene Schlüssel zählt, ein fremder nicht", async () => {
    expect(GELESEN).toEqual(expect.arrayContaining(["netz:schutz_erweitert_1202", "netz:echt_alles_1202", "zwilling:alle_sinne_1213", "perf:netz_schutz_wort_1222"])); expect(GELESEN.length).toBeGreaterThan(8);
    for (const k of GELESEN) { const [{ w }] = await q("select value ->> $1 w from public.app_config where key = 'read_from'", [k]), a = await abdruck(), b = await karte(); await schalter(k, w === "an" ? "aus" : "an"); expect(await abdruck(), k).not.toBe(a); expect(await karte(), k).not.toBe(b); if (w == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [k]); else await schalter(k, w); expect(await abdruck(), k).toBe(a); }
    const a = await abdruck(), b = await karte(); for (const k of ["css:probe", "zwilling:probe_z1", "perf:probe_z1", "josan:probe"]) await schalter(k, "an"); expect(await abdruck()).toBe(a); expect(await karte()).toBe(b);
    await q("update public.app_config set value = value - $1::text[] where key = 'read_from'", [["css:probe", "zwilling:probe_z1", "perf:probe_z1", "josan:probe"]]);
  }, 600000);
  it("③ 90 ausgeloste Änderungen : mit Gedächtnis dieselbe Antwort wie ohne", async () => {
    const abl = KATALOG.map((x) => x.id); let anders = 0, vorher = "";
    for (let i = 0; i < 90; i++) {
      const w = rnd(6); if (w < 2) await schalter(eins(GELESEN), eins(["an", "aus"])); else if (w === 2) await schalter("css:probe" + rnd(5), "an" + i); else if (w === 3) await q("update public.netz_schutz_klassen set kategorie = $1 where md5(element || $2) < '1'", [eins(["frei", "geld", "kunde", "paie"]), String(i)]);
      else if (w === 4) await q("update public.tagesbericht_ablaeufe set name = $1 where id = $2", [eins(["Lohn prüfen", "Rechnung", "Fahrzeug"]) + i, eins(abl)]); else await q("update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', $1::jsonb) where id = 1", [JSON.stringify([eins(abl)])]);
      const mit = await lesen(); await db.exec("delete from public.netz_schutz_urteile_1223; delete from public.netz_schutz_karte_gemerkt_1223"); const ohne = await lesen(); expect(mit, `${i} ${w}`).toEqual(ohne); if (ohne.b !== vorher) anders++; vorher = ohne.b;
    }
    expect(anders).toBeGreaterThan(20);
  }, 900000);
  it("④ Rechte, noch einmal gesetzt, zurück, ein fremder Text bleibt", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f).sort()).toEqual(["netz_schutz_abdruck_1223()", "netz_schutz_karte_1223(text)"]); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.netz_schutz_karte_1223(text)'::regprocedure), '(select c.xmin::text ||', '(select  c.xmin::text ||'); end $$"); const [{ d }] = await q("select md5(prosrc) d from pg_proc where proname = 'netz_schutz_karte_1223'"); await db.exec(MIG); expect((await q("select md5(prosrc) d from pg_proc where proname = 'netz_schutz_karte_1223'"))[0].d).toBe(d); expect((await q("select prosrc p from pg_proc where proname = 'netz_schutz_abdruck_1223'"))[0].p).toContain("20261224010800");
  }, 120000);
});
