// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑥ — 20261109112200 : modifier un message de Team, sous un vrai Postgres (PGlite),
//  monde team-t2k. Tout est INVENTÉ.
//  ① les quatre fils (Ganzes Team, Alle, groupe Team, message direct) : l'auteur modifie, le nouveau texte se lit,
//     l'ancien est gardé dans team_nachricht_versionen, bearbeitet_am est posé ;
//  ② le même texte → rien n'est écrit ; deux modifications → deux versions ;
//  ③ gardes : pas l'auteur / pas membre / inconnu → 42501 ; après 15 min, retiré, pas un texte, Unterweisung confirmée,
//     texte vide ou trop long, fil inconnu → 22023 ; anon jamais ;
//  ④ lecture { id : bearbeitet_am } ; ⑤ aucun droit direct sur la table d'historique ; la migration n'efface rien.
//  Rouge sans 112200 (B_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const BEARB = "20261109112200_komm12_nachricht_bearbeiten.sql";
const ROT = process.env.B_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0] && x.rows[0].r, (e) => e.code);
const bearb = (wer, q, mid, t) => r1(wer, "select public.team_nachricht_bearbeiten($1, $2, $3) r", [q, mid, t]);
const lesen = (wer, q, grp = null) => r1(wer, "select public.team_bearbeitet_lesen($1, $2) r", [q, grp]);
const versionen = async (q, mid) => (await db.query("select text_vorher from public.team_nachricht_versionen where quelle = $1 and nachricht = $2 order by id", [q, mid])).rows.map((x) => x.text_vorher);
const dmText = async (mid) => { const v = (await eins(db, "select value from public.app_state where key = 'state:dispomsgs'")).value; return JSON.parse(v).find((m) => m.id === mid); };

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(BEARB);
  db = await weltAufbauen({ ohne: ROT ? [BEARB] : [] });
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Einsatzleitung Nord', 'allgemein', $1) r", [[id("anna"), id("eva")]]))).rows[0].r;
  await als(db, "tom", () => db.query("select public.dispo_gruppe_senden('dg_001', $1::jsonb)", [JSON.stringify({ text: "Morgen 6 Uhr Halle 3" })]));
  await als(db, "tom", () => db.query("select public.team_alle_senden('al_001', $1::jsonb)", [JSON.stringify({ text: "Gleissperrung ab Montag" })]));
  await als(db, "tom", () => db.query("select public.team_gruppe_senden($1, 'grp_b01', 'Wer fährt Freitag?', false)", [g]));
  await als(db, "tom", () => db.query("select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify({ id: "dm_b01", art: "nachricht", text: "Kannst du kurz anrufen?", to: [KONTEN.eva.email] })]));
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① les quatre fils", () => {
  it("Ganzes Team", async () => {
    expect(await bearb("tom", "dispo_gruppe", "dg_001", "  Morgen 7 Uhr Halle 3 ")).toMatchObject({ quelle: "dispo_gruppe", id: "dg_001", neu: true });
    const n = await eins(db, "select inhalt ->> 'text' t, bearbeitet_am from public.dispo_gruppe_nachrichten where id = 'dg_001'");
    expect(n.t).toBe("Morgen 7 Uhr Halle 3"); expect(n.bearbeitet_am).toBeTruthy();
    expect(await versionen("dispo_gruppe", "dg_001")).toEqual(["Morgen 6 Uhr Halle 3"]);
  });
  it("Alle", async () => {
    expect((await bearb("tom", "alle", "al_001", "Gleissperrung ab Dienstag")).neu).toBe(true);
    expect((await eins(db, "select text from public.team_alle_nachrichten where id = 'al_001'")).text).toBe("Gleissperrung ab Dienstag");
    expect(await versionen("alle", "al_001")).toEqual(["Gleissperrung ab Montag"]);
  });
  it("groupe Team", async () => {
    expect((await bearb("tom", "gruppe", "grp_b01", "Wer fährt Samstag?")).neu).toBe(true);
    expect((await eins(db, "select text from public.team_gruppen_nachrichten where id = 'grp_b01'")).text).toBe("Wer fährt Samstag?");
  });
  it("message direct : le texte change dans la liste, bearbeitetAm voyage dans le message ; rien d'autre ne bouge", async () => {
    const vor = await dmText("dm_b01");
    expect((await bearb("tom", "dm", "dm_b01", "Kannst du heute anrufen?")).neu).toBe(true);
    const nach = await dmText("dm_b01");
    expect(nach.text).toBe("Kannst du heute anrufen?");
    expect(typeof nach.bearbeitetAm).toBe("string");
    expect({ ...nach, text: vor.text, bearbeitetAm: undefined }).toEqual({ ...vor, bearbeitetAm: undefined });
    expect(await versionen("dm", "dm_b01")).toEqual(["Kannst du kurz anrufen?"]);
  });
});

