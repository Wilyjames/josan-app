// ============================================================
//  T2-i (B.t2droits, 07.11.2026) — LE CANAL « ALLE MITARBEITER », sous un
//  vrai Postgres (PGlite) : migration 20261108202200.
//   ① D6 : TOUT le monde écrit — les 15 profils Dispo ET les Mitarbeiter
//     Baustelle ; tous lisent tout ; « N Dispo · M Baustelle ».
//   ② non-membres : MA sorti, compte de test (Dispo et MA) → null / refus.
//   ③ l'expéditeur vient de auth.uid() ; une id d'autrui ne s'écrase pas ;
//     retirer = sa propre nouvelle seulement, et le texte disparaît.
//   ④ données : jamais d'e-mail ni d'uuid ; personne ne voit qui a lu.
//   ⑤ FUITE : le canal n'ouvre aucun fil Dispo (dispo_gruppe, state:dispomsgs)
//     ni le fil d'une Baustelle où le MA n'est pas planifié.
//  T2_ROT=1 : sans le lot → rouge. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, B1, KONTEN } from "./_welt.js";
import { DROLES } from "../droits-fuites/_basis.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

const senden = (name, id, text) => als(db, name, async () => (await eins(db, "select public.team_alle_senden($1, $2) as r", [id, text])).r);
const lesen = (name) => als(db, name, async () => (await eins(db, "select public.team_alle_lesen() as r")).r);

describe("T2-i ① D6 : tout le monde écrit, tout le monde lit", () => {
  it("chaque profil Dispo écrit", async () => {
    for (const d of DROLES) expect(await senden(d, "n-" + d, `Hallo von ${d}`)).toEqual({ id: "n-" + d, neu: true });
  });
  it("les Mitarbeiter Baustelle écrivent", async () => {
    expect(await senden("ma", "n-anna", "Guten Morgen zusammen")).toEqual({ id: "n-anna", neu: true });
    expect(await senden("ma2", "n-bert", "Servus")).toEqual({ id: "n-bert", neu: true });
  });
  it("tous lisent les 17 messages ; seite dispo|baustelle ; le compteur", async () => {
    for (const n of [...DROLES, "ma", "ma2"]) {
      const r = await lesen(n);
      expect(r.nachrichten.length).toBe(17);
      expect(r.zaehler).toEqual({ dispo: 15, baustelle: 2 });
    }
    const r = await lesen("ma");
    expect(r.nachrichten.find((m) => m.id === "n-anna")).toMatchObject({ wer: "Anna", seite: "baustelle", mein: true });
    expect(r.nachrichten.find((m) => m.id === "n-einsatzleiter")).toMatchObject({ wer: "Eva", seite: "dispo", mein: false, gelesen: false });
  });
  it("rejeu de la même id : pas de doublon", async () => {
    expect(await senden("ma", "n-anna", "Guten Morgen zusammen")).toEqual({ id: "n-anna", neu: false });
  });
  it("texte vide ou trop long → 22023", async () => {
    expect(await als(db, "ma", () => code(db.query("select public.team_alle_senden('n-leer', '   ')")))).toBe("22023");
    expect(await als(db, "ma", () => code(db.query("select public.team_alle_senden('n-lang', $1)", ["x".repeat(2001)])))).toBe("22023");
  });
});

describe("T2-i ② les non-membres", () => {
  it("MA sorti, compte de test Dispo, MA de test : lecture null, écriture refusée", async () => {
    for (const n of ["ma_weg", "test", "ma_test"]) {
      expect(await lesen(n)).toBe(null);
      expect(await als(db, n, () => code(db.query("select public.team_alle_senden($1, 'x')", ["n-" + n])))).toBe("42501");
      expect(await als(db, n, () => code(db.query("select public.team_alle_gelesen_setzen(array['n-anna'])")))).toBe("42501");
    }
  });
  it("anon n'appelle rien", async () => {
    await db.exec("set role anon");
    try { expect(await code(db.query("select public.team_alle_lesen()"))).toBe("42501"); } finally { await db.exec("reset role"); }
  });
});

describe("T2-i ③ l'expéditeur, l'id d'autrui, le retrait", () => {
  it("l'expéditeur est auth.uid() ; une id d'autrui ne s'écrase pas", async () => {
    expect(await als(db, "ma2", () => code(db.query("select public.team_alle_senden('n-anna', 'gefälscht')")))).toBe("42501");
    expect(await eins(db, "select von, text from public.team_alle_nachrichten where id = 'n-anna'")).toEqual({ von: KONTEN.ma.sub, text: "Guten Morgen zusammen" });
  });
  it("Bert ne retire pas le message d'Anna ; Anna retire le sien, le texte disparaît pour tous", async () => {
    expect(await als(db, "ma2", async () => (await eins(db, "select public.team_alle_zurueckziehen('n-anna') r")).r)).toBe(false);
    expect(await als(db, "ma", async () => (await eins(db, "select public.team_alle_zurueckziehen('n-anna') r")).r)).toBe(true);
    const m = (await lesen("master")).nachrichten.find((x) => x.id === "n-anna");
    expect(m).toMatchObject({ zurueckgezogen: true, text: null });
  });
  it("la table est fermée en direct", async () => {
    expect(await als(db, "ma", () => code(db.query("insert into public.team_alle_nachrichten (id, von, text) values ('n-dir', $1, 'x')", [KONTEN.ma2.sub])))).toBe("42501");
    expect(await als(db, "master", async () => (await db.query("select * from public.team_alle_nachrichten")).rows)).toEqual([]);
  });
});

describe("T2-i ④ données : personne ne voit qui a lu", () => {
  it("gelesen = MON état seulement ; ni e-mail ni uuid", async () => {
    expect(await als(db, "ma", async () => (await eins(db, "select public.team_alle_gelesen_setzen(array['n-einsatzleiter', 'n-bert']) r")).r)).toBe(2);
    expect((await lesen("ma")).nachrichten.find((m) => m.id === "n-bert").gelesen).toBe(true);
    expect((await lesen("ma2")).nachrichten.find((m) => m.id === "n-einsatzleiter").gelesen).toBe(false);
    const r = await lesen("ma2");
    expect(JSON.stringify(r)).not.toMatch(/@|[0-9a-f]{8}-[0-9a-f]{4}-/);
    // 260800 (y6dp a) : l'auteur Dispo porte son rôle (le code du drole) — toujours ni e-mail ni uuid.
    expect(Object.keys(r.nachrichten[0]).sort()).toEqual(["drole", "gelesen", "id", "mein", "seite", "text", "ts", "wer", "zurueckgezogen"]);
  });
});

describe("T2-i ⑤ FUITE : le canal n'ouvre aucun autre fil", () => {
  it("le MA ne lit toujours pas le groupe Dispo ni state:dispomsgs", async () => {
    expect(await als(db, "ma", async () => (await eins(db, "select public.dispo_gruppe_lesen() r")).r)).toBe(null);
    expect(await als(db, "ma", () => code(db.query("select public.dispo_gruppe_senden('x', '{\"text\":\"x\"}'::jsonb)")))).toBe("42501");
    expect(await als(db, "ma", async () => (await eins(db, "select public.app_state_lesbar('state:dispomsgs') l")).l)).toBe(false);
  });
  it("le MA ne lit toujours pas le fil d'une Baustelle où il n'est pas planifié", async () => {
    expect(await als(db, "ma", async () => (await db.query("select key from public.app_state where key = $1", ["chat:konv:" + B1])).rows)).toEqual([]);
  });
});
