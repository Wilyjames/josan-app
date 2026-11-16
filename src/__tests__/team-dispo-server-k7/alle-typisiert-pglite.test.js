// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point c — 20261108260600 :
//  le fil « Alle Mitarbeiter » type ses messages (Erinnerung + Frist + erledigt,
//  Dringend), sous un vrai Postgres (PGlite), monde team-chat-t2.
//  ① team_alle_senden(id, inhalt) : Erinnerung avec Frist, Dringend ; gardes 22023
//  ② l'ancienne (id, text) reste une Nachricht ; une Nachricht garde ses clés
//  ③ erledigt : personnel, définitif, seulement sur une Erinnerung non retirée
//  ④ droits : non-membre 42501, id d'autrui 42501, tables fermées, anon jamais
//  Mutants à la fin (chacun tué). Rouge sans 260600. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-chat-t2/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const TYP = "20261108260600_team_alle_typisiert.sql";
let db;
beforeAll(async () => {
  expect(migrationsListe()).toContain(TYP);
  db = await weltAufbauen();
}, 600000);
afterAll(async () => { await db?.close(); });

const karte = (name, id, inhalt) => als(db, name, () => db.query("select public.team_alle_senden($1, $2::jsonb) r", [id, JSON.stringify(inhalt)])
  .then((x) => x.rows[0].r, (e) => e.code));
const lesen = async (name, id) => (await als(db, name, async () => (await eins(db, "select public.team_alle_lesen() as r")).r)).nachrichten.find((m) => m.id === id);
const erledigt = (name, id) => als(db, name, () => db.query("select public.team_alle_erledigt_setzen($1) r", [id]).then((x) => x.rows[0].r, (e) => e.code));

describe("Alle · messages typés", () => {
  it("① Erinnerung avec Frist, Dringend ; rejeu sans doublon", async () => {
    expect(await karte("chefin", "a-er", { art: "erinnerung", text: "Stundenzettel abgeben", frist: "2026-11-13", dringend: true }))
      .toEqual({ id: "a-er", neu: true });
    expect(await lesen("ma", "a-er")).toMatchObject({ art: "erinnerung", frist: "2026-11-13", erledigt: false, dringend: true, text: "Stundenzettel abgeben", mein: false });
    expect(await karte("chefin", "a-er", { art: "erinnerung", text: "x", frist: "2026-11-14" })).toEqual({ id: "a-er", neu: false });
    expect(await karte("ma", "a-dr", { text: "Kran steht still", dringend: true })).toEqual({ id: "a-dr", neu: true });
    const d = await lesen("chefin", "a-dr");
    expect(d.dringend).toBe(true);
    expect(d.art).toBeUndefined();
  });

  it("① gardes : art inconnue, Frist absente/illisible, Frist sur Nachricht, texte → 22023 ; dringend non booléen jeté", async () => {
    expect(await karte("ma", "a-g1", { art: "aufgabe", text: "x" })).toBe("22023");
    expect(await karte("ma", "a-g2", { art: "erinnerung", text: "x" })).toBe("22023");
    expect(await karte("ma", "a-g3", { art: "erinnerung", text: "x", frist: "Freitag" })).toBe("22023");
    expect(await karte("ma", "a-g4", { text: "x", frist: "2026-11-13" })).toBe("22023");
    expect(await karte("ma", "a-g5", { text: "  " })).toBe("22023");
    expect(await karte("ma", "a-g6", { text: 42 })).toBe("22023");
    expect(await karte("ma", "a-g7", { text: "x".repeat(2001) })).toBe("22023");
    await karte("ma", "a-g8", { text: "nicht dringend", dringend: "ja" });
    expect((await lesen("ma", "a-g8")).dringend).toBeUndefined();
  });

  it("② l'ancienne (id, text) reste une Nachricht ; une Nachricht garde EXACTEMENT ses clés", async () => {
    expect(await als(db, "ma2", async () => (await eins(db, "select public.team_alle_senden($1, $2) r", ["a-alt", "Servus"])).r)).toEqual({ id: "a-alt", neu: true });
    expect(await eins(db, "select art, dringend, frist from public.team_alle_nachrichten where id = 'a-alt'")).toEqual({ art: "nachricht", dringend: false, frist: null });
    expect(Object.keys(await lesen("ma", "a-alt")).sort()).toEqual(["gelesen", "id", "mein", "seite", "text", "ts", "wer", "zurueckgezogen"]);
  });

  it("③ erledigt : personnel et définitif ; pas sur une Nachricht ni une Erinnerung retirée", async () => {
    expect(await erledigt("ma", "a-er")).toBe(true);
    expect(await erledigt("ma", "a-er")).toBe(false);
    expect((await lesen("ma", "a-er")).erledigt).toBe(true);
    expect((await lesen("ma2", "a-er")).erledigt).toBe(false);          // personne ne voit qui a coché
    expect(await erledigt("ma", "a-alt")).toBe("22023");
    expect(await erledigt("ma", "gibts-nicht")).toBe("22023");
    await karte("chefin", "a-er2", { art: "erinnerung", text: "weg", frist: "2026-11-20" });
    expect(await als(db, "chefin", async () => (await eins(db, "select public.team_alle_zurueckziehen('a-er2') r")).r)).toBe(true);
    expect(await erledigt("ma", "a-er2")).toBe("22023");
    expect(await lesen("ma", "a-er2")).toMatchObject({ zurueckgezogen: true, text: null, frist: null });
    const r = await als(db, "ma2", async () => (await eins(db, "select public.team_alle_lesen() as r")).r);
    expect(JSON.stringify(r)).not.toMatch(/@|[0-9a-f]{8}-[0-9a-f]{4}-/);
  });

  it("④ droits : non-membres, id d'autrui, tables fermées, anon", async () => {
    for (const n of ["ma_weg", "test", "ma_test"]) {
      expect(await karte(n, "a-n-" + n, { text: "x" })).toBe("42501");
      expect(await erledigt(n, "a-er")).toBe("42501");
    }
    expect(await karte("ma2", "a-er", { art: "erinnerung", text: "gefälscht", frist: "2026-11-13" })).toBe("42501");
    expect(await als(db, "ma", () => code(db.query("insert into public.team_alle_erledigt (nachricht_id, profil) values ('a-er', $1)", [KONTEN.ma2.sub])))).toBe("42501");
    expect(await als(db, "master", async () => (await db.query("select * from public.team_alle_erledigt")).rows)).toEqual([]);
    expect(await eins(db, `select has_function_privilege('anon', 'public.team_alle_senden(text, jsonb)', 'execute') s,
      has_function_privilege('anon', 'public.team_alle_erledigt_setzen(text)', 'execute') e,
      has_function_privilege('authenticated', 'public.team_alle_erledigt_setzen(text)', 'execute') a`)).toEqual({ s: false, e: false, a: true });
  });
});

