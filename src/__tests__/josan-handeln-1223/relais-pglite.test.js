// S2-HANDELN (23.12.2026) — 20261223301000 sur un vrai Postgres (PGlite), comptes inventés : la question, la réponse, le refus, le retrait,
// la question reposée, deux répondants, un Mitarbeiter qui demande ; clé AUS : rien.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, schalter, rpcAls, code, glocken, sqlDatei, sub, KLE } from "./_welt.js";

const DATEI = "20261223301000_josan_relais_voll_1223";
let db;
const ID = "assistent-relais:einsatzleiter:verwaltung:abc";
const FRAGE = { p_id: ID, p_an_profil: "verwaltung", p_frage: "Welche Adresse hat die Baustelle Nord?", p_fakten: ["Ort: Nord"], p_ansicht: "stamm" };
const zahl = async () => (await db.query("select count(*)::int n from public.smart_relais")).rows[0].n;
beforeAll(async () => { db = await welt(); await schalter(db, { "smart.staffelstab_lage": "ein", "glocke:keine_auferstehung_1064": "an" }); }, 600000);
afterAll(async () => { await db?.close(); });

it("clé AUS : 42501 partout, rien n'est rangé, aucune cloche", async () => {
  const eva = rpcAls(db, "eva");
  expect(await code(eva("josan_relais_stellen", FRAGE))).toBe("42501");
  expect(await code(eva("josan_relais_lage"))).toBe("42501");
  expect(await code(eva("josan_relais_beantworten", { p_id: ID, p_antwort: "x" }))).toBe("42501");
  expect([await zahl(), (await glocken(db, "vera", "assistent_relais")).length]).toEqual([0, 0]);
});

