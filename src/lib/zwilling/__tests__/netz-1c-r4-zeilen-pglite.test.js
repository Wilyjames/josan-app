// ============================================================
//  R4 (réserve de M3, n1cs, 28.11.2026) — « le noyau produit 6 lignes sur 28 que la base rejette ».
//  Reproduit en pglite, SANS aucun contenu de staging : une LAGE réaliste (les 48 modèles et 15 fonctions du staging
//  en fixture, toutes les Glocken que les liens lisent, des ids d'objet tels que l'app les forme — avec espace, tréma,
//  « | », virgule, très longs —, des dossiers, les faits D2), puis :
//   ① CHAQUE ligne de netzLauf passe le contrôle de la base : 0 « ungueltig » ;
//   ② la cause : un id d'objet de Glocke hors du motif d'Anlass ; assaini, il donne une clé stable ;
//   ③ le contrôle du noyau (zeileFehler) et celui de tagesbericht_netz_vorschlaege_schreiben disent la même chose,
//      ligne par ligne, sur des lignes fautives fabriquées ;
//   ④ les lignes refusées par le noyau sont comptées par motif dans p_zaehler — des nombres seulement.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzLauf, zeileFehler, objektSauber } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const FIX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"), "utf8"));
const GLOCKEN = [...new Set(DRAHT_VORSCHLAEGE.filter((d) => d.von.startsWith("glocke:")).map((d) => d.von.slice(7)))];
// des ids d'objet tels que l'app les forme (plaques, clés composées, textes) — inventés
const IDS = ["u1", "DA-ERB 550", "tb:wg:2026-12-01:Müller", "abw|ma-7|2026-12", "a,b", "x".repeat(260), "ma@konto", "✓", "",
  "tagesbericht:vertretung:f1:2026-12-01", "funktion_folge:neue_baustelle:b1#2"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schreiben = async (z, n = {}) => (await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r",
  [JSON.stringify(z), "2026-12-01T10:00:00Z", JSON.stringify(n)]))[0].r;
