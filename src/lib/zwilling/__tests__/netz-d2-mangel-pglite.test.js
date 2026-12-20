// ============================================================
//  NETZ D2 — RÜCKGABE MIT MANGEL (20261129901200) : la source serveur de S62, sous la clé tagesbericht:netz_rueckgabe_mangel.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé au 01.12.2026.
//   ① clés : réseau absent → { aus } ; clé absente → aucun fait Mangel ; la clé n'allume que lui ;
//   ② une restitution non révoquée, des 30 derniers jours, Mängel rempli ; « keine », « nein », « - », vide : rien ;
//      Übernahme, révoqué, véhicule absent, jour illisible : rien ; bornes J−30 / J−31 / J+0 / J+1 ;
//   ③ du champ Mängel, RIEN ne sort (ni le texte, ni le conducteur, ni la plaque) ;
//   ④ passage complet : sans décision, S97 ne produit rien (NACH_D1) ; avec « ja, stufe 1 », un départ « fahrzeug_schaden » ;
//   ⑤ les autres cas de 900800 inchangés ; droits ; rejouable ; l'inverse rend 900800 à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf, ereignisseSammeln } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE, NACH_D1, FEHLENDE_SIGNALE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const RACINE = process.cwd();
const MIG = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129901200_netz_d2_rueckgabe_mangel.sql"), "utf8");
const INV = fs.readFileSync(path.join(RACINE, "supabase/rollback/20261129901200_netz_d2_rueckgabe_mangel_inverse.sql"), "utf8");
const ALT = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129900800_netz_ziffern_fuhrpark.sql"), "utf8");
const GEHEIM = "GEHEIM-Kratzer-hinten-links";
const TYP = "fuhrpark:rueckgabe_mangel";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const KEYS = ["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_versicherung", "tagesbericht:netz_bussgeld",
  "tagesbericht:netz_tuev", "tagesbericht:netz_rueckgabe_mangel"];
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value ${KEYS.map((k) => `- '${k}'`).join(" ")} || excluded.value`,
[JSON.stringify(Object.fromEntries(an.map((k) => [k, "an"])))]);
const fakten = async () => (await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r;
const mangel = async () => { const r = await fakten(); return Array.isArray(r) ? r.filter((f) => f.typ === TYP).map((f) => f.objekt) : r; };
const P = (id, o = {}) => ({ id, fahrzeugId: "fz1", kennzeichen: "B-GE-1234", maId: "ma-7", maName: GEHEIM, wer: GEHEIM, art: "rueckgabe",
  km: 12345, maengel: GEHEIM, ts: "2026-11-25T09:00:00.000Z", ...o });
const FP = {
  fahrzeuge: [{ id: "fz1", kennzeichen: "B-GE-1234", status: "verfuegbar" }],
  ereignisse: [{ id: "w1", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-15" }],
  versicherungen: [],
  protokolle: [
    P("p1"),                                                   // oui
    P("p2", { maengel: "keine" }), P("p3", { maengel: " Keine Mängel. " }), P("p4", { maengel: "-" }), P("p5", { maengel: null }),
    P("p6", { maengel: "nein" }), P("p7", { maengel: "" }), P("p8", { maengel: "kein Mangel" }),         // vide → non
    P("p9", { art: "uebernahme" }),                            // Übernahme → non
    P("p10", { widerrufen: true, widerrufGrund: GEHEIM }),     // révoqué → non
    P("p11", { fahrzeugId: "weg" }),                           // véhicule absent → non
    P("p12", { ts: "bald" }), P("p13", { ts: "2026-13-01T00:00:00Z" }),   // jour illisible → non
    P("p14", { ts: "2026-11-01T08:00:00Z" }),                  // J−30 → oui
    P("p15", { ts: "2026-10-31T08:00:00Z" }),                  // J−31 → non
    P("p16", { ts: "2026-12-01T08:00:00Z" }),                  // J+0 → oui
    P("p17", { ts: "2026-12-02T08:00:00Z" }),                  // J+1 → non
    P("p18", { maengel: "Delle Tür rechts" }),                 // oui
    P("böse id"),                                              // id illisible → non
  ],
};
const ERWARTET = ["p1", "p14", "p16", "p18"];

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(FP)]);
  await db.exec(MIG);   // ce banc juge le corps de 901200 ; celui de G9 (901300, qui le remplace) a le sien : netz-g9-mangel-pglite
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ D2 · 20261129901200 — Rückgabe mit Mangel", () => {
  it("① clés : réseau absent → aus ; clé absente → rien ; la clé n'allume que lui", async () => {
    await schalter(["tagesbericht:netz_rueckgabe_mangel"]);
    expect(await fakten()).toEqual({ aus: true });
    await schalter(["tagesbericht:netz"]);
    expect(await fakten()).toEqual([]);
    await schalter(["tagesbericht:netz", "tagesbericht:netz_wartung"]);
    expect(await mangel()).toEqual([]);
    await schalter(["tagesbericht:netz", "tagesbericht:netz_rueckgabe_mangel"]);
    expect((await fakten()).every((f) => f.typ === TYP)).toBe(true);
  });

  it("② restitution non révoquée, ≤ 30 jours, Mängel rempli — et rien d'autre ; bornes exactes", async () => {
    await schalter(["tagesbericht:netz", "tagesbericht:netz_rueckgabe_mangel"]);
    expect((await mangel()).sort()).toEqual(ERWARTET);
  });

  it("③ rien du protocole ne sort : ni Mängel, ni conducteur, ni plaque, ni km", async () => {
    const roh = JSON.stringify(await fakten());
    expect(roh).not.toContain(GEHEIM);
    expect(roh).not.toMatch(/B-GE-1234|ma-7|12345|Delle|maengel|kennzeichen/);
    expect(Object.keys((await fakten())[0]).sort()).toEqual(["objekt", "typ"]);
  });

  it("④ passage complet : sans décision S97 ne propose rien ; avec « ja, stufe 1 », un départ « fahrzeug_schaden » par protocole", async () => {
    const gesammelt = ereignisseSammeln([{ gruppe: "fuhrpark", data: await fakten() }]);
    expect(gesammelt.zaehler).toMatchObject({ gruppen: 1, verworfen: 0 });
    const D1 = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
    const lage = (entscheidungen) => ({ heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
      ablaeufe: [{ id: "fahrzeug_schaden", name: "fahrzeug_schaden", schritte: [{ nr: 1, funktion_id: "f", titel: "Schaden 1", frist_werktage: 1 }] }],
      entscheidungen, glocken: [], dossiers: [], ereignisse: gesammelt.ereignisse });
    const lauf = (l) => netzLauf({ lage: l, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE }).zeilen.filter((z) => z.quelle.startsWith("ereignis:"));
    expect(NACH_D1).toContain("S97");
    expect(lauf(lage(D1))).toEqual([]);
    const z = lauf(lage([...D1, { draht_id: "S97", entscheidung: "ja", stufe: 1 }]));
    expect(z.map((x) => `${x.draht_id}:${x.tun}:${x.ablauf_id}:${x.anlass}`).sort())
      .toEqual(ERWARTET.map((o) => `S97:starten:fahrzeug_schaden:${TYP}:${o}`).sort());
    for (const x of z) expect(x.stufe).toBe(1);
    expect(DRAHT_VORSCHLAEGE.find((d) => d.id === "S62")).toMatchObject({ serverPruefbar: false });   // S62 reste la règle de l'app
    expect(FEHLENDE_SIGNALE.find((s) => s.von === `ereignis:${TYP}`)).toMatchObject({ geliefert: { migration: "20261129901200", schalter: "tagesbericht:netz_rueckgabe_mangel" } });
  });

  it("⑤ 900800 inchangé pour les autres cas ; droits ; rejouable ; l'inverse rend 900800 à l'octet", async () => {
    const corps = (s) => s.slice(s.indexOf("create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()")).trimEnd();
    expect(corps(INV)).toBe(corps(ALT));
    const ex = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') x", [r]).then((x) => x[0].x);
    expect([await ex("service_role"), await ex("authenticated"), await ex("anon")]).toEqual([true, false, false]);
    expect((await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_fuhrpark'"))[0])
      .toEqual({ d: true, c: ["search_path=\"\""] });
    await schalter(["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_rueckgabe_mangel"]);
    const vorher = await fakten();
    await db.exec(INV);
    expect(await fakten()).toEqual(vorher.filter((x) => x.typ !== TYP));
    await db.exec(MIG); await db.exec(MIG);
    expect(await fakten()).toEqual(vorher);
    const code = corps(MIG).replace(/--.*$/gm, "");
    expect(code).not.toMatch(/::date|\\d|\bdelete\s+from\b|\bdrop\s+|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|kennzeichen|maName|'maId'|'wer'|unterschrift/i);
  });
});
