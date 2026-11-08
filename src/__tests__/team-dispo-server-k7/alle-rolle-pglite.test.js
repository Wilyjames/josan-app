// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point a — 20261108260800 :
//  team_alle_lesen rend le rôle de l'auteur, sous un vrai Postgres (PGlite),
//  monde team-chat-t2.
//  ① auteur Dispo → rolle = le libellé de DROLE_LABEL (roles.js), pour les 15 droles
//  ② auteur MA → funktion = la 1re funktion de SA fiche ; rien d'autre de la fiche
//  ③ fiche sans funktion, fiche absente, Stammdaten illisible → clé absente, pas d'erreur
//  ④ droits : team_drole_label fermée ; non-membre null
//  Mutants à la fin (chacun tué). Rouge sans 260800. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-chat-t2/_welt.js";
import { DROLES } from "../droits-fuites/_basis.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ROLLE = "20261108260800_team_alle_rolle.sql";
let db;
const SD = (ma) => ({ firma: "Josan", schreibrechte: {}, mitarbeiter: ma });
const stamm = (v) => db.query("update public.app_state set value = $1 where key = 'app:stammdaten'", [typeof v === "string" ? v : JSON.stringify(v)]);
beforeAll(async () => {
  expect(migrationsListe()).toContain(ROLLE);
  db = await weltAufbauen();
  await stamm(SD([
    { id: "anna-a", name: "Anna Arndt", email: "ma@df.test", tel: "0151-000", funktionen: ["SAKRA", "Bauhelfer"] },
    { id: "bert-b", name: "Bert Brandt", email: "ma2@t2.test", funktionen: [] }]));
  for (const d of DROLES) await als(db, d, () => db.query("select public.team_alle_senden($1, $2)", ["ro-" + d, "Hallo"]));
  await als(db, "ma", () => db.query("select public.team_alle_senden('ro-anna', 'Moin')"));
  await als(db, "ma2", () => db.query("select public.team_alle_senden('ro-bert', 'Servus')"));
}, 600000);
afterAll(async () => { await db?.close(); });

const alle = async (wer = "ma2") => (await als(db, wer, async () => (await eins(db, "select public.team_alle_lesen() as r")).r));
const msg = async (id, wer) => (await alle(wer)).nachrichten.find((m) => m.id === id);

describe("Alle · le rôle de l'auteur", () => {
  it("① auteur Dispo : rolle = DROLE_LABEL, pour chacun des 15 droles", async () => {
    expect(DROLES.length).toBe(15);
    for (const d of DROLES) {
      const m = await msg("ro-" + d);
      const drole = (await eins(db, "select drole from public.profiles p join public.team_alle_nachrichten n on n.von = p.id where n.id = $1", ["ro-" + d])).drole;
      expect(m.rolle, d).toBe(DROLE_LABEL[drole]);
      expect(m.funktion).toBeUndefined();
    }
    expect((await msg("ro-chefin")).rolle).toBe("Geschäftsführung");
  });

  it("① le libellé du serveur = DROLE_LABEL de roles.js, mot pour mot, et null pour l'inconnu", async () => {
    for (const [k, v] of Object.entries(DROLE_LABEL)) expect((await eins(db, "select public.team_drole_label($1) l", [k])).l, k).toBe(v);
    expect((await eins(db, "select public.team_drole_label('zauberer') l")).l).toBe(null);
    expect((await eins(db, "select public.team_drole_label(null) l")).l).toBe(null);
  });

  it("② auteur MA : funktion = la 1re de SA fiche ; ni tel, ni e-mail, ni id de fiche", async () => {
    const a = await msg("ro-anna");
    expect(a).toMatchObject({ wer: "Anna", seite: "baustelle", funktion: "SAKRA" });
    expect(a.rolle).toBeUndefined();
    const r = JSON.stringify(await alle());
    expect(r).not.toMatch(/0151|@|anna-a|Bauhelfer/);
  });

  it("③ sans funktion, sans fiche, Stammdaten illisible : clé absente, pas d'erreur", async () => {
    expect((await msg("ro-bert")).funktion).toBeUndefined();
    await stamm(SD([{ id: "anna-a", name: "Anna Arndt", funktionen: [42] }]));
    expect((await msg("ro-anna")).funktion).toBeUndefined();
    await stamm(SD([]));
    expect((await msg("ro-anna")).funktion).toBeUndefined();
    await stamm("kein json {");
    expect((await msg("ro-anna")).funktion).toBeUndefined();
    expect((await msg("ro-chefin")).rolle).toBe("Geschäftsführung");
    await stamm(SD([{ id: "anna-a", name: "Anna Arndt", funktionen: ["  " + "x".repeat(50)] }]));
    expect((await msg("ro-anna")).funktion).toBe("x".repeat(40));
  });

  it("④ droits : team_drole_label fermée ; non-membre null", async () => {
    expect(await eins(db, `select has_function_privilege('anon', 'public.team_drole_label(text)', 'execute') n,
      has_function_privilege('authenticated', 'public.team_drole_label(text)', 'execute') a`)).toEqual({ n: false, a: false });
    for (const n of ["ma_weg", "test", "ma_test"]) expect(await als(db, n, async () => (await eins(db, "select public.team_alle_lesen() as r")).r)).toBe(null);
  });
});

const mutant = async (alt, neu, sql) => {
  const def = (await eins(db, "select pg_get_functiondef('public.team_alle_lesen(timestamptz)'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint g");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma2.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await eins(db, sql)).r; } catch (e) { r = e.code; await db.query("rollback to savepoint g"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("A1 sans le lien fiche = auteur : Bert prend la funktion d'une autre fiche", async () => {
    await stamm(SD([{ id: "x-1", name: "Xaver", funktionen: ["Kranführer"] }, { id: "bert-b", name: "Bert Brandt" }]));
    expect(await mutant("and btrim(coalesce(e ->> 'id', '')) = nullif(btrim(coalesce(p.mitarbeiter_id, '')), '')", "",
      "select (select x ->> 'funktion' from jsonb_array_elements(public.team_alle_lesen() -> 'nachrichten') x where x ->> 'id' = 'ro-bert') r"))
      .toBe("Kranführer");
  });
  it("A2 toute la fiche au lieu de la funktion : le téléphone fuit", async () => {
    await stamm(SD([{ id: "anna-a", name: "Anna Arndt", tel: "0151-000", funktionen: ["SAKRA"] }]));
    expect(await mutant("then jsonb_build_object('funktion', f.funktion)", "then jsonb_build_object('funktion', f.funktion, 'fiche', (select e from jsonb_array_elements(v_sd -> 'mitarbeiter') e limit 1))",
      "select public.team_alle_lesen()::text r")).toMatch(/0151/);
  });
  it("A3 sans la garde de lecture : une Stammdaten illisible casse tout le fil", async () => {
    await stamm("kein json {");
    expect(await mutant("exception when others then v_sd := null;", "exception when division_by_zero then v_sd := null;",
      "select public.team_alle_lesen()::text r")).toBe("22P02");
  });
});