describe("② rejouer", () => {
  it("le même texte : rien n'est écrit ; une deuxième modification : une deuxième version", async () => {
    expect(await bearb("tom", "alle", "al_001", "Gleissperrung ab Dienstag")).toEqual({ quelle: "alle", id: "al_001", neu: false });
    expect(await versionen("alle", "al_001")).toHaveLength(1);
    await bearb("tom", "alle", "al_001", "Gleissperrung ab Mittwoch");
    expect(await versionen("alle", "al_001")).toEqual(["Gleissperrung ab Montag", "Gleissperrung ab Dienstag"]);
  });
});

describe("③ gardes", () => {
  it("pas l'auteur, pas membre, inconnu, anon → 42501", async () => {
    expect(await bearb("eva", "dispo_gruppe", "dg_001", "x")).toBe("42501");
    expect(await bearb("anna", "alle", "al_001", "x")).toBe("42501");
    expect(await bearb("anna", "gruppe", "grp_b01", "x")).toBe("42501");
    expect(await bearb("ben", "gruppe", "grp_b01", "x")).toBe("42501");
    expect(await bearb("eva", "dm", "dm_b01", "x")).toBe("42501");
    expect(await bearb("tom", "alle", "gibts_nicht", "x")).toBe("42501");
    expect(await bearb(null, "alle", "al_001", "x")).toBe("42501");
    expect(await bearb("alt", "dispo_gruppe", "dg_001", "x")).toBe("42501");
  });
  it("après 15 minutes → 22023 ; rien n'est écrit", async () => {
    await als(db, "tom", () => db.query("select public.team_alle_senden('al_alt', $1::jsonb)", [JSON.stringify({ text: "Alt" })]));
    await db.query("update public.team_alle_nachrichten set ts = now() - interval '16 minutes' where id = 'al_alt'");
    expect(await bearb("tom", "alle", "al_alt", "Neu")).toBe("22023");
    expect((await eins(db, "select text from public.team_alle_nachrichten where id = 'al_alt'")).text).toBe("Alt");
  });
  it("retiré, vide, trop long, fil inconnu → 22023", async () => {
    await als(db, "tom", () => db.query("select public.team_alle_senden('al_weg', $1::jsonb)", [JSON.stringify({ text: "Weg" })]));
    await als(db, "tom", () => db.query("select public.team_alle_zurueckziehen('al_weg')"));
    expect(await bearb("tom", "alle", "al_weg", "Neu")).toBe("22023");
    expect(await bearb("tom", "alle", "al_001", "   ")).toBe("22023");
    expect(await bearb("tom", "alle", "al_001", "x".repeat(2001))).toBe("22023");
    expect(await bearb("tom", "irgendwas", "al_001", "x")).toBe("22023");
  });
  it("Unterweisung déjà confirmée → 22023", async () => {
    const u = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Unterweisung Gleis', 'unterweisung', $1) r", [[id("anna")]]))).rows[0].r;
    await als(db, "tom", () => db.query("select public.team_gruppe_senden($1, 'grp_unt', 'Bitte lesen und bestätigen', true)", [u]));
    await als(db, "anna", () => db.query("select public.team_gruppe_bestaetigen('grp_unt')"));
    expect(await bearb("tom", "gruppe", "grp_unt", "Geändert")).toBe("22023");
  });
});

describe("④ ⑤ lecture et droits", () => {
  it("{ id : bearbeitet_am } pour mon fil ; non-membre → 42501", async () => {
    expect(Object.keys(await lesen("eva", "dispo_gruppe"))).toEqual(["dg_001"]);
    expect(Object.keys(await lesen("anna", "alle"))).toContain("al_001");
    expect(Object.keys(await lesen("anna", "gruppe", g))).toEqual(["grp_b01"]);
    expect(await lesen("ben", "gruppe", g)).toBe("42501");
    expect(await lesen("anna", "dispo_gruppe")).toBe("42501");
    expect(await lesen("tom", "dm")).toBe("22023");
  });
  it("l'historique : aucun accès direct ; la migration n'efface rien et n'écrit dans aucune table d'avant", async () => {
    const sicht = await als(db, "tom", () => db.query("select * from public.team_nachricht_versionen")).then((x) => x.rows.length, (e) => e.code);
    expect([0, "42501"]).toContain(sicht);
    const weg = await als(db, "tom", () => db.query("delete from public.team_nachricht_versionen")).then((x) => x.affectedRows, (e) => e.code);
    expect([0, "42501"]).toContain(weg);
    const sql = readFileSync(new URL("../../../supabase/migrations/" + BEARB, import.meta.url), "utf8").replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/\bdelete\b|\btruncate\b|drop\s+(table|column|function)/i);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
    expect(sql).toMatch(/insert into public\.tabellen_klassen/);
  });
});
