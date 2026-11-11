// ============================================================
//  11.11.2026 · HOTFIX team-glocke — 20261111428000 sous un vrai Postgres (PGlite).
//  Chaque sorte de message Team crée une entrée dans la cloche du DESTINATAIRE,
//  jamais de l'auteur, jamais d'un non-membre, sans le texte, avec un ziel qui
//  ouvre le fil. ROUGE sans 428000 (le constat : aucun typ ne sonne), VERT avec.
//  Interrupteurs AUS → rien ne change. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const HOTFIX = "20261111428000_hotfix_team_glocke.sql";
const id = (n) => KONTEN[n].sub;
const schalter = (db, an) => db.query(
  "insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  [JSON.stringify({ "glocke:team_gruppe": an ? "an" : "aus", "glocke:team_alle": an ? "an" : "aus" })]);
const glocken = async (db, wer, praefix) => (await db.query(
  "select quelle_id, typ, titel, text, ziel from public.notifications where empfaenger_id = $1 and quelle_id like $2 order by quelle_id",
  [id(wer), praefix + "%"])).rows;

async function welt({ ohne = [] } = {}) {
  const db = await weltAufbauen({ ohne });
  await schalter(db, true);
  const rpc = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));
  // un groupe Team : tom (créateur, Verwalter), eva, anna — ben n'en est PAS
  const g = (await rpc("tom", "select public.team_gruppe_anlegen('Halle Nord', 'allgemein', $1) r", [[id("eva"), id("anna")]])).rows[0].r;
  return { db, rpc, g };
}

describe("constat : sans 428000 un message de groupe Team ne sonne chez personne", () => {
  it("rouge avant (la cause du hotfix)", async () => {
    expect(migrationsListe()).toContain(HOTFIX);
    const { db, rpc, g } = await welt({ ohne: [HOTFIX] });
    try {
      await rpc("tom", "select public.team_gruppe_senden($1, 'grp-vorher-1', 'Hallo', false)", [g]);
      await rpc("anna", "select public.team_alle_senden('alle-vorher-1', 'Moin')");
      expect((await db.query("select count(*)::int n from public.notifications where quelle_id like 'tg:%' or quelle_id like 'ta:%'")).rows[0].n).toBe(0);
    } finally { await db.close(); }
  }, 600_000);
});

describe("avec 428000 (interrupteurs AN)", () => {
  let db, rpc, g;
  beforeAll(async () => { ({ db, rpc, g } = await welt()); }, 600_000);
  afterAll(async () => { await db?.close(); });

  it("groupe Team : chaque autre membre, une fois, sans le texte, ziel = le fil", async () => {
    await rpc("tom", "select public.team_gruppe_senden($1, 'grp-000001', 'Geheimer Inhalt', false)", [g]);
    for (const wer of ["eva", "anna"]) {
      const l = await glocken(db, wer, "tg:grp-000001");
      expect(l).toHaveLength(1);
      expect(l[0]).toMatchObject({ quelle_id: `tg:grp-000001:konto:${id(wer)}`, typ: "dispo_nachricht", titel: "Team · Halle Nord", text: "Neue Nachricht von Tom" });
      expect(l[0].ziel).toEqual({ dispoTeam: "g:" + g, team: { art: "gruppe", gruppeId: g } });
    }
    expect(JSON.stringify((await db.query("select titel, text, ziel from public.notifications")).rows)).not.toContain("Geheimer");
  });

  it("l'auteur ne se notifie pas", async () => {
    await rpc("anna", "select public.team_gruppe_senden($1, 'grp-000002', 'Von Anna', false)", [g]);
    expect(await glocken(db, "anna", "tg:grp-000002")).toEqual([]);
    expect(await glocken(db, "tom", "tg:grp-000002")).toHaveLength(1);
  });

  it("un non-destinataire (hors groupe) ne reçoit rien", async () => {
    expect(await glocken(db, "ben", "tg:")).toEqual([]);
  });

  it("Dringend et réponse citée sonnent aussi ; le rejeu ne double pas", async () => {
    await rpc("tom", "select public.team_gruppe_dringend_senden($1, 'grp-000003', 'Sofort')", [g]);
    await rpc("eva", "select public.team_gruppe_zitat_senden($1, 'grp-000004', 'Antwort', 'grp-000001', false)", [g]);
    await rpc("eva", "select public.team_gruppe_zitat_senden($1, 'grp-000004', 'Antwort', 'grp-000001', false)", [g]);
    expect(await glocken(db, "anna", "tg:grp-000003")).toHaveLength(1);
    expect(await glocken(db, "tom", "tg:grp-000004")).toHaveLength(1);
    expect(await glocken(db, "eva", "tg:grp-000004")).toEqual([]);
  });

  it("Alle : chaque autre membre actif, jamais l'auteur, ni compte désactivé ni Testkonto", async () => {
    await rpc("anna", "select public.team_alle_senden('alle-000001', 'An alle')");
    for (const wer of ["tom", "eva", "ben"]) {
      const l = await glocken(db, wer, "ta:alle-000001");
      expect(l).toHaveLength(1);
      expect(l[0].ziel).toEqual({ dispoTeam: "alle", team: { art: "alle" } });
    }
    for (const wer of ["anna", "alt", "probe", "cem"]) expect(await glocken(db, wer, "ta:alle-000001")).toEqual([]);
  });

  it("groupe Dispo (inchangé) : le collègue reçoit, l'auteur non, un Mitarbeiter hors groupe non", async () => {
    await rpc("tom", "select public.dispo_gruppe_senden('dg-000001', '{\"text\":\"Hallo Dispo\"}'::jsonb)");
    expect(await glocken(db, "eva", "dg:dg-000001")).toHaveLength(1);
    expect(await glocken(db, "tom", "dg:dg-000001")).toEqual([]);
    expect(await glocken(db, "anna", "dg:dg-000001")).toEqual([]);
  });

  it("interrupteurs AUS : rien de neuf (avant, mot pour mot)", async () => {
    await schalter(db, false);
    try {
      await rpc("tom", "select public.team_gruppe_senden($1, 'grp-aus-01', 'x', false)", [g]);
      await rpc("anna", "select public.team_alle_senden('alle-aus-01', 'x')");
      expect((await db.query("select count(*)::int n from public.notifications where quelle_id like '%-aus-01:%'")).rows[0].n).toBe(0);
    } finally { await schalter(db, true); }
  });
});
