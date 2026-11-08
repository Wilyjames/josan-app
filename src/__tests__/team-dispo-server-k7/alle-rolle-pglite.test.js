// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point a — 20261108260800 :
//  team_alle_lesen rend le rôle de l'auteur, sous un vrai Postgres (PGlite),
//  monde team-chat-t2.
//  ① auteur Dispo → drole = le code de son drole ; le client l'écrit avec DROLE_LABEL (roles.js), pour les 15
//  ② auteur MA → funktion = la 1re funktion de SA fiche ; rien d'autre de la fiche
//  ③ fiche sans funktion, fiche absente, Stammdaten illisible → clé absente, pas d'erreur
//  ④ droits : non-membre null ; un drole hors forme n'est pas rendu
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
  it("① auteur Dispo : drole = son code, que DROLE_LABEL écrit, pour chacun des 15 droles", async () => {
    expect(DROLES.length).toBe(15);
    for (const d of DROLES) {
      const m = await msg("ro-" + d);
      const drole = (await eins(db, "select drole from public.profiles p join public.team_alle_nachrichten n on n.von = p.id where n.id = $1", ["ro-" + d])).drole;
      expect(m.drole, d).toBe(drole);
      expect(DROLE_LABEL[m.drole], d).toBeTruthy();
      expect(m.funktion).toBeUndefined();
    }
    expect(DROLE_LABEL[(await msg("ro-chefin")).drole]).toBe("Geschäftsführung");
  });

  it("② auteur MA : funktion = la 1re de SA fiche ; ni tel, ni e-mail, ni id de fiche", async () => {
    const a = await msg("ro-anna");
    expect(a).toMatchObject({ wer: "Anna", seite: "baustelle", funktion: "SAKRA" });
    expect(a.drole).toBeUndefined();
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
    expect((await msg("ro-chefin")).drole).toBe("chefin");
    await stamm(SD([{ id: "anna-a", name: "Anna Arndt", funktionen: ["  " + "x".repeat(50)] }]));
    expect((await msg("ro-anna")).funktion).toBe("x".repeat(40));
  });

  it("④ droits : non-membre null ; un drole hors forme n'est pas rendu", async () => {
    const tl = (await eins(db, "select id from public.profiles where drole = 'teamleiter' limit 1")).id;
    await db.query("update public.profiles set drole = $1 where id = $2", ["Team Leiter<script>", tl]);
    expect((await msg("ro-teamleiter")).drole).toBeUndefined();
    await db.query("update public.profiles set drole = 'teamleiter' where id = $1", [tl]);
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

describe("conditions C.aud-droits 9p9o", () => {
  it("a-funktion-dispo : un auteur Dispo sans drole valide, même relié à une fiche, ne reçoit ni drole ni funktion", async () => {
    const tl = (await eins(db, "select id from public.profiles where drole = 'teamleiter' limit 1")).id;
    await stamm(SD([{ id: "tl-x", name: "Tom Leiter", funktionen: ["Bauleiter"] }]));
    await db.query("update public.profiles set drole = null, mitarbeiter_id = 'tl-x' where id = $1", [tl]);
    try {
      const m = await msg("ro-teamleiter");
      expect(m.drole).toBeUndefined();
      expect(m.funktion).toBeUndefined();
      expect(m.seite).toBe("dispo");
    } finally { await db.query("update public.profiles set drole = 'teamleiter', mitarbeiter_id = null where id = $1", [tl]); }
  });
});

describe("mutants (chacun tué)", () => {
  it("A4 funktion sans « auteur Mitarbeiter » : l'auteur Dispo relié à une fiche reçoit une funktion", async () => {
    const tl = (await eins(db, "select id from public.profiles where drole = 'teamleiter' limit 1")).id;
    await stamm(SD([{ id: "tl-x", name: "Tom Leiter", funktionen: ["Bauleiter"] }]));
    await db.query("update public.profiles set drole = null, mitarbeiter_id = 'tl-x' where id = $1", [tl]);
    try {
      expect(await mutant("when p.role::text = 'mitarbeiter' and f.funktion is not null", "when f.funktion is not null",
        "select (select x ->> 'funktion' from jsonb_array_elements(public.team_alle_lesen() -> 'nachrichten') x where x ->> 'id' = 'ro-teamleiter') r"))
        .toBe("Bauleiter");
    } finally { await db.query("update public.profiles set drole = 'teamleiter', mitarbeiter_id = null where id = $1", [tl]); }
  });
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
