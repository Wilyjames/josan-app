// ============================================================
//  NETZ D2 — HU/TÜV (29.11.2026, M3 t26p) — 20261129900200_netz_d2_tuev : la fonction fuhrpark redéfinie, un cas de plus.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   ① clés : réseau absent → { aus } ; tagesbericht:netz_tuev absente → aucun fait TÜV ; la clé n'allume que lui ;
//   ② la fenêtre : échéance ≤ J+30, ou dépassée depuis 30 jours au plus ; stillgelegt, sans échéance, jour illisible : rien,
//      et jamais d'erreur ;
//   ③ l'objet : « <id du véhicule>.<AAAAMMJJ> » — un nouveau cycle HU est un nouvel Anlass ; id trop long : rien ;
//   ④ le fait ne porte que type et id : ni plaque, ni marque, ni conducteur, ni notiz ;
//   ⑤ passage complet avec le vrai noyau : sans la décision de M3, S96 ne produit RIEN (NACH_D1) ; avec « ja, stufe 1 » :
//      une proposition de départ « fahrzeug », stufe 1 ; un dossier qui tourne pour ce véhicule l'arrête ;
//   ⑥ les trois cas de 900400 inchangés ; droits, definer + search_path, rejouable ; l'inverse rend 900400 à l'octet.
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
import { startAnlass } from "../../../modules/tagesbericht/netzVorschlaege.js";
import { kennungAus } from "../../../modules/tagesbericht/ablauf.js";

