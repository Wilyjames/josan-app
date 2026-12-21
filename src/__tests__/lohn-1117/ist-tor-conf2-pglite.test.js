// hf/1128 (LOHN) · la porte antwortDurchIstzeit (modules/bestaetigung/istzeitTor.js) n'écrit qu'UNE clé : state:conf2.
// Mesuré dans UNE base (PGlite, toutes les migrations du dépôt, droits de PRODUCTION, matrice armée), SANS migration neuve :
//   ③ state:conf2 n'est pas dans la matrice ; le rôle « lohn » l'écrit par REST ;
//   et la matrice ne porte aucun couple « durchfuehrung » sur state:erinner / state:planungsfaelle (rien n'a été semé).
// DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
async function versuch(rolle, key, wert) {
  await db.exec("begin");
  try {
    return await als(db, rolle, async () => {
      await db.exec("savepoint s");
      try {
        await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(wert)]);
        await db.exec("release savepoint s"); return "ok";
      } catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message || e); }
    });
  } finally { await db.exec("rollback"); }
}
beforeAll(async () => { db = await basisAufbauen(); }, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("porte antwortDurchIstzeit · serveur — une clé, aucun couple neuf", () => {
  it("③ state:conf2 est hors matrice et le rôle lohn l'écrit", async () => {
    expect((await q("select count(*)::int as n from public.app_state_schreibmatrix where grundschluessel = 'state:conf2'"))[0].n).toBe(0);
    expect(await versuch("lohn", "state:conf2", { "KW_Testperson": { schichten: {} } })).toBe("ok");
  }, 120_000);
  it("aucun couple « durchfuehrung » semé sur state:erinner ni state:planungsfaelle ; le lohn n'y écrit toujours pas", async () => {
    expect((await q("select count(*)::int as n from public.app_state_schreibmatrix where bereich = 'durchfuehrung' and grundschluessel in ('state:erinner', 'state:planungsfaelle')"))[0].n).toBe(0);
    expect(await versuch("lohn", "state:erinner", { "KW_x": [{ ts: "2026-11-17T10:00:00Z" }] })).toBe("42501");
    expect(await versuch("lohn", "state:planungsfaelle", [{ id: "f1", typ: "erfunden" }])).toBe("42501");
  }, 120_000);
});
