// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point e — 20261108260500 :
//  le groupe « Dispo » accepte Erinnerung, Frage et Aufgabe, sous un vrai
//  Postgres (PGlite), avec 240300 et 240500 sous elle.
//  ① Frage : antworten normalisées (2 à 4, distinctes) ; sinon 22023
//  ② Aufgabe : droit sonder.aufgabe_geben (sinon 42501), titel, faellig lisible
//  ③ Erinnerung : sichtbarAb lisible, rendu en ISO UTC ; dringend = true seul
//  ④ les champs d'une art ne passent qu'avec elle ; PDF sur Frage/Aufgabe, pas sur Erinnerung
//  ⑤ ce que 240300 / 240500 gardent reste gardé
//  Mutants à la fin (chacun tué). Rouge sans 260500. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ARTEN = "20261108260500_team_dispo_gruppe_arten.sql";
const T = KONTEN;

let db;
let seq = 0;
const gruppe = (von, inhalt) => {
  const id = "dg-k7s-" + (++seq);
  return als(db, von, async () => {
    try { return { id, r: (await db.query("select public.dispo_gruppe_senden($1, $2::jsonb) r", [id, JSON.stringify(inhalt)])).rows[0].r }; }
    catch (e) { return e.code; }
  });
};
const inhalt = async (id) => (await eins(db, "select inhalt from public.dispo_gruppe_nachrichten where id = $1", [id])).inhalt;