const RACINE = process.cwd();
const MIG = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261129900200_netz_d2_tuev.sql"), "utf8");
const INV = fs.readFileSync(path.join(RACINE, "supabase/rollback/20261129900200_netz_d2_tuev_inverse.sql"), "utf8");
const ALT = fs.readFileSync(path.join(RACINE, "supabase/migrations/20261128900400_netz_d2_fuhrpark.sql"), "utf8");
const GEHEIM = "GEHEIMER-TEXT-DARF-NICHT-RAUS";
const UUID = "3f2a9c1e-7b4d-4e8f-9a01-23456789abcd";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const KEYS = ["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_versicherung", "tagesbericht:netz_bussgeld", "tagesbericht:netz_tuev"];
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value ${KEYS.map((k) => `- '${k}'`).join(" ")} || excluded.value`,
[JSON.stringify(Object.fromEntries(an.map((k) => [k, "an"])))]);
const fakten = async () => (await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r;
const tuev = async () => { const r = await fakten(); return Array.isArray(r) ? r.filter((f) => f.typ === "fuhrpark:tuev_faellig") : r; };
const FP = {
  fahrzeuge: [
    { id: "fz1", kennzeichen: GEHEIM, marke: GEHEIM, modell: GEHEIM, notiz: GEHEIM, mitarbeiterId: "ma-7", status: "verfuegbar", tuevBis: "2026-12-15" },   // J+14 → oui
    { id: "fz2", status: "verfuegbar", tuevBis: "2026-12-31" },        // J+30 → oui
    { id: "fz3", status: "verfuegbar", tuevBis: "2027-01-01" },        // J+31 → non
    { id: "fz4", status: "werkstatt", tuevBis: "2026-11-01" },         // dépassée J-30 → oui
    { id: "fz5", status: "verfuegbar", tuevBis: "2026-10-31" },        // dépassée J-31 → non
    { id: "fz6", status: "stillgelegt", tuevBis: "2026-12-10" },       // stillgelegt → non
    { id: "fz7", status: "verfuegbar" },                               // sans échéance → non
    { id: "fz8", status: "verfuegbar", tuevBis: "2026-12-32" },        // jour impossible → non, sans erreur
    { id: "fz9", status: "verfuegbar", tuevBis: "bald" },              // illisible → non
    { id: UUID, status: "verfuegbar", tuevBis: "2026-12-20T00:00:00Z" },   // UUID, horodatage → oui
    { id: "x".repeat(75), status: "verfuegbar", tuevBis: "2026-12-12" },   // l'objet dépasserait 80 signes → non
    { id: "böse id", status: "verfuegbar", tuevBis: "2026-12-12" },        // id illisible → non
  ],
  ereignisse: [{ id: "w1", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-15" }, { id: "t1", fahrzeugId: "fz1", typ: "tuev", datum: "2026-11-30" }],
  versicherungen: [],
};
const ERWARTET = [
  { typ: "fuhrpark:tuev_faellig", objekt: `${UUID}.20261220` },
  { typ: "fuhrpark:tuev_faellig", objekt: "fz1.20261215" },
  { typ: "fuhrpark:tuev_faellig", objekt: "fz2.20261231" },
  { typ: "fuhrpark:tuev_faellig", objekt: "fz4.20261101" },
];

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(FP)]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ D2 · 20261129900200 — HU/TÜV", () => {
  it("① clés : réseau absent → aus ; netz_tuev absente → aucun fait TÜV ; la clé n'allume que lui", async () => {
    await schalter(["tagesbericht:netz_tuev"]);
    expect(await fakten()).toEqual({ aus: true });
    await schalter(["tagesbericht:netz"]);
    expect(await fakten()).toEqual([]);
    await schalter(["tagesbericht:netz", "tagesbericht:netz_wartung"]);
    expect((await fakten()).map((f) => f.typ)).toEqual(["fuhrpark:wartung_faellig"]);
    await schalter(["tagesbericht:netz", "tagesbericht:netz_tuev"]);
    expect((await fakten()).every((f) => f.typ === "fuhrpark:tuev_faellig")).toBe(true);
  });

  it("②③ fenêtre J−30 … J+30, véhicule non stillgelegt ; objet = id.AAAAMMJJ ; rien d'illisible", async () => {
    await schalter(["tagesbericht:netz", "tagesbericht:netz_tuev"]);
    expect(await tuev()).toEqual(ERWARTET);
    for (const f of await tuev()) expect(f.objekt).toMatch(/^[A-Za-z0-9_.-]{1,80}$/);
  });

  it("③ un nouveau cycle HU (TÜV renouvelé, échéance dans 2 ans puis de nouveau proche) = un autre objet", async () => {
    await schalter(["tagesbericht:netz", "tagesbericht:netz_tuev"]);
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'",
      [JSON.stringify({ ...FP, fahrzeuge: [{ id: "fz1", status: "verfuegbar", tuevBis: "2028-12-15" }] })]);
    expect(await tuev()).toEqual([]);
    await q("select set_config('tb.heute', '2028-12-01', false)");
    expect(await tuev()).toEqual([{ typ: "fuhrpark:tuev_faellig", objekt: "fz1.20281215" }]);
    await q("select set_config('tb.heute', '2026-12-01', false)");
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [JSON.stringify(FP)]);
  });

  it("④ le fait ne porte que type et id ; état illisible → [] (jamais d'erreur)", async () => {
    await schalter(["tagesbericht:netz", "tagesbericht:netz_tuev"]);
    const roh = JSON.stringify(await fakten());
    expect(roh).not.toContain(GEHEIM);
    expect(roh).not.toMatch(/ma-7|kennzeichen|marke|notiz|mitarbeiter/);
    await q("update public.app_state set value = 'pas du json' where key = 'state:fuhrpark'");
    expect(await fakten()).toEqual([]);
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [JSON.stringify(FP)]);
  });

  it("⑤ passage complet : sans décision S96 ne produit rien ; avec « ja, stufe 1 » un départ « fahrzeug » ; un dossier en cours l'arrête", async () => {
    await schalter(["tagesbericht:netz", "tagesbericht:netz_tuev"]);
    const gesammelt = ereignisseSammeln([{ gruppe: "fuhrpark", data: await fakten() }]);
    expect(gesammelt.zaehler).toMatchObject({ gruppen: 1, verworfen: 0 });
    const D1 = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
    const lage = (entscheidungen, dossiers = []) => ({ heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
      ablaeufe: [{ id: "fahrzeug", name: "fahrzeug", schritte: [{ nr: 1, funktion_id: "f", titel: "fahrzeug 1", frist_werktage: 1 }] }],
      entscheidungen, glocken: [], dossiers, ereignisse: gesammelt.ereignisse });
    const lauf = (l) => netzLauf({ lage: l, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE }).zeilen.filter((z) => z.quelle.startsWith("ereignis:"));
    expect(NACH_D1).toContain("S96");
    expect(lauf(lage(D1))).toEqual([]);   // RIEN sans la décision de M3
    const mit = [...D1, { draht_id: "S96", entscheidung: "ja", stufe: 1 }];
    const z = lauf(lage(mit));
    expect(z.map((x) => `${x.draht_id}:${x.tun}:${x.ablauf_id}:${x.anlass}`).sort()).toEqual(ERWARTET.map((e) => `S96:starten:fahrzeug:fuhrpark:tuev_faellig:${e.objekt}`).sort());
    for (const x of z) expect(x.stufe).toBe(1);
    // le départ donné par l'app (startAnlass) garde une clé que le moteur reconnaît : le dossier en cours arrête la proposition
    const v = z.find((x) => x.anlass.endsWith(`${UUID}.20261220`));
    const dossier = { id: `funktion_folge:fahrzeug:${kennungAus(startAnlass(v))}`, modell: "fahrzeug", anlass: kennungAus(startAnlass(v)),
      schritte: [{ nr: 1, stand: "offen" }] };
    const danach = lauf(lage(mit, [dossier]));
    expect(danach.some((x) => x.anlass === v.anlass)).toBe(false);
    expect(danach).toHaveLength(ERWARTET.length - 1);
    expect(FEHLENDE_SIGNALE.find((s) => s.von === "ereignis:fuhrpark:tuev_faellig")).toMatchObject({ geliefert: { migration: "20261129900200", schalter: "tagesbericht:netz_tuev" } });
  });

  it("⑥ 900400 inchangé pour Wartung / Versicherung / Bußgeld ; droits ; rejouable ; l'inverse rend 900400 à l'octet", async () => {
    const f = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_ereignisse_fuhrpark()', 'execute') x", [r]).then((x) => x[0].x);
    expect(await f("service_role")).toBe(true);
    expect(await f("authenticated")).toBe(false);
    expect(await f("anon")).toBe(false);
    const d = (await q(`select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_ereignisse_fuhrpark'`))[0];
    expect(d).toEqual({ d: true, c: ["search_path=\"\""] });
    // l'inverse = le corps de 900400, à l'octet (sans son en-tête ni sa garde)
    const corps = (s) => s.slice(s.indexOf("create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()")).trimEnd();
    expect(corps(INV)).toBe(corps(ALT));
    await schalter(["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_tuev"]);
    const vorher = await fakten();
    await db.exec(INV);
    expect(await fakten()).toEqual(vorher.filter((x) => x.typ !== "fuhrpark:tuev_faellig"));
    await db.exec(MIG); await db.exec(MIG);   // rejouable
    expect(await fakten()).toEqual(vorher);
    const code = MIG.replace(/^--.*$/gm, "").replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|cron\.schedule|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|beitrag|kosten|fahrerMaId|kennzeichen|versicherungsnummer|mitarbeiterId|notiz/i);
    expect(code).toMatch(/grant execute on function public\.tagesbericht_netz_ereignisse_fuhrpark\(\) to service_role;/);
  });
});
