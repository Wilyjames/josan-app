// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point d — 20261108260900 :
//  team_alle_lesen rend le NOMBRE de lecteurs de MES messages (les coches),
//  sous un vrai Postgres (PGlite), monde team-chat-t2.
//  ① mon message : leser = 0, puis 1, puis 2 ; l'auteur ne se compte pas
//  ② le message d'un autre : pas de clé leser ; jamais qui a lu
//  ③ retiré : le nombre reste ; un lecteur sorti compte encore
//  Mutants à la fin (chacun tué). Rouge sans 260900. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-chat-t2/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const LESER = "20261108260900_team_alle_leser.sql";
let db;
beforeAll(async () => {
  expect(migrationsListe()).toContain(LESER);
  db = await weltAufbauen();
  await als(db, "ma", () => db.query("select public.team_alle_senden('le-1', 'Wer liest?')"));
  await als(db, "chefin", () => db.query("select public.team_alle_senden('le-2', 'Info')"));
}, 600000);
afterAll(async () => { await db?.close(); });

const msg = async (wer, id) => (await als(db, wer, async () => (await eins(db, "select public.team_alle_lesen() as r")).r)).nachrichten.find((m) => m.id === id);
const lies = (wer, ids) => als(db, wer, () => db.query("select public.team_alle_gelesen_setzen($1)", [ids]));

describe("Alle · le nombre de lecteurs de mes messages", () => {
  it("① 0, puis 1, puis 2 ; l'auteur ne se compte pas", async () => {
    expect((await msg("ma", "le-1")).leser).toBe(0);
    await lies("ma", ["le-1"]);                         // l'auteur lui-même
    expect((await msg("ma", "le-1")).leser).toBe(0);
    await lies("ma2", ["le-1"]);
    expect((await msg("ma", "le-1")).leser).toBe(1);
    await lies("einsatzleiter", ["le-1"]);
    await lies("einsatzleiter", ["le-1"]);              // rejoué : une fois
    expect((await msg("ma", "le-1")).leser).toBe(2);
  });

  it("② le message d'un autre : pas de leser ; jamais qui a lu", async () => {
    await lies("ma", ["le-2"]);
    const m = await msg("ma", "le-2");
    expect(m.leser).toBeUndefined();
    expect((await msg("ma2", "le-1")).leser).toBeUndefined();
    const r = await als(db, "chefin", async () => (await eins(db, "select public.team_alle_lesen() as r")).r);
    expect(r.nachrichten.find((x) => x.id === "le-2").leser).toBe(1);
    expect(JSON.stringify(r)).not.toMatch(/Bert|Eva|@|[0-9a-f]{8}-[0-9a-f]{4}-/);   // les LECTEURS (Bert, Eva) ne sont jamais nommés
  });

  it("③ retiré : le nombre reste ; un lecteur sorti compte encore", async () => {
    await als(db, "ma", () => db.query("select public.team_alle_zurueckziehen('le-1')"));
    expect(await msg("ma", "le-1")).toMatchObject({ zurueckgezogen: true, leser: 2 });
    await db.query("update public.profiles set aktiv = false where id = $1", [KONTEN.einsatzleiter.sub]);
    expect((await msg("ma", "le-1")).leser).toBe(2);
  });
});

const mutant = async (alt, neu, wer, id) => {
  const def = (await eins(db, "select pg_get_functiondef('public.team_alle_lesen(timestamptz)'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try { await db.exec(def.replace(alt, neu)); return await msg(wer, id); } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("D1 leser pour tous : Bert voit le nombre de lecteurs du message d'Anna", async () => {
    expect((await mutant("|| case when n.von = ich then jsonb_build_object('leser',", "|| case when true then jsonb_build_object('leser',", "ma2", "le-1")).leser).toBe(2);
  });
  it("D2 l'auteur compté : son propre « lu » gonfle le nombre", async () => {
    expect((await mutant("g.nachricht_id = n.id and g.profil <> n.von", "g.nachricht_id = n.id", "ma", "le-1")).leser).toBe(3);
  });
});
