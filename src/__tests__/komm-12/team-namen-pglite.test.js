// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑦ — 20261109112400 : les noms complets dans Team (team_namen_lesen), sous un vrai Postgres
//  (PGlite), monde team-t2k. Tout est INVENTÉ.
//  ① un Mitarbeiter dont le compte n'a qu'une adresse : le nom de SA FICHE Stammdaten — et rien d'autre de la fiche ;
//  ② un compte avec un vrai nom : ce nom ; sans fiche ni nom : comme avant (tiré de l'e-mail), jamais vide ;
//  ③ Alle (messages) et groupe (messages + membres) ;
//  ④ gardes : non-membre d'un groupe, groupe inconnu, non-membre d'Alle → 42501 (même réponse) ; fil inconnu → 22023 ; anon jamais ;
//  ⑤ lecture seule. Rouge sans 112400 (N_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const NAMEN = "20261109112400_komm12_team_namen.sql";
const ROT = process.env.N_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const namen = (wer, q, grp = null) => r1(wer, "select public.team_namen_lesen($1, $2) r", [q, grp]);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(NAMEN);
  db = await weltAufbauen({ ohne: ROT ? [NAMEN] : [] });
  // Anna : un compte sans nom (l'adresse), une fiche avec son nom complet ET d'autres champs qui ne doivent jamais sortir.
  await db.query("update public.profiles set name = $2 where id = $1", [id("anna"), KONTEN.anna.email]);
  await db.query("update public.profiles set name = '' where id = $1", [id("ben")]);
  await db.query("insert into public.app_state (key, value) values ('app:stammdaten', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna  Arndt-Weber", telefon: "0171 0000000", iban: "DE00 0000", funktionen: ["Sicherungsposten"] }] })]);
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Einsatzleitung Nord', 'allgemein', $1) r", [[id("anna"), id("ben")]]))).rows[0].r;
  await als(db, "anna", () => db.query("select public.team_alle_senden('al_n1', $1::jsonb)", [JSON.stringify({ text: "Hallo" })]));
  await als(db, "tom", () => db.query("select public.team_alle_senden('al_n2', $1::jsonb)", [JSON.stringify({ text: "Moin" })]));
  await als(db, "ben", () => db.query("select public.team_alle_senden('al_n3', $1::jsonb)", [JSON.stringify({ text: "Ok" })]));
  await als(db, "anna", () => db.query("select public.team_gruppe_senden($1, 'grp_n1', 'Bin da', false)", [g]));
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① ② ③ les noms", () => {
  it("Alle : la fiche pour Anna, le nom du compte pour Tom, l'ancien repli pour Ben", async () => {
    const r = await namen("eva", "alle");
    expect(r.nachrichten.al_n1).toBe("Anna Arndt-Weber");
    expect(r.nachrichten.al_n2).toBe("Tom Leiter");
    expect(r.nachrichten.al_n3).toBeTruthy();
    expect(r.nachrichten.al_n3).not.toContain("@");
    expect(r.mitglieder).toEqual({});
  });
  it("rien d'autre de la fiche ne sort", async () => {
    const txt = JSON.stringify(await namen("eva", "alle")) + JSON.stringify(await namen("tom", "gruppe", g));
    for (const x of ["0171", "DE00", "Sicherungsposten", "iban", "telefon", "@"]) expect(txt).not.toContain(x);
  });
  it("groupe : messages et membres", async () => {
    const r = await namen("ben", "gruppe", g);
    expect(r.nachrichten).toEqual({ grp_n1: "Anna Arndt-Weber" });
    expect(r.mitglieder[id("anna")]).toBe("Anna Arndt-Weber");
    expect(r.mitglieder[id("tom")]).toBe("Tom Leiter");
    expect(Object.keys(r.mitglieder).sort()).toEqual([id("anna"), id("ben"), id("tom")].sort());
  });
});

describe("④ gardes", () => {
  it("non-membre, groupe inconnu, inactif, anon → 42501 ; fil inconnu → 22023", async () => {
    expect(await namen("eva", "gruppe", g)).toBe("42501");
    expect(await namen("tom", "gruppe", "6f1c2a7e-0000-4000-8000-000000000099")).toBe("42501");
    expect(await namen("tom", "gruppe", null)).toBe("42501");
    expect(await namen("alt", "alle")).toBe("42501");
    expect(await namen(null, "alle")).toBe("42501");
    expect(await namen("tom", "dm")).toBe("22023");
  });
});

describe("⑤ lecture seule", () => {
  it("la migration : deux fonctions, ni table, ni écriture, ni droit pour anon", () => {
    const sql = readFileSync(new URL("../../../supabase/migrations/" + NAMEN, import.meta.url), "utf8").replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/create\s+table|alter\s+table|\bdelete\b|\bupdate\b|\binsert\b|grant[^;]*on\s+table/i);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
    expect(sql).toMatch(/revoke all on function public\.team_namen_lesen\(text, uuid\) from public, anon;/);
  });
});
