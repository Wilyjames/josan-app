// 17.11.2026 (mesure M6.CTRL, hf/1126 cand6) · la porte bestaetigungRepository.antwortDurchIstzeit déclare le domaine
// « durchfuehrung » sur le repository de la Bestätigung ; la matrice du serveur, dérivée du code au niveau du fichier,
// doit porter les trois couples state:erinner | planungsfaelle | warueck × durchfuehrung (20261117100100).
// Ce banc mesure, dans UNE base (PGlite, toutes les migrations, droits de PRODUCTION, matrice armée) :
//   ① AVEC la migration, les trois couples sont semés ; rejouable ; le ROLLBACK les retire, eux seuls ;
//   ② tous les rôles × les trois clés, écriture REST, SANS (ROLLBACK dans une transaction annulée) puis AVEC :
//      ce qui change est dit ici, nom par nom — rien d'autre ne bouge ;
//   ③ state:conf2, la seule clé que la porte écrit : hors matrice, identique sans et avec.
// DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261117100100_ist_schritte_schreibmatrix.sql";
const KEYS = ["state:erinner", "state:planungsfaelle", "state:warueck"];
const ROLLBACK = `delete from public.app_state_schreibmatrix
 where bereich = 'durchfuehrung' and grundschluessel in ('state:erinner', 'state:planungsfaelle', 'state:warueck')`;
const WERT = { "state:erinner": { "KW_x": [{ ts: "2026-11-17T10:00:00Z" }] }, "state:planungsfaelle": [{ id: "f1", typ: "erfunden" }], "state:warueck": [{ id: "r1", text: "erfunden" }], "state:conf2": { "KW_Testperson": { schichten: {} } } };

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const paare = async () => (await q("select grundschluessel || '|' || bereich as p from public.app_state_schreibmatrix where grundschluessel = any($1) order by 1", [KEYS])).map((r) => r.p);

/** L'écriture REST d'un rôle sur une clé, dans une transaction ANNULÉE : « ok » ou le code. */
async function versuch(rolle, key, { ohne = false } = {}) {
  await db.exec("begin");
  try {
    if (ohne) await db.exec(ROLLBACK);
    return await als(db, rolle, async () => {
      await db.exec("savepoint s");
      try {
        await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(WERT[key])]);
        await db.exec("release savepoint s"); return "ok";
      } catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message || e); }
    });
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => { db = await basisAufbauen(); }, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("matrice du serveur · les trois couples de la porte antwortDurchIstzeit — 20261117100100", () => {
  it("① les trois couples sont semés ; rejouable ; le ROLLBACK ne retire qu'eux", async () => {
    const mit = await paare();
    for (const k of KEYS) expect(mit).toContain(`${k}|durchfuehrung`);
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    const alle = async () => (await q("select count(*)::int as n from public.app_state_schreibmatrix"))[0].n;
    const n = await alle();
    await db.exec("begin");
    try {
      await db.exec(sql);
      expect([await alle(), await paare()]).toEqual([n, mit]);
      await db.exec(ROLLBACK);
      expect(await alle()).toBe(n - 3);
      expect(await paare()).toEqual(mit.filter((p) => !p.endsWith("|durchfuehrung")));
      await db.exec(sql);
      expect([await alle(), await paare()]).toEqual([n, mit]);
    } finally { await db.exec("rollback"); }
  }, 120_000);

  it("② tous les rôles × les trois clés, SANS puis AVEC : seul le Lohn change, sur erinner et planungsfaelle (42501 → ok) ; personne ne perd", async () => {
    const wandel = [], verlust = [];
    for (const rolle of [...DROLES, "ma"]) for (const key of KEYS) {
      const ohne = await versuch(rolle, key, { ohne: true }), mit = await versuch(rolle, key);
      if (ohne !== mit) wandel.push(`${rolle} ${key} : ${ohne} → ${mit}`);
      if (ohne === "ok" && mit !== "ok") verlust.push(`${rolle} ${key}`);
    }
    expect(verlust).toEqual([]);
    // MESURÉ (droits de production) : la migration n'ouvre que le Lohn, sur deux clés. Le teamleiter ne change pas,
    // et state:warueck ne change pour personne (ses autres domaines décident déjà).
    expect(wandel.sort()).toEqual(["lohn state:erinner : 42501 → ok", "lohn state:planungsfaelle : 42501 → ok"]);
    const tl = {}, lw = [await versuch("lohn", "state:warueck", { ohne: true }), await versuch("lohn", "state:warueck")];
    for (const key of KEYS) tl[key] = [await versuch("teamleiter", key, { ohne: true }), await versuch("teamleiter", key)];
    expect(lw[0]).toBe(lw[1]);
    for (const key of KEYS) expect(tl[key][0], key).toBe(tl[key][1]);
    if (process.env.MATRIX_TABELLE) fs.writeFileSync(process.env.MATRIX_TABELLE, JSON.stringify({ lohnWarueck: lw, teamleiter: tl }));
  }, 600_000);

  it("③ state:conf2 — la seule clé que la porte écrit — n'est pas dans la matrice : le Lohn l'écrit sans comme avec", async () => {
    expect((await q("select count(*)::int as n from public.app_state_schreibmatrix where grundschluessel = 'state:conf2'"))[0].n).toBe(0);
    const ohne = await versuch("lohn", "state:conf2", { ohne: true }), mit = await versuch("lohn", "state:conf2");
    expect([ohne, mit]).toEqual(["ok", "ok"]);
  }, 120_000);
});
