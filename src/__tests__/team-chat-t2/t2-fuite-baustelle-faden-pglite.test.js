// ============================================================
//  TEAM-CHAT PHASE 2 · BANC DE FUITE (B.t2droits, 07.11.2026) —
//  UN MITARBEITER NE LIT PAS LE FIL D'UNE BAUSTELLE OÙ IL N'EST PAS PLANIFIÉ.
//  Sous un vrai Postgres (PGlite), toutes les migrations du dépôt (arbre
//  ce17d6730 + 20261106140300 + le lot), droits et interrupteurs de prod.
//  Anna est au bloc 0, Bert au bloc 1 ; chaque fil porte un message du bureau.
//  Chaque chemin de lecture est essayé :
//   ① REST app_state (la ligne), app_state_lesbar ;
//   ② la table miroir chat_kv_nachrichten (policy app_state_lesbar(quelle)) ;
//   ③ ÉCRIRE pour devenir « participant » (un message à son vonId dans le fil
//     d'autrui, puis relire) : update, upsert, insert ;
//   ④ team_faden_runde (le lot, T2-b).
//  Témoin : son propre fil reste lisible (sinon le banc mentirait).
//  T2_ROT=1 : ①②③ restent VERTS (la garde de la prod, inchangée) ; ④ rouge.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, B0, B1 } from "./_welt.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

const K0 = "chat:konv:" + B0, K1 = "chat:konv:" + B1;
const zeilen = (name, key) => als(db, name, async () => (await db.query("select key, value from public.app_state where key = $1", [key])).rows);

describe("témoin : le fil de SA Baustelle se lit", () => {
  it("Anna lit b0, Bert lit b1", async () => {
    expect((await zeilen("ma", K0)).length).toBe(1);
    expect((await zeilen("ma2", K1)).length).toBe(1);
  });
});

describe("FUITE ① ② la lecture du fil d'autrui", () => {
  it("REST app_state : aucune ligne ; app_state_lesbar = false", async () => {
    expect(await zeilen("ma", K1)).toEqual([]);
    expect(await zeilen("ma2", K0)).toEqual([]);
    expect(await als(db, "ma", async () => (await eins(db, "select public.app_state_lesbar($1) l", [K1])).l)).toBe(false);
  });
  it("la table miroir chat_kv_nachrichten : aucune ligne du fil d'autrui", async () => {
    const r = await als(db, "ma", async () => (await db.query("select * from public.chat_kv_nachrichten where quelle = $1", [K1]).catch(() => ({ rows: [] }))).rows);
    expect(r).toEqual([]);
  });
});

describe("FUITE ③ écrire pour devenir participant, puis lire", () => {
  const mitMir = JSON.stringify({ messages: [{ id: "m1", vonId: "d:einsatz", vonName: "Eva", text: "Zufahrt Nord gesperrt" },
    { id: "x1", vonId: "anna-a", vonName: "Anna", text: "darf ich mitlesen?" }] });
  it("update : 0 ligne touchée", async () => {
    const r = await als(db, "ma", async () => (await db.query("update public.app_state set value = $2 where key = $1 returning key", [K1, mitMir])).rows);
    expect(r).toEqual([]);
  });
  it("upsert / insert sur la clé existante : refusé", async () => {
    expect(await als(db, "ma", () => code(db.query("insert into public.app_state (key, value, version) values ($1, $2, 2) on conflict (key) do update set value = excluded.value", [K1, mitMir])))).not.toBe("ok");
    expect(await als(db, "ma", () => code(db.query("insert into public.app_state (key, value, version) values ($1, $2, 2)", [K1, mitMir])))).not.toBe("ok");
  });
  it("après les essais : le fil de Bert est intact et toujours fermé à Anna", async () => {
    const roh = (await eins(db, "select value from public.app_state where key = $1", [K1])).value;
    const v = typeof roh === "string" ? JSON.parse(roh) : roh;
    expect(v.messages.map((m) => m.id)).toEqual(["m1"]);
    expect(await zeilen("ma", K1)).toEqual([]);
  });
});

describe("FUITE ④ team_faden_runde (T2-b)", () => {
  it("Anna sur b1, Bert sur b0 → null ; chacun sur le sien → la Bauleitung", async () => {
    const r = (n, k) => als(db, n, async () => (await eins(db, "select public.team_faden_runde($1) r", [k])).r);
    expect(await r("ma", B1)).toBe(null);
    expect(await r("ma2", B0)).toBe(null);
    expect((await r("ma", B0)).bauleitung.length).toBeGreaterThan(0);
  });
});
