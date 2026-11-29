// ============================================================
//  20261129901600 (M3 ek9d, 29.11) — les deux tables du Tankbeleg stellvertretend / abgelehnt disent leur classe.
//   ① après toutes les migrations : les deux lignes « betrieb », chacune avec son motif ; betriebsdaten_zaehlen() ne les
//      nomme plus dans « ohne_klasse » ;
//   ② l'inverse retire CES DEUX lignes seulement (le reste du catalogue, les tables et leurs données restent) ; le
//      re-aller les rend ; rejouable deux fois ;
//   ③ la migration ne touche ni table, ni fonction, ni droit, ni donnée : une seule écriture, vers tabellen_klassen.
//  Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES : aucune.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261129901600_kraftstoff_beleg_klassen.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261129901600_kraftstoff_beleg_klassen_inverse.sql"), "utf8");
const ZWEI = ["kraftstoff_beleg_ablehnung", "kraftstoff_beleg_stellvertretend"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const klassen = () => q("select tabelle, klasse, length(begruendung) > 40 motiv from public.tabellen_klassen where tabelle = any($1) order by 1", [ZWEI]);
const gesamt = () => q("select count(*)::int n, md5(string_agg(tabelle || klasse || coalesce(begruendung, ''), '|' order by tabelle)) h from public.tabellen_klassen where tabelle <> all($1)", [ZWEI]);
const ohneKlasse = () => als(db, "chefin", () => q("select public.betriebsdaten_zaehlen() -> 'ohne_klasse' o")).then((r) => r[0].o || []);

beforeAll(async () => { db = await weltAufbauen(); }, 900_000);
afterAll(async () => { await db?.close(); });

describe("20261129901600 · classes des deux tables Kraftstoff", () => {
  it("① deux lignes « betrieb » avec motif ; ohne_klasse ne les nomme plus", async () => {
    expect(await klassen()).toEqual(ZWEI.map((tabelle) => ({ tabelle, klasse: "betrieb", motiv: true })));
    const o = await ohneKlasse();
    for (const t of ZWEI) expect(o, t).not.toContain(t);
  });

  it("② inverse : ces deux lignes seulement ; re-aller ; rejouable", async () => {
    const rest = await gesamt();
    await db.exec(INV);
    expect(await klassen()).toEqual([]);
    expect(await gesamt()).toEqual(rest);
    const o = await ohneKlasse();
    for (const t of ZWEI) expect(o, t).toContain(t);   // la garde du serveur les voit de nouveau
    expect((await q("select count(*)::int n from pg_tables where schemaname = 'public' and tablename = any($1)", [ZWEI]))[0].n).toBe(2);
    await db.exec(MIG); await db.exec(MIG);
    expect(await klassen()).toEqual(ZWEI.map((tabelle) => ({ tabelle, klasse: "betrieb", motiv: true })));
    expect(await gesamt()).toEqual(rest);
  });

  it("③ une seule écriture, vers tabellen_klassen ; ni table, ni fonction, ni droit", () => {
    const code = MIG.replace(/--.*$/gm, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(code.match(/\binsert\s+into\s+public\.(\w+)/gi)).toEqual(["insert into public.tabellen_klassen"]);
    expect(code).not.toMatch(/\b(create|alter|drop|grant|revoke|delete|truncate)\b/i);
    const inv = INV.replace(/--.*$/gm, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(inv.trim()).toBe("delete from public.tabellen_klassen where tabelle in ('', '');");
  });
});
