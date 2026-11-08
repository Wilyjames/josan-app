// ============================================================
//  08.11.2026 · LAUF 4 · B.k7 — 20261108240500 : une PIÈCE JOINTE (PDF) dans le
//  groupe « Dispo », sous un vrai Postgres (PGlite), avec 240300 (B.k5) sous elle.
//  ① un PDF déposé et lisible : dateiId + dateiName posés, le NOM vient du serveur
//  ② un dateiName forgé seul est jeté ; les octets ne sont jamais recopiés
//  ③ pièce absente, illisible, ou id hors forme → refusée
//  ④ pas un PDF → 22023 ; pas sur une audio ni un Verweis
//  ⑤ ce que 240300 garde reste gardé (non-membre, art refusée, Erwähnung)
//  Mutants à la fin (chacun tué). Rouge sans 240500. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ANHANG = "20261108240500_team_dispo_gruppe_anhang.sql";
const T = KONTEN;

let db;
let seq = 0;
const gruppe = (von, inhalt) => {
  const id = "dg-k7-" + (++seq);
  return als(db, von, async () => {
    try { return { id, r: (await db.query("select public.dispo_gruppe_senden($1, $2::jsonb) r", [id, JSON.stringify(inhalt)])).rows[0].r }; }
    catch (e) { return e.code; }
  });
};
const inhalt = async (id) => (await eins(db, "select inhalt from public.dispo_gruppe_nachrichten where id = $1", [id])).inhalt;
const ablegen = (id, f) => db.query("insert into public.app_state (key, value) values ($1, $2)", ["file:" + id, JSON.stringify(f)]);
const PDF = { name: "Plan Baustelle.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };

beforeAll(async () => {
  expect(migrationsListe()).toContain(ANHANG);
  db = await weltAufbauen();
  await ablegen("pdf-1", PDF);
  await ablegen("bild-1", { name: "foto.png", type: "image/png", data: "data:image/png;base64,iVBORw0KGgo=" });
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("groupe Dispo · pièce jointe PDF", () => {
  it("① un PDF déposé : dateiId et dateiName posés, le nom vient de la pièce stockée", async () => {
    const g = await gruppe("tom", { text: "Der Plan", dateiId: "pdf-1", dateiName: "erfunden.exe" });
    expect(g.r).toEqual({ id: g.id, neu: true });
    const i = await inhalt(g.id);
    expect(i).toMatchObject({ text: "Der Plan", dateiId: "pdf-1", dateiName: "Plan Baustelle.pdf" });
    expect(JSON.stringify(i)).not.toContain("JVBERi");                  // jamais les octets
    const e = await gruppe("eva", { art: "empfehlung", titel: "Lesen", dateiId: "pdf-1" });
    expect((await inhalt(e.id)).dateiId).toBe("pdf-1");
  });

  it("A-kopf (C.aud-droits) : inhalt ne porte QUE dateiId et dateiName, rien du kopf stocké", async () => {
    await ablegen("pdf-kopf", { ...PDF, name: "Kopf.pdf", sha256: "ab".repeat(32), groesse: 9 });
    const g = await gruppe("tom", { text: "k", dateiId: "pdf-kopf", type: "image/png", sha256: "x", data: "y", name: "z", groesse: 1 });
    const i = await inhalt(g.id);
    expect(Object.keys(i).sort()).toEqual(["dateiId", "dateiName", "text"]);
    expect(i).toEqual({ text: "k", dateiId: "pdf-kopf", dateiName: "Kopf.pdf" });
  });

  it("② un dateiName forgé seul est jeté", async () => {
    const g = await gruppe("tom", { text: "ohne", dateiName: "x.pdf" });
    expect(await inhalt(g.id)).toEqual({ text: "ohne" });
  });

  it("③ pièce absente, illisible ou id hors forme → refusée", async () => {
    expect(await gruppe("tom", { text: "a", dateiId: "gibts-nicht" })).toBe("42501");
    expect(await gruppe("tom", { text: "a", dateiId: "../state:dispomsgs" })).toBe("22023");
    expect(await gruppe("tom", { text: "a", dateiId: 42 })).toBe("22023");
    expect(await gruppe("tom", { text: "a", dateiId: "x".repeat(81) })).toBe("22023");
    // illisible : la porte app_state_lesbar dit non → 42501
    const def = (await eins(db, "select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) as d")).d;
    await db.exec("begin");
    try {
      await db.exec("create or replace function public.app_state_lesbar(p_key text) returns boolean language sql stable as $$ select p_key <> 'file:pdf-1' $$");
      expect(await unterMutant("tom", ["m-les", { text: "a", dateiId: "pdf-1" }])).toBe("42501");
    } finally { await db.exec("rollback"); }
    expect((await eins(db, "select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) as d")).d).toBe(def);
  });

  it("④ pas un PDF → 22023 ; jamais sur une audio ni un Verweis", async () => {
    expect(await gruppe("tom", { text: "a", dateiId: "bild-1" })).toBe("22023");
    expect(await gruppe("tom", { art: "audio", dateiId: "pdf-1" })).toBe("22023");
    expect(await gruppe("tom", { art: "verweis", verweis: { typ: "x" }, dateiId: "pdf-1" })).toBe("22023");
  });

  it("⑤ les gardes de 240300 restent : non-membre, art refusée, Erwähnung d'un non-membre", async () => {
    expect(await gruppe("anna", { text: "a", dateiId: "pdf-1" })).toBe("42501");
    expect(await gruppe("alt", { text: "a", dateiId: "pdf-1" })).toBe("42501");
    expect(await gruppe("tom", { art: "aufgabe", dateiId: "pdf-1" })).toBe("22023");
    expect(await gruppe("tom", { text: "a", dateiId: "pdf-1", erwaehnt: [T.anna.sub] })).toBe("42501");
    const g = await gruppe("tom", { text: "@Eva", dateiId: "pdf-1", erwaehnt: [T.eva.sub] });
    expect((await inhalt(g.id))).toMatchObject({ dateiId: "pdf-1", erwaehnt: [T.eva.sub] });
  });

  it("droits inchangés : jamais pour anon", async () => {
    expect(await eins(db, "select has_function_privilege('anon', 'public.dispo_gruppe_senden(text, jsonb)', 'execute') as n, has_function_privilege('authenticated', 'public.dispo_gruppe_senden(text, jsonb)', 'execute') as a"))
      .toEqual({ n: false, a: true });
  });
});

// La geste sous mutant, dans la transaction : un savepoint garde la transaction vivante si elle échoue.
async function unterMutant(wer, [id, inh]) {
  await db.query("savepoint geste");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: T[wer].sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
  let r = "ok";
  try { await db.query("select public.dispo_gruppe_senden($1, $2::jsonb)", [id, JSON.stringify(inh)]); } catch (e) { r = e.code; await db.query("rollback to savepoint geste"); }
  await db.exec("reset role");
  return r;
}
const mutant = async (alt, neu, geste) => {
  const def = (await eins(db, "select pg_get_functiondef('public.dispo_gruppe_senden(text, jsonb)'::regprocedure) as d")).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try { await db.exec(def.replace(alt, neu)); return await unterMutant("tom", geste); } finally { await db.exec("rollback"); }
};

describe("mutants (chacun tué)", () => {
  it("A1 sans la vérification d'existence/lecture : une pièce absente passe", async () => {
    expect(await mutant("if v_dkopf is null or not public.app_state_lesbar('file:' || v_did) then", "if false then",
      ["m-a1", { text: "a", dateiId: "gibts-nicht" }])).not.toBe("42501");
  });
  it("A2 sans la vérification du type : une image passe", async () => {
    expect(await mutant("if lower(btrim(coalesce(v_dkopf ->> 'type', ''))) <> 'application/pdf' then", "if false then",
      ["m-a2", { text: "a", dateiId: "bild-1" }])).toBe("ok");
  });
  it("A3 sans la garde de forme : un id hors forme n'est plus 22023", async () => {
    expect(await mutant("if v_did is null or v_did !~ '^[A-Za-z0-9_-]{1,80}$' then", "if false then",
      ["m-a3", { text: "a", dateiId: "../state:dispomsgs" }])).not.toBe("22023");
  });
  it("A4 sans la garde d'art : une audio porte un PDF", async () => {
    // 260500 (y6dp e) : la garde suit DATEI_ARTEN ∩ arts du groupe — même mutation (audio ajoutée).
    expect(await mutant("not in ('nachricht', 'frage', 'aufgabe', 'empfehlung') then", "not in ('nachricht', 'frage', 'aufgabe', 'empfehlung', 'audio') then",
      ["m-a4", { art: "audio", dateiId: "pdf-1" }])).toBe("ok");
  });
});
