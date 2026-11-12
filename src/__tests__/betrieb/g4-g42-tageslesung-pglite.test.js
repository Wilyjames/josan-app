// ============================================================
//  G4 / G42 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « l'agent de
//  déploiement lit chaque jour des COMPTES seulement ».
//  Script : scripts/betrieb/tageslesung.mjs.
//  ① les dix requêtes tournent sur toutes les migrations, en `transaction read only` ;
//  ② le relevé ne porte que réglages et comptes — aucune valeur d'app_state ne sort ;
//  ③ aucune cible par défaut : sans --ref, ref inconnue ou jeton absent → rien n'est lu ;
//  ④ une requête qui écrit est refusée AVANT la première lecture.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { setzen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { abfragen, lesungNehmen, bericht, zugangPruefen, ERLAUBT } from "../../../scripts/betrieb/tageslesung.mjs";

const GEHEIM = "AUDIT-GEHEIM-Anna-Muster-0151";
let db;
const lesen = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  db = await r32Base();
  await setzen(db, "state:audit_tageslesung", { name: GEHEIM });
  await db.query(`insert into public.kv_spiegel_fehler (domaene, schluessel, meldung) values ('chat', 'chat:konv:x', $1)`, [GEHEIM]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G4 / G42 · la lecture quotidienne", () => {
  let b;
  it("① les dix requêtes tournent, en lecture seule", async () => {
    const l = await lesungNehmen(lesen);
    expect(Object.keys(l)).toEqual(Object.keys(abfragen()));
    b = bericht(l);
    expect(b.zaehler.app_state_schluessel).toBeGreaterThan(0);
    expect(b.zaehler.kv_spiegel_fehler_24h).toBe(1);
    expect(b.kv_spiegel_fehler_7d_je_domaene).toEqual({ chat: 1 });
    expect(Object.keys(b.schalter.c15).length).toBeGreaterThan(0);
  });
  it("② réglages et comptes seulement : aucune valeur, aucun message ne sort", () => {
    const s = JSON.stringify(b);
    expect(s).not.toContain(GEHEIM);
    expect(s).not.toContain("chat:konv:x");
    for (const v of Object.values(b.zaehler)) expect(typeof v).toBe("number");
  });
  it("③ aucune cible par défaut", () => {
    expect(zugangPruefen([], { SUPABASE_ACCESS_TOKEN: "x", SUPABASE_PROJECT_REF: ERLAUBT[1] })).toMatchObject({ exit: 2 });
    expect(zugangPruefen(["--ref", "irgendwas"], { SUPABASE_ACCESS_TOKEN: "x" })).toMatchObject({ exit: 2 });
    expect(zugangPruefen(["--ref", ERLAUBT[0]], {})).toMatchObject({ exit: 1 });
    const r = spawnSync(process.execPath, ["scripts/betrieb/tageslesung.mjs"], { encoding: "utf8", env: { PATH: process.env.PATH, SUPABASE_ACCESS_TOKEN: "x" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/--ref fehlt/);
  });
  it("④ une requête qui écrit est refusée avant toute lecture", async () => {
    let gelesen = 0;
    const zaehlend = async (sql) => { gelesen += 1; return lesen(sql); };
    await expect(lesungNehmen(zaehlend, { a: "select 1 as x", b: "delete from public.app_state" })).rejects.toThrow();
    expect(gelesen).toBe(0);
  });
});
