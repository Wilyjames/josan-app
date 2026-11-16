// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-r — 20261108260400 : FUITE — le message RETIRÉ
//  du groupe « Dispo » restait lisible (C.aud-droits ms8e / yh6k). Sous un vrai
//  Postgres (PGlite), avec 150100, 240300 et 240500 sous elle.
//  ① avant le retrait, tout membre lit le texte et la pièce jointe
//  ② après le retrait : l'auteur, un membre déjà là, et un membre ARRIVÉ APRÈS
//     ne lisent plus rien (inhalt null, ni texte ni dateiId) ; id, von, ts et
//     zurueckgezogen_am restent ; idem par la lecture « seit »
//  ③ un message non retiré ne change pas
//  Mutant à la fin (tué). Rouge sur l'ancien corps. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const LESEN = "20261108260400_team_dispo_gruppe_lesen_zurueckgezogen.sql";
const INA = { sub: "00000000-0000-4000-8000-00000026a400", email: "ina.neu@t2k.test" };
const GEHEIM = "Geheimer Text 7731";

let db;
let seit;
const alsX = async (wer, fn) => {
  if (wer !== "ina") return als(db, wer, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: INA.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const lesen = (wer, p = null) => alsX(wer, async () => (await eins(db, "select public.dispo_gruppe_lesen($1) r", [p])).r);
const nachricht = async (wer, id, p = null) => (await lesen(wer, p)).nachrichten.find((n) => n.id === id);

beforeAll(async () => {
  expect(migrationsListe()).toContain(LESEN);
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value) values ('file:pdf-z1', $1)",
    [JSON.stringify({ name: "Lohnliste.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" })]);
  seit = (await eins(db, "select now() - interval '1 hour' as t")).t;
  await als(db, "tom", () => db.query("select public.dispo_gruppe_senden('dg-z-1', $1::jsonb)", [JSON.stringify({ text: GEHEIM, dateiId: "pdf-z1" })]));
  await als(db, "tom", () => db.query("select public.dispo_gruppe_senden('dg-z-2', $1::jsonb)", [JSON.stringify({ text: "Bleibt" })]));
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("groupe Dispo · un message retiré ne se lit plus", () => {
  it("① avant le retrait : Eva lit le texte et la pièce", async () => {
    expect((await nachricht("eva", "dg-z-1")).inhalt).toMatchObject({ text: GEHEIM, dateiId: "pdf-z1", dateiName: "Lohnliste.pdf" });
  });

  it("② après le retrait : ni l'auteur, ni Eva, ni Ina (arrivée après) ne lisent rien", async () => {
    expect((await als(db, "tom", () => eins(db, "select public.dispo_gruppe_zurueckziehen('dg-z-1') r"))).r).toBe(true);
    await db.query("insert into auth.users (id, email) values ($1, $2)", [INA.sub, INA.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', 'Ina Neu', true)", [INA.sub, INA.email]);
    for (const wer of ["tom", "eva", "ina"]) {
      for (const p of [null, seit]) {
        const n = await nachricht(wer, "dg-z-1", p);
        expect(n, `${wer} ${p}`).toMatchObject({ id: "dg-z-1", von: KONTEN.tom.sub, inhalt: null });
        expect(n.ts).toBeTruthy();
        expect(n.zurueckgezogen_am).toBeTruthy();
        const alles = JSON.stringify(await lesen(wer, p));
        expect(alles).not.toContain(GEHEIM);
        expect(alles).not.toContain("pdf-z1");
        expect(alles).not.toContain("Lohnliste");
      }
    }
  });

  it("③ un message non retiré ne change pas", async () => {
    expect((await nachricht("ina", "dg-z-2")).inhalt).toEqual({ text: "Bleibt" });
  });

  it("droits inchangés : jamais pour anon", async () => {
    expect(await eins(db, "select has_function_privilege('anon', 'public.dispo_gruppe_lesen(timestamptz)', 'execute') n, has_function_privilege('authenticated', 'public.dispo_gruppe_lesen(timestamptz)', 'execute') a"))
      .toEqual({ n: false, a: true });
  });
});

describe("mutant (tué)", () => {
  it("Z1 l'ancien corps (inhalt tel quel) : le texte retiré revient", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.dispo_gruppe_lesen(timestamptz)'::regprocedure) as d")).d;
    const alt = "case when n.zurueckgezogen_am is null then n.inhalt end";
    expect(def).toContain(alt);
    await db.exec("begin");
    let alles;
    try {
      await db.exec(def.replace(alt, "n.inhalt"));
      await db.query("savepoint geste");
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: INA.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      alles = JSON.stringify((await eins(db, "select public.dispo_gruppe_lesen() r")).r);
      await db.exec("reset role");
    } finally { await db.exec("rollback"); }
    expect(alles).toContain(GEHEIM);
  });
});
