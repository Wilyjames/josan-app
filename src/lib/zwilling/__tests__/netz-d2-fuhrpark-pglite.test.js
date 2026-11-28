// ============================================================
//  NETZ D2, groupe 1 (28.11.2026) — 20261128900400_netz_d2_fuhrpark : Wartung, Versicherung, Bußgeld.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   ① clé tagesbericht:netz absente → { aus } ; clés de signal absentes → [] ; chaque clé n'allume que son signal ;
//   ② Wartung prévue ≤ J+30, véhicule présent et non stillgelegt ; passée, lointaine, véhicule absent : rien ;
//   ③ Versicherung : police active finissant ≤ 60 j (ou finie ≤ 30 j), sans police plus longue du même véhicule ;
//   ④ Bußgeld des 30 derniers jours ;
//   ⑤ le fait ne porte que type et id : ni montant, ni numéro, ni plaque, ni texte, ni conducteur ;
//   ⑥ passage complet avec le vrai noyau : S52 / S53 / S63 proposés, stufe 1 ;
//   ⑦ droits, definer + search_path, rejouable, inverse.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf, ereignisseSammeln } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128900400_netz_d2_fuhrpark.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261128900400_netz_d2_fuhrpark_inverse.sql"), "utf8");
const GEHEIM = "GEHEIMER-TEXT-DARF-NICHT-RAUS";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value - 'tagesbericht:netz' - 'tagesbericht:netz_wartung'
    - 'tagesbericht:netz_versicherung' - 'tagesbericht:netz_bussgeld' || excluded.value`,
[JSON.stringify(Object.fromEntries(an.map((k) => [k, "an"])))]);
const fakten = async () => (await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r;
const FP = {
  fahrzeuge: [{ id: "fz1", kennzeichen: GEHEIM, status: "verfuegbar" }, { id: "fz2", status: "stillgelegt" }, { id: "fz3", status: "werkstatt" }],
  ereignisse: [
    { id: "w1", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-15", beschreibung: GEHEIM, kosten: 999 },   // prévue J+14 → oui
    { id: "w2", fahrzeugId: "fz1", typ: "wartung", datum: "2026-11-20" },                                      // passée → non
    { id: "w3", fahrzeugId: "fz1", typ: "wartung", datum: "2027-02-20" },                                      // lointaine → non
    { id: "w4", fahrzeugId: "fz2", typ: "wartung", datum: "2026-12-10" },                                      // stillgelegt → non
    { id: "w5", fahrzeugId: "weg", typ: "wartung", datum: "2026-12-10" },                                      // véhicule absent → non
    { id: "w6", fahrzeugId: "fz3", typ: "wartung", datum: "2026-12-31T08:00:00Z" },                            // J+30 → oui
    { id: "b1", fahrzeugId: "fz1", typ: "bussgeld", datum: "2026-11-25", fahrerMaId: GEHEIM, kosten: 35 },     // récent → oui
    { id: "b2", fahrzeugId: "fz1", typ: "bussgeld", datum: "2026-09-01" },                                     // vieux → non
    { id: "p1", fahrzeugId: "fz1", typ: "panne", datum: "2026-12-02" },
    { id: "böse id", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-05" },                                  // id illisible → non
  ],
  versicherungen: [
    { id: "v1", fahrzeugId: "fz1", versicherungsnummer: GEHEIM, bis: "2027-01-20", beitrag: 480, status: "aktiv" },   // J+50 → oui
    { id: "v2", fahrzeugId: "fz3", bis: "2027-01-10", status: "aktiv" },                                             // prolongée par v3 → non
    { id: "v3", fahrzeugId: "fz3", bis: "2028-01-10", status: "aktiv" },                                             // lointaine → non
    { id: "v4", fahrzeugId: "fz1", bis: "2026-11-10", status: "gekuendigt" },                                         // pas active → non
    { id: "v5", fahrzeugId: "fz2", bis: "2026-11-15" },                                                               // statut vide = aktiv, finie J-16 → oui
  ],
  kfzKosten: [{ id: "k1", betrag: 12345 }],
};

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(FP)]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ D2 · 20261128900400 — Fuhrpark", () => {
  it("① clés : réseau absent → aus ; signaux absents → [] ; chaque clé n'allume que son signal", async () => {
    await schalter([]);
    expect(await fakten()).toEqual({ aus: true });
    await schalter(["tagesbericht:netz_wartung", "tagesbericht:netz_versicherung", "tagesbericht:netz_bussgeld"]);
    expect(await fakten()).toEqual({ aus: true });
    await schalter(["tagesbericht:netz"]);
    expect(await fakten()).toEqual([]);
    await schalter(["tagesbericht:netz", "tagesbericht:netz_bussgeld"]);
    expect((await fakten()).map((f) => f.typ)).toEqual(["fuhrpark:bussgeld"]);
  });

  it("②③④ Wartung prévue ≤ 30 j ; police sans relève ≤ 60 j ; Bußgeld récent — et rien d'autre", async () => {
    await schalter(["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_versicherung", "tagesbericht:netz_bussgeld"]);
    expect(await fakten()).toEqual([
      { typ: "fuhrpark:bussgeld", objekt: "b1" },
      { typ: "fuhrpark:versicherung_faellig", objekt: "v1" },
      { typ: "fuhrpark:versicherung_faellig", objekt: "v5" },
      { typ: "fuhrpark:wartung_faellig", objekt: "w1" },
      { typ: "fuhrpark:wartung_faellig", objekt: "w6" },
    ]);
  });

  it("⑤ le fait ne porte que type et id", async () => {
    const roh = JSON.stringify(await fakten());
    expect(roh).not.toContain(GEHEIM);
    expect(roh).not.toMatch(/480|999|12345|35|beitrag|kosten|kennzeichen|fahrer/);
  });

  it("état illisible ou absent : [] (jamais d'erreur)", async () => {
    await q("update public.app_state set value = 'pas du json' where key = 'state:fuhrpark'");
    expect(await fakten()).toEqual([]);
    await q("update public.app_state set value = '[1,2]' where key = 'state:fuhrpark'");
    expect(await fakten()).toEqual([]);
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [JSON.stringify(FP)]);
  });

  it("⑥ passage complet avec le vrai noyau : S52, S53, S63 proposés, stufe 1, un objet une fois", async () => {
    const gesammelt = ereignisseSammeln([{ gruppe: "fuhrpark", data: await fakten() }, { gruppe: "rechnung", data: null, error: true }]);
    expect(gesammelt.zaehler).toMatchObject({ gruppen: 1, fehlt: 1, verworfen: 0 });
    const lage = { heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
      ablaeufe: ["fahrzeug", "strafzettel"].map((id) => ({ id, name: id, schritte: [{ nr: 1, funktion_id: "f", titel: `${id} 1`, frist_werktage: 1 }] })),
      entscheidungen: Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e })),
      glocken: [], dossiers: [], ereignisse: gesammelt.ereignisse };
    const r = netzLauf({ lage, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    const ids = r.zeilen.filter((z) => z.quelle.startsWith("ereignis:")).map((z) => `${z.draht_id}:${z.anlass}`).sort();
    expect(ids).toEqual(["S52:fuhrpark:wartung_faellig:w1", "S52:fuhrpark:wartung_faellig:w6", "S53:fuhrpark:versicherung_faellig:v1",
      "S53:fuhrpark:versicherung_faellig:v5", "S63:fuhrpark:bussgeld:b1"]);
    for (const z of r.zeilen) expect(z.stufe).toBe(1);
    expect(r.zaehler.ereignisse).toBe(5);
  });

  it("⑦ droits : service_role seul ; definer + search_path ; rejouable ; inverse ; ni paie ni DELETE", async () => {
    const f = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') x", [r]).then((x) => x[0].x);
    expect(await f("service_role")).toBe(true);
    expect(await f("authenticated")).toBe(false);
    expect(await f("anon")).toBe(false);
    const d = (await q(`select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_fuhrpark'`))[0];
    expect(d).toEqual({ d: true, c: ["search_path=\"\""] });
    await db.exec(MIG);
    await db.exec(INV);
    expect((await q("select to_regprocedure('public.tagesbericht_netz_ereignisse_fuhrpark()') f"))[0].f).toBeNull();
    await db.exec(MIG);
    const code = MIG.replace(/^--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|cron\.schedule|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|beitrag|kosten|fahrerMaId|kennzeichen|versicherungsnummer/i);
  });
});
