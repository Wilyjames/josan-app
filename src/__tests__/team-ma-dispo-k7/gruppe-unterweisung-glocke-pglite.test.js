// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-r — 20261108260300 : la cloche « Unterweisung »
//  (AU-05) sous un vrai Postgres (PGlite), avec 203200 et 260200 sous elle.
//  ① une Nachricht mit Lesebestätigung sonne chez chaque AUTRE membre actif,
//     une fois, sans le texte ; pas chez l'auteur, ni chez un membre sorti
//  ② une Nachricht ordinaire ne sonne pas ; le rejeu de la même id non plus
//  ③ la porte de 203200 reste : sans être Verwalter d'une Unterweisung → 42501
//  Mutants à la fin (chacun tué). Rouge sans 260300. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const GLOCKE = "20261108260300_team_gruppe_unterweisung_glocke.sql";
const id = (n) => KONTEN[n].sub;

let db;
let g;
const rpc = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code; } };
const glocken = async (wer) => (await db.query("select quelle_id, titel, text from public.notifications where empfaenger_id = $1 and typ = 'team_unterweisung' order by quelle_id", [id(wer)])).rows;
const senden = (wer, nid, text, best) => rpc(wer, "select public.team_gruppe_senden($1, $2, $3, $4)", [g, nid, text, best]);

beforeAll(async () => {
  expect(migrationsListe()).toContain(GLOCKE);
  db = await weltAufbauen();
  g = (await rpc("tom", "select public.team_gruppe_anlegen('Sicherheit Halle 3', 'unterweisung', $1) r", [[id("eva"), id("anna"), id("ben")]])).rows[0].r;
  await rpc("ben", "select public.team_gruppe_verlassen($1)", [g]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("cloche Unterweisung", () => {
  it("① chaque autre membre actif, une fois, sans le texte", async () => {
    await senden("tom", "unt-000001", "Geheimer Inhalt Helm", true);
    for (const wer of ["eva", "anna"]) {
      const l = await glocken(wer);
      expect(l).toEqual([{ quelle_id: `tg:unt-000001:konto:${id(wer)}`, titel: "Unterweisung · Sicherheit Halle 3", text: "Bitte lesen und bestätigen." }]);
    }
    expect(await glocken("tom")).toEqual([]);
    expect(await glocken("ben")).toEqual([]);                               // sorti (260200)
    expect(JSON.stringify(await db.query("select * from public.notifications where typ = 'team_unterweisung'").then((r) => r.rows))).not.toContain("Geheimer");
  });

  it("② une Nachricht ordinaire ne sonne pas ; le rejeu non plus", async () => {
    await senden("tom", "nor-000001", "Hallo", false);
    await senden("tom", "unt-000001", "Geheimer Inhalt Helm", true);
    expect(await glocken("anna")).toHaveLength(1);
    expect((await db.query("select count(*)::int n from public.notifications where quelle_id like 'tg:nor-%'")).rows[0].n).toBe(0);
  });

  it("G-konto (C.aud-droits) : un membre actif du groupe au compte désactivé ne reçoit aucune cloche", async () => {
    await db.query("update public.profiles set aktiv = false where id = $1", [id("anna")]);
    try {
      await senden("tom", "unt-000003", "Neu", true);
      expect((await glocken("anna")).map((x) => x.quelle_id)).not.toContain(`tg:unt-000003:konto:${id("anna")}`);
      expect((await glocken("eva")).map((x) => x.quelle_id)).toContain(`tg:unt-000003:konto:${id("eva")}`);
    } finally { await db.query("update public.profiles set aktiv = true where id = $1", [id("anna")]); }
  });

  it("③ la porte reste : un membre non Verwalter ne demande pas de Lesebestätigung", async () => {
    expect(await code(senden("anna", "unt-000002", "x", true))).toBe("42501");
    expect((await glocken("eva")).map((x) => x.quelle_id).join()).not.toContain("unt-000002");
  });
});

async function unterMutant(wer, sql, params) {
  await db.query("savepoint geste");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id(wer), role: "authenticated" })]);
  await db.exec("set local role authenticated");
  let r = "ok";
  try { await db.query(sql, params); } catch (e) { r = e.code; await db.query("rollback to savepoint geste"); }
  await db.exec("reset role");
  return r;
}
const mutant = async (alt, neu, nid, best, wer) => {
  const def = (await eins(db, "select pg_get_functiondef('public.team_gruppe_senden(uuid, text, text, boolean)'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await unterMutant("tom", "select public.team_gruppe_senden($1, $2, 'x', $3)", [g, nid, best]);
    return (await db.query("select count(*)::int n from public.notifications where quelle_id = $1", [`tg:${nid}:konto:${id(wer)}`])).rows[0].n;
  } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("G1 sans le filtre d'archive : le membre sorti sonne", async () => {
    expect(await mutant(" and x.ausgetreten_am is null", "", "m-g1-0001", true, "ben")).toBe(1);
  });
  it("G3 sans la garde de compte : le compte désactivé sonne", async () => {
    await db.query("update public.profiles set aktiv = false where id = $1", [id("anna")]);
    try { expect(await mutant("\n                and public.team_gruppe_konto(x.profil) loop", " loop", "m-g3-0001", true, "anna")).toBe(1); }
    finally { await db.query("update public.profiles set aktiv = true where id = $1", [id("anna")]); }
  });
  it("G2 sans la condition Lesebestätigung : une Nachricht ordinaire sonne", async () => {
    expect(await mutant("if coalesce(p_bestaetigung, false) then\n    for m", "if true then\n    for m", "m-g2-0001", false, "anna")).toBe(1);
  });
});