let lauf;

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select '2026-12-01'::date $$`);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an","tagesbericht:ablauf":"an","tagesbericht:netz":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  for (const f of FIX.funktionen) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict do nothing", [f.id, f.name, f.position]);
  for (const m of FIX.modelle) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [m.id, m.name, JSON.stringify(m.schritte)]);
  await q("insert into public.tagesbericht_draht_entscheidungen (draht_id, entscheidung, stufe) select key, value ->> 'entscheidung', (value ->> 'stufe')::int from jsonb_each($1::jsonb) on conflict do nothing",
    [JSON.stringify(ENTSCHEIDUNGEN.entscheidungen)]);
  const empf = (await q("select id from public.profiles order by id limit 1"))[0].id;
  let i = 0;
  for (const typ of GLOCKEN) for (const id of IDS) {
    i += 1;
    await q("insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id, created_at) values ($1, $2, 't', 't', $3, '2026-12-01T08:00:00Z')",
      [empf, typ, id === "" ? null : `${id}#${i}`]);
  }
  const ketten = FIX.modelle.slice(0, 12).map((m, k) => ({ id: `funktion_folge:${m.id}:anlass_${k}`, kette: "funktion_folge", abgebrochen: null,
    kontext: { folge: { modell: { id: m.id } } }, schritte: m.schritte.map((s, j) => ({ code: `folge_${j + 1}`, stand: j < k % m.schritte.length ? "erledigt" : "offen" })) }));
  await q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ketten)]);
  // monde daté du 01.12 : curseur des Glocken posé avant lui (la fenêtre par défaut now() - 1 jour vieillit ; fiche rouges-1202)
  await q("update public.tagesbericht_netz_uhr set glocken_bis = '2026-11-30T00:00:00Z' where id = 1");
  const lage = (await q("select public.tagesbericht_netz_lage('2999-01-01'::timestamptz) r"))[0].r;
  lage.ereignisse = [{ typ: "fuhrpark:wartung_faellig", objekt: "w1" }, { typ: "rechnung:storno", objekt: "RE_2026_1" }];
  lauf = netzLauf({ lage, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("R4 · chaque ligne du noyau passe le contrôle de la base", () => {
  it("① une LAGE réaliste : des centaines de lignes, 0 ungueltig, rien d'abgewiesen", async () => {
    expect(lauf.zeilen.length).toBeGreaterThan(100);
    for (const z of lauf.zeilen) expect(zeileFehler(z), JSON.stringify(z)).toBeNull();
    expect(lauf.zaehler.abgewiesen).toBe(0);
    const r = await schreiben(lauf.zeilen, lauf.zaehler);
    expect(r.ungueltig).toBe(0);
    // M3 (08.12) 20261208014700 : une Glocke fz_protokoll ne vaut que pour l'Ablauf du TYPE du protocole ; ce monde n'a aucun
    // protocole dans state:fuhrpark → ses lignes R17 / R18 sont « unpassend » (comptées, jamais écrites) (hier : neu + schon_da seuls)
    const fz = lauf.zeilen.filter((z) => z.quelle === "glocke:fz_protokoll" && ["fahrzeug_nehmen", "fahrzeug_rueckgabe"].includes(z.ablauf_id)).length;
    expect(r.unpassend || 0).toBe(fz);
    expect(r.neu + r.schon_da + (r.unpassend || 0)).toBe(lauf.zeilen.length);
  });

  it("② la cause : l'id d'objet d'une Glocke ; assaini, il est stable et passe", () => {
    const vorher = (roh) => `arbeitsunfall:${roh}`;
    expect(/^[A-Za-z0-9_:#./-]{1,200}$/.test(vorher("DA-ERB 550"))).toBe(false);   // ce que le noyau d'avant envoyait
    expect(/^[A-Za-z0-9_:#./-]{1,200}$/.test(vorher("x".repeat(260)))).toBe(false);
    expect(objektSauber("DA-ERB 550")).toBe("DA-ERB_550");
    expect(objektSauber("abw|ma-7|2026-12")).toBe("abw_ma-7_2026-12");
    expect(objektSauber("tb:wg:2026-12-01:Müller")).toBe("tb:wg:2026-12-01:M_ller");
    expect(objektSauber("x".repeat(260))).toHaveLength(120);
    expect(objektSauber("✓")).toBeNull();
    expect(objektSauber(null)).toBeNull();
    expect(objektSauber("DA-ERB 550")).toBe(objektSauber("DA-ERB 550"));
    expect(lauf.zeilen.some((z) => z.anlass.includes("DA-ERB_550"))).toBe(true);
  });

  it("③ noyau et base disent la même chose, ligne par ligne", async () => {
    const gut = { tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1", quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1 };
    const faelle = [gut, { ...gut, tun: "loeschen" }, { ...gut, ablauf_id: "Böse" }, { ...gut, ablauf_id: "x" }, { ...gut, nr: 9 }, { ...gut, nr: 0 },
      { ...gut, anlass: "a b" }, { ...gut, anlass: "a".repeat(201) }, { ...gut, quelle: "Glocke:x" }, { ...gut, quelle: "glocke:" + "x".repeat(121) },
      { ...gut, draht_id: "s07" }, { ...gut, draht_id: null }, { ...gut, stufe: 2 }, { ...gut, stufe: 0 }, { ...gut, nr: 8, tun: "melden" }];
    for (const [i, z] of faelle.entries()) {
      const zz = zeileFehler(z) ? z : { ...z, anlass: `${z.anlass}-${i}` };   // une ligne valide : une clé neuve (pas « schon_da »)
      const r = await schreiben([zz]);
      expect(r.ungueltig === 1, `${i} ${JSON.stringify(z).slice(0, 80)}`).toBe(zeileFehler(zz) !== null);
    }
  });

  it("④ refusées par le noyau : comptées par motif, en nombres, et gardées par la base dans letzte_zaehler", async () => {
    const lage = { heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
      ablaeufe: [{ id: "Böse_Kennung", name: "x", schritte: [{ nr: 1, funktion_id: "f", titel: "x 1", frist_werktage: 1 }] }],
      entscheidungen: [{ draht_id: "Z99", entscheidung: "ja", stufe: 1 }], glocken: [{ typ: "x_y", objekt: "o1" }], dossiers: [] };
    const r = netzLauf({ lage, register: [], vorschlaege: [{ id: "Z99", von: "glocke:x_y", nach: "Böse_Kennung", wirkung: "startet" }] });
    expect(r.zeilen).toEqual([]);
    expect(r.zaehler).toMatchObject({ abgewiesen: 1, abgewiesen_ablauf_id: 1 });
    for (const [k, v] of Object.entries(r.zaehler)) {
      expect(k).toMatch(/^[a-z_]{1,30}$/);
      expect(["number", "boolean", "string"]).toContain(typeof v);
    }
    await schreiben([], r.zaehler);
    const u = (await q("select letzte_zaehler z from public.tagesbericht_netz_uhr"))[0].z;
    expect(u).toMatchObject({ abgewiesen: 1, abgewiesen_ablauf_id: 1 });
  });
});