const mutant = async (fn, alt, neu, wer, sql, p) => {
  const def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint g");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows[0].r; } catch (e) { r = e.code; await db.query("rollback to savepoint g"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("C1 sans la garde de membre : un MA sorti envoie une carte", async () => {
    expect(await mutant("public.team_alle_senden(text, jsonb)", "if ich is null or not public.team_alle_mitglied(ich) then", "if ich is null then",
      "ma_weg", "select public.team_alle_senden('m-c1', '{\"text\":\"x\"}'::jsonb) r")).toEqual({ id: "m-c1", neu: true });
  });
  it("C2 sans la garde d'art de l'erledigt : une Nachricht se coche", async () => {
    expect(await mutant("public.team_alle_erledigt_setzen(text)", "n.art = 'erinnerung' and ", "",
      "ma", "select public.team_alle_erledigt_setzen('a-alt') r")).toBe(true);
  });
  it("C3 erledigt de n'importe qui : ma2 voit la coche de ma", async () => {
    expect(await mutant("public.team_alle_lesen(timestamptz)", "e.nachricht_id = n.id and e.profil = ich", "e.nachricht_id = n.id",
      "ma2", "select (select x -> 'erledigt' from jsonb_array_elements(public.team_alle_lesen() -> 'nachrichten') x where x ->> 'id' = 'a-er') r")).toBe(true);
  });
  it("C4 sans la garde Frist/Nachricht : la Frist est jetée en silence au lieu de 22023", async () => {
    expect(await mutant("public.team_alle_senden(text, jsonb)", "elsif coalesce(p_inhalt ->> 'frist', '') <> '' then", "elsif false then",
      "ma", "select public.team_alle_senden('m-c4', '{\"text\":\"x\",\"frist\":\"2026-11-13\"}'::jsonb) r")).toEqual({ id: "m-c4", neu: true });
  });
});