describe("clé AN", () => {
  it("la question arrive avec ses faits chez les deux personnes de la Verwaltung, une seule fois", async () => {
    await schalter(db, { [KLE]: "an" });
    const eva = rpcAls(db, "eva");
    expect(await eva("josan_relais_stellen", FRAGE)).toMatchObject({ runde: 1, offen: true });
    expect(await eva("josan_relais_stellen", FRAGE)).toMatchObject({ runde: 1 });
    expect(await zahl()).toBe(1);
    for (const wer of ["vera", "viktor"]) {
      expect((await rpcAls(db, wer)("josan_relais_lage")).wartet).toMatchObject([{ id: ID, von_profil: "einsatzleiter", von_name: "Eva Einsatz", fakten: ["Ort: Nord"], ansicht: "stamm" }]);
      const g = await glocken(db, wer, "assistent_relais");
      expect(g).toHaveLength(1);
      expect(g[0].daten).toMatchObject({ von: "einsatzleiter", antwortKonto: sub("eva"), runde: 1 });
    }
  });
  it("un autre profil ne peut pas répondre ; la première réponse gagne, la seconde n'envoie rien", async () => {
    expect(await code(rpcAls(db, "tom")("josan_relais_beantworten", { p_id: ID, p_antwort: "x" }))).toBe("42501");
    expect(await code(rpcAls(db, "vera")("josan_relais_beantworten", { p_id: ID, p_antwort: " ", p_ausgang: "abgelehnt" }))).toBe("22023");
    expect(await rpcAls(db, "vera")("josan_relais_beantworten", { p_id: ID, p_antwort: "Hauptstraße 1" })).toEqual({ id: ID, beantwortet: 1 });
    expect(await rpcAls(db, "viktor")("josan_relais_beantworten", { p_id: ID, p_antwort: "Nebenstraße 2" })).toEqual({ id: ID, beantwortet: 0, schon: "Hauptstraße 1" });
    const g = await glocken(db, "eva", "assistent_relais");
    expect(g.map((x) => x.text)).toEqual(["Hauptstraße 1"]);
    expect(g[0].daten.ref.relais).toBe(ID);
    expect([(await glocken(db, "vera", "assistent_relais")).length, (await glocken(db, "viktor", "assistent_relais")).length]).toEqual([0, 0]);
    expect((await rpcAls(db, "eva")("josan_relais_lage")).meine[0]).toMatchObject({ antwort: "Hauptstraße 1", ausgang: "antwort", beantwortet_name: "Vera Verwaltung" });
  });
  it("reposée après la réponse : un nouveau tour, la cloche revient, l'ancienne réponse reste lisible ; « erledigt » répond aussi", async () => {
    expect(await rpcAls(db, "eva")("josan_relais_stellen", FRAGE)).toMatchObject({ runde: 2 });
    expect(await glocken(db, "vera", "assistent_relais")).toHaveLength(1);
    expect(await rpcAls(db, "viktor")("josan_relais_beantworten", { p_id: ID, p_antwort: "", p_ausgang: "erledigt" })).toMatchObject({ beantwortet: 1 });
    const m = (await rpcAls(db, "eva")("josan_relais_lage")).meine[0];
    expect(m).toMatchObject({ runde: 2, antwort: "Erledigt.", ausgang: "erledigt" });
    expect(m.frueher.map((x) => x.antwort)).toEqual(["Hauptstraße 1"]);
    expect((await glocken(db, "eva", "assistent_relais")).map((x) => x.text)).toEqual(["Erledigt."]);
  });
  it("le demandeur retire sa question : la cloche s'en va, plus personne ne répond", async () => {
    await rpcAls(db, "eva")("josan_relais_stellen", FRAGE);
    expect(await rpcAls(db, "vera")("josan_relais_zurueckziehen", { p_id: ID })).toMatchObject({ zurueckgezogen: 0 });
    expect(await rpcAls(db, "eva")("josan_relais_zurueckziehen", { p_id: ID })).toMatchObject({ zurueckgezogen: 1 });
    expect(await glocken(db, "vera", "assistent_relais")).toEqual([]);
    expect(await rpcAls(db, "vera")("josan_relais_beantworten", { p_id: ID, p_antwort: "zu spät" })).toMatchObject({ beantwortet: 0 });
  });
  it("un Mitarbeiter demande : la question a un expéditeur, la réponse lui revient", async () => {
    const id = "assistent-relais:mitarbeiter:verwaltung:ma1";
    await rpcAls(db, "anna")("josan_relais_stellen", { p_id: id, p_an_profil: "verwaltung", p_frage: "Fehlt mein Ausweis?" });
    expect((await glocken(db, "vera", "assistent_relais"))[0].daten.von).toBe("mitarbeiter");
    await rpcAls(db, "vera")("josan_relais_beantworten", { p_id: id, p_antwort: "Nein, alles da." });
    expect((await glocken(db, "anna", "assistent_relais")).map((x) => x.text)).toEqual(["Nein, alles da."]);
    expect(await glocken(db, "ben", "assistent_relais")).toEqual([]);
  });
  it("personne au bout : refus dit, rien n'est rangé ; mal formé, inactif, anon : refus", async () => {
    const vor = await zahl();
    expect(await code(rpcAls(db, "eva")("josan_relais_stellen", { ...FRAGE, p_id: "assistent-relais:einsatzleiter:qm:1", p_an_profil: "qm" }))).toBe("P0002");
    expect(await zahl()).toBe(vor);
    expect(await code(rpcAls(db, "eva")("josan_relais_stellen", { ...FRAGE, p_an_profil: "einsatzleiter" }))).toBe("22023");
    expect(await code(rpcAls(db, "alt")("josan_relais_lage"))).toBe("42501");
    expect(await code(rpcAls(db, null)("josan_relais_lage"))).toBe("42501");
  });
});

it("aller, retour, aller ; les portes du 12.11. marchent encore après l'inverse", async () => {
  await db.exec(sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`));
  expect((await rpcAls(db, "eva")("smart_relais_lage")).meine.length).toBeGreaterThan(0);
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  expect((await rpcAls(db, "eva")("josan_relais_lage")).meine[0].ausgang).toBe("antwort");
});
