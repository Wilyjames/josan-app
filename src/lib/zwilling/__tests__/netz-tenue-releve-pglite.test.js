// ============================================================
//  NETZ — scripts/betrieb/netz-tenue-releve.sql (M3 t33p) : âge des propositions ouvertes + tailles, NOMBRES seulement.
//   ① les colonnes exactes ; les tranches d'âge justes ; aucune chaîne hors des noms de sorte, de geste, de mesure ;
//   ② READ ONLY : la transaction refuse toute écriture, et le script n'en contient aucune ; rien ne change après lui.
//  Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const SQL = fs.readFileSync(path.join(process.cwd(), "scripts/betrieb/netz-tenue-releve.sql"), "utf8");
const GEHEIM = "GEHEIM-ANLASS";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const spiel = async () => (await db.exec(SQL)).filter((r) => Array.isArray(r.fields) && r.fields.length);

beforeAll(async () => {
  db = await weltAufbauen();
  const alt = (tage) => `now() - interval '${tage} days'`;
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe, stand, erstellt_am) values
    ('starten', 'fahrzeug', null, 'fuhrpark:tuev_faellig:${GEHEIM}1', 'ereignis:fuhrpark:tuev_faellig', 'S96', 1, 'offen', now() - interval '2 hours'),
    ('starten', 'fahrzeug', null, 'fuhrpark:tuev_faellig:${GEHEIM}2', 'ereignis:fuhrpark:tuev_faellig', 'S96', 1, 'offen', ${alt(3)}),
    ('starten', 'arbeitsunfall', null, 'arbeitsunfall:${GEHEIM}3', 'glocke:arbeitsunfall', 'S07', 1, 'offen', ${alt(10)}),
    ('starten', 'arbeitsunfall', null, 'arbeitsunfall:${GEHEIM}4', 'glocke:arbeitsunfall', 'S07', 1, 'offen', ${alt(20)}),
    ('melden', 'arbeitsunfall', 2, 'arbeitsunfall:${GEHEIM}5', 'glocke:arbeitsunfall', null, 1, 'offen', ${alt(45)}),
    ('starten', 'ust_bwa', null, 'monatlich:2026-11', 'kalender:monatlich', 'S48', 1, 'verworfen', ${alt(40)})`);
  await q("insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ fahrzeuge: [{ id: "a" }, { id: "b" }], ereignisse: [{ id: "e" }], versicherungen: [], protokolle: [{ id: "p" }, { id: "q" }, { id: "r" }] })]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · relevé de tenue de route (scripts/betrieb/netz-tenue-releve.sql)", () => {
  it("① âge par tranche, par sorte et geste ; décisions ; tailles — des nombres seulement", async () => {
    const [alter, stand, groessen] = await spiel();
    expect(alter.fields.map((f) => f.name)).toEqual(["sorte", "tun", "unter_1_tag", "tage_1_7", "tage_7_14", "tage_14_30", "ueber_30_tage", "offen"]);
    expect(alter.rows).toEqual([
      { sorte: "ereignis", tun: "starten", unter_1_tag: 1, tage_1_7: 1, tage_7_14: 0, tage_14_30: 0, ueber_30_tage: 0, offen: 2 },
      { sorte: "glocke", tun: "melden", unter_1_tag: 0, tage_1_7: 0, tage_7_14: 0, tage_14_30: 0, ueber_30_tage: 1, offen: 1 },
      { sorte: "glocke", tun: "starten", unter_1_tag: 0, tage_1_7: 0, tage_7_14: 1, tage_14_30: 1, ueber_30_tage: 0, offen: 2 },
    ]);
    expect(stand.rows).toEqual([{ stand: "offen", anzahl: 5 }, { stand: "verworfen", anzahl: 1 }]);
    const g = Object.fromEntries(groessen.rows.map((r) => [r.mass, r.anzahl]));
    expect(g).toMatchObject({ "fuhrpark.fahrzeuge": 2, "fuhrpark.ereignisse": 1, "fuhrpark.versicherungen": 0, "fuhrpark.protokolle": 3, "rechnreg.rows": 0 });
    for (const v of Object.values(g)) expect(Number.isInteger(v)).toBe(true);
    const roh = JSON.stringify([alter.rows, stand.rows, groessen.rows]);
    expect(roh).not.toMatch(new RegExp(`${GEHEIM}|monatlich:2026|S96|S07|arbeitsunfall|fahrzeug"`));
  });

  it("② READ ONLY : aucune écriture possible ni écrite ; rien ne change", async () => {
    const vorher = await q("select count(*)::int n, max(erstellt_am) m from public.tagesbericht_netz_vorschlaege");
    await spiel();
    expect(await q("select count(*)::int n, max(erstellt_am) m from public.tagesbericht_netz_vorschlaege")).toEqual(vorher);
    const code = SQL.replace(/--.*$/gm, "");
    expect(code).toMatch(/^\s*begin transaction read only;/m);
    expect(code).not.toMatch(/\b(insert|update|delete|drop|alter|create|grant|commit)\b/i);
    // la garde de Postgres elle-même : une écriture dans la même transaction est refusée
    await db.exec("begin transaction read only");
    await expect(db.exec("update public.tagesbericht_netz_vorschlaege set stand = stand")).rejects.toThrow(/read-only/i);
    await db.exec("rollback");
  });
});