beforeAll(async () => {
  expect(migrationsListe()).toContain(ARTEN);
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value) values ($1, $2)",
    ["file:pdf-e", JSON.stringify({ name: "Plan.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" })]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("groupe Dispo · Erinnerung, Frage, Aufgabe", () => {
  it("① Frage : antworten normalisées ; sans text ou hors 2..4 → 22023", async () => {
    const g = await gruppe("eva", { art: "frage", text: "Wer fährt?", antworten: [" Ich ", "Du", "Ich", "Keiner"] });
    expect(g.r).toEqual({ id: g.id, neu: true });
    expect(await inhalt(g.id)).toEqual({ art: "frage", text: "Wer fährt?", antworten: ["Ich", "Du", "Keiner"] });
    expect(await gruppe("eva", { art: "frage", text: "", antworten: ["a", "b"] })).toBe("22023");
    expect(await gruppe("eva", { art: "frage", text: "?" })).toBe("22023");
    expect(await gruppe("eva", { art: "frage", text: "?", antworten: ["a", "a"] })).toBe("22023");
    expect(await gruppe("eva", { art: "frage", text: "?", antworten: ["a", "b", "c", "d", "e"] })).toBe("22023");
    expect(await gruppe("eva", { art: "frage", text: "?", antworten: ["a", 2] })).toBe("22023");
    expect(await gruppe("eva", { art: "frage", text: "?", antworten: ["a", "x".repeat(41)] })).toBe("22023");
  });

  it("② Aufgabe : avec le droit (Tom) oui ; sans (Eva) 42501 ; titel et faellig vérifiés", async () => {
    const g = await gruppe("tom", { art: "aufgabe", titel: "Tor 3 prüfen", faellig: "2026-11-13" });
    expect(await inhalt(g.id)).toEqual({ art: "aufgabe", titel: "Tor 3 prüfen", text: "Tor 3 prüfen", faellig: "2026-11-13" });
    expect(await gruppe("eva", { art: "aufgabe", titel: "x" })).toBe("42501");
    expect(await gruppe("tom", { art: "aufgabe", titel: " " })).toBe("22023");
    expect(await gruppe("tom", { art: "aufgabe", titel: "x", faellig: "Freitag" })).toBe("22023");
    const t = await gruppe("tom", { art: "aufgabe", titel: "x", text: "mit Text" });
    expect((await inhalt(t.id)).text).toBe("mit Text");
  });

  it("③ Erinnerung : sichtbarAb lisible, rendu en ISO UTC ; dringend = true seul", async () => {
    const g = await gruppe("eva", { art: "erinnerung", text: "Stundenzettel", sichtbarAb: "2026-11-13T09:00:00+01:00", dringend: true });
    expect(await inhalt(g.id)).toEqual({ art: "erinnerung", text: "Stundenzettel", sichtbarAb: "2026-11-13T08:00:00.000Z", dringend: true });
    expect(await gruppe("eva", { art: "erinnerung", text: "x" })).toBe("22023");
    expect(await gruppe("eva", { art: "erinnerung", text: "x", sichtbarAb: "bald" })).toBe("22023");
    const n = await gruppe("eva", { text: "Achtung", dringend: "ja" });
    expect(await inhalt(n.id)).toEqual({ text: "Achtung" });
  });

  it("④ les champs d'une art ne passent qu'avec elle ; PDF sur Frage et Aufgabe, jamais sur Erinnerung", async () => {
    const g = await gruppe("eva", { text: "nur Text", antworten: ["a", "b"], faellig: "2026-11-13", sichtbarAb: "2026-11-13" });
    expect(await inhalt(g.id)).toEqual({ text: "nur Text" });
    const f = await gruppe("eva", { art: "frage", text: "Plan ok?", antworten: ["Ja", "Nein"], dateiId: "pdf-e" });
    expect(await inhalt(f.id)).toMatchObject({ dateiId: "pdf-e", dateiName: "Plan.pdf" });
    const a = await gruppe("tom", { art: "aufgabe", titel: "Lesen", dateiId: "pdf-e" });
    expect((await inhalt(a.id)).dateiId).toBe("pdf-e");
    expect(await gruppe("eva", { art: "erinnerung", text: "x", sichtbarAb: "2026-11-13", dateiId: "pdf-e" })).toBe("22023");
  });

  it("⑤ les gardes de 240300/240500 restent : non-membre, art inconnue, MA", async () => {
    expect(await gruppe("anna", { art: "frage", text: "?", antworten: ["a", "b"] })).toBe("42501");
    expect(await gruppe("alt", { art: "erinnerung", text: "x", sichtbarAb: "2026-11-13" })).toBe("42501");
    expect(await gruppe("tom", { art: "zauber", text: "x" })).toBe("22023");
    expect(await gruppe("tom", { art: "audio", dateiId: "pdf-e" })).toBe("22023");
  });

  it("droits inchangés : jamais pour anon", async () => {
    expect(await eins(db, "select has_function_privilege('anon', 'public.dispo_gruppe_senden(text, jsonb)', 'execute') as n, has_function_privilege('authenticated', 'public.dispo_gruppe_senden(text, jsonb)', 'execute') as a"))
      .toEqual({ n: false, a: true });
    expect(T.eva.drole).toBe("einsatzleiter");
  });
});

async function unterMutant(wer, [id, inh]) {
  await db.query("savepoint geste");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: T[wer].sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
  let r = "ok";
  try { await db.query("select public.dispo_gruppe_senden($1, $2::jsonb)", [id, JSON.stringify(inh)]); } catch (e) { r = e.code; await db.query("rollback to savepoint geste"); }
  await db.exec("reset role");
  return r;
}
const mutant = async (alt, neu, wer, geste) => {
  const def = (await eins(db, "select pg_get_functiondef('public.dispo_gruppe_senden(text, jsonb)'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try { await db.exec(def.replace(alt, neu)); return await unterMutant(wer, geste); } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("E1 sans le droit d'Aufgabe : Eva donne une Aufgabe", async () => {
    expect(await mutant("if not public.hat_recht('sonder.aufgabe_geben') then", "if false then",
      "eva", ["m-e1", { art: "aufgabe", titel: "x" }])).toBe("ok");
  });
  it("E2 sans la borne des antworten : cinq réponses passent", async () => {
    expect(await mutant("jsonb_array_length(v_ant) > 4", "jsonb_array_length(v_ant) > 9",
      "eva", ["m-e2", { art: "frage", text: "?", antworten: ["a", "b", "c", "d", "e"] }])).toBe("ok");
  });
  it("E3 sans le contrôle de sichtbarAb : une Erinnerung sans instant passe", async () => {
    expect(await mutant("if v_ts is null then raise exception 'Zeitpunkt der Erinnerung fehlt'", "if false then raise exception 'Zeitpunkt der Erinnerung fehlt'",
      "eva", ["m-e3", { art: "erinnerung", text: "x" }])).toBe("ok");
  });
  it("E4 l'ancienne liste (06.11) : la Frage est refusée", async () => {
    expect(await mutant("'verweis', 'frage', 'aufgabe', 'erinnerung') then", "'verweis') then",
      "eva", ["m-e4", { art: "frage", text: "?", antworten: ["a", "b"] }])).toBe("22023");
  });
});
