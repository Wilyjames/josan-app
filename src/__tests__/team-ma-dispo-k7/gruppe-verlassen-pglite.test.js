// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-r — 20261108260200 : « Gruppe verlassen » (CH-06),
//  ARCHIVÉ, sous un vrai Postgres (PGlite), avec 20261108203200 sous elle.
//  ① un MA quitte : il ne lit plus le groupe, n'y écrit plus, le groupe sort de
//     « meine » ; la Dispo voit un membre de moins ; la ligne reste (archive)
//  ② sa confirmation d'Unterweisung reste dans ses Nachweise
//  ③ seulement soi-même : non-membre / déjà sorti → 42501 ; le dernier Verwalter
//     ne part pas (22023) ; un Verwalter part s'il en reste un autre
//  ④ mitglieder_setzen : retirer ARCHIVE (aucune ligne ne disparaît) ; ré-ajouter
//     réactive (pas Verwalter) ; un archivé redevient candidat
//  ⑤ droits : jamais pour anon
//  Mutants à la fin (chacun tué). Rouge sans 260200. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const VERLASSEN = "20261108260200_team_gruppe_verlassen.sql";
const id = (n) => KONTEN[n].sub;

let db;
let g;
const rpc = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));
const wert = async (wer, sql, p) => (await rpc(wer, sql, p)).rows[0].r;
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code; } };
const zeilen = async () => (await eins(db, "select count(*)::int n, count(*) filter (where ausgetreten_am is not null)::int a from public.team_gruppen_mitglieder where gruppe = $1", [g]));

beforeAll(async () => {
  expect(migrationsListe()).toContain(VERLASSEN);
  db = await weltAufbauen();
  g = await wert("tom", "select public.team_gruppe_anlegen('Sicherheit Halle 3', 'unterweisung', $1) r", [[id("eva"), id("anna"), id("ben")]]);
  await rpc("tom", "select public.team_gruppe_senden($1, 'unt-000001', 'Helm tragen', true)", [g]);
  await rpc("anna", "select public.team_gruppe_bestaetigen('unt-000001')");
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Gruppe verlassen · archivé", () => {
  it("① Anna quitte : plus de lecture ni d'écriture, hors de « meine », la ligne reste", async () => {
    expect(await wert("anna", "select public.team_gruppe_verlassen($1) r", [g])).toBe(true);
    expect(await code(rpc("anna", "select public.team_gruppe_lesen($1)", [g]))).toBe("42501");
    expect(await code(rpc("anna", "select public.team_gruppe_senden($1, 'ann-000001', 'Hallo')", [g]))).toBe("42501");
    const meine = await wert("anna", "select public.team_gruppen_meine() r");
    expect(meine.gruppen.map((x) => x.id)).not.toContain(g);
    const l = await wert("tom", "select public.team_gruppe_lesen($1) r", [g]);
    expect(l.mitglieder.map((m) => m.id)).not.toContain(id("anna"));
    expect(l.mitglieder).toHaveLength(3);
    expect((await wert("tom", "select public.team_gruppen_meine() r")).gruppen.find((x) => x.id === g).mitglieder).toBe(3);
    expect(await zeilen()).toEqual({ n: 4, a: 1 });                       // archive, rien d'effacé
  });

  it("② sa confirmation d'Unterweisung reste dans ses Nachweise", async () => {
    const n = (await rpc("anna", "select nachricht_id from public.team_gruppen_meine_nachweise()")).rows.map((x) => x.nachricht_id);
    expect(n).toContain("unt-000001");
  });

  it("③ seulement soi-même ; déjà sorti → 42501 ; le dernier Verwalter reste", async () => {
    expect(await code(rpc("anna", "select public.team_gruppe_verlassen($1)", [g]))).toBe("42501");
    expect(await code(rpc("cem", "select public.team_gruppe_verlassen($1)", [g]))).toBe("42501");
    expect(await code(rpc(null, "select public.team_gruppe_verlassen($1)", [g]))).toBe("42501");
    expect(await code(rpc("tom", "select public.team_gruppe_verlassen($1)", [g]))).toBe("22023");
    await rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', '{}', $2)", [g, [id("tom"), id("eva")]]);
    expect(await wert("eva", "select public.team_gruppe_verlassen($1) r", [g])).toBe(true);
    expect(await wert("tom", "select public.team_gruppe_lesen($1) r", [g]).then((l) => l.mitglieder.map((m) => m.id).sort()))
      .toEqual([id("tom"), id("ben")].sort());
  });

  it("④ mitglieder_setzen : retirer archive, ré-ajouter réactive, l'archivé redevient candidat", async () => {
    const vorher = await zeilen();
    await rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', $2)", [g, [id("ben")]]);
    expect(await zeilen()).toEqual({ n: vorher.n, a: vorher.a + 1 });   // aucune ligne ne disparaît
    expect(await code(rpc("ben", "select public.team_gruppe_lesen($1)", [g]))).toBe("42501");
    const k = (await rpc("tom", "select id from public.team_gruppe_kandidaten($1)", [g])).rows.map((x) => x.id);
    expect(k).toEqual(expect.arrayContaining([id("anna"), id("ben"), id("eva")]));
    await rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, $2)", [g, [id("anna")]]);
    const l = await wert("anna", "select public.team_gruppe_lesen($1) r", [g]);
    expect(l.verwalter).toBe(false);
    expect(l.nachrichten.map((n) => n.id)).toContain("unt-000001");
    expect(await zeilen()).toEqual({ n: vorher.n, a: vorher.a });
  });

  it("⑤ droits : jamais pour anon", async () => {
    expect(await eins(db, "select has_function_privilege('anon', 'public.team_gruppe_verlassen(uuid)', 'execute') n, has_function_privilege('authenticated', 'public.team_gruppe_verlassen(uuid)', 'execute') a"))
      .toEqual({ n: false, a: true });
  });
});

// La geste sous mutant, dans la transaction : un savepoint garde la transaction vivante si elle échoue.
async function unterMutant(wer, sql, params) {
  await db.query("savepoint geste");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id(wer), role: "authenticated" })]);
  await db.exec("set local role authenticated");
  let r = "ok";
  try { await db.query(sql, params); } catch (e) { r = e.code; await db.query("rollback to savepoint geste"); }
  await db.exec("reset role");
  return r;
}
const mutant = async (fn, alt, neu, wer, sql, params) => {
  const def = (await eins(db, `select pg_get_functiondef('public.${fn}'::regprocedure) as d`)).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try { await db.exec(def.replace(alt, neu)); return await unterMutant(wer, sql, params); } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("V1 team_gruppe_mitglied sans le filtre d'archive : l'archivé relit le groupe", async () => {
    expect(await mutant("team_gruppe_mitglied(uuid, uuid)", " and m.ausgetreten_am is null", "", "eva",
      "select public.team_gruppe_lesen($1)", [g])).toBe("ok");
  });
  it("V2 verlassen sans la garde du dernier Verwalter : Tom part seul", async () => {
    expect(await mutant("team_gruppe_verlassen(uuid)", "if v_verwalter and not exists", "if false and not exists", "tom",
      "select public.team_gruppe_verlassen($1)", [g])).toBe("ok");
  });
  it("V3 verlassen sans la garde de membre : un ancien membre « repart »", async () => {
    expect(await mutant("team_gruppe_verlassen(uuid)", "if not found then", "if false then", "eva",
      "select public.team_gruppe_verlassen($1)", [g])).not.toBe("42501");
  });
});
