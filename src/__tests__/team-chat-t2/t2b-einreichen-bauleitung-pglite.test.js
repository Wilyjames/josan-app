// ============================================================
//  T2-b (B.t2droits, 07.11.2026) — LE ROUTAGE « EINREICHEN → ABTEILUNG »
//  (v16) ET LA BAULEITUNG DANS LE FIL DE CHAQUE BAUSTELLE, sous un vrai
//  Postgres (PGlite) : migration 20261108202000.
//   ① le miroir : EINREICHEN_ZIEL (client) = team_einreichen_ziel (serveur) ;
//     chaque cible est une Abteilung existante (CHAT_ABTEILUNGEN) ou le fil
//     Disposition (D3) ; Urlaub et Krank → Verwaltung (D10).
//   ② la Bauleitung = dispoChatRollen() aux droits standard = team_bauleitung_rollen
//     (rolle_aus_drole) — aucun rôle neuf (D3).
//   ③ team_faden_runde : Dispo actif → la Bauleitung (vorname, profil ; jamais
//     e-mail ni uuid) ; MA planifié → idem ; MA non planifié, compte de test,
//     MA sorti → null ; un id qui n'est pas un fil de chantier → refus.
//   ④ BANC-GARDE (inchangé par le lot) : la Bauleitung lit et écrit le fil.
//  T2_ROT=1 : sans le lot → ①②③ rouges. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, B0, B1 } from "./_welt.js";
import { EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel, BAULEITUNG_DROLES, TEAM_DISPOSITION } from "../../modules/chat/teamRechte.js";
import { CHAT_ABTEILUNGEN, dispoChatRollen } from "../../modules/chat/logic.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

const runde = (name, konv) => als(db, name, async () => (await eins(db, "select public.team_faden_runde($1) as r", [konv])).r);

describe("T2-b ① routage v16 : client = serveur", () => {
  it("la table du serveur est EXACTEMENT EINREICHEN_ZIEL", async () => {
    const zeilen = (await db.query("select art, abteilung from public.team_einreichen_ziel order by art")).rows;
    expect(Object.fromEntries(zeilen.map((z) => [z.art, z.abteilung]))).toEqual({ ...EINREICHEN_ZIEL });
  });
  it("chaque cible est une Abteilung existante ou le fil Disposition — aucune Abteilung neuve (D3)", () => {
    const ids = new Set([...CHAT_ABTEILUNGEN.map((a) => a.id), TEAM_DISPOSITION]);
    for (const ziel of Object.values(EINREICHEN_ZIEL)) expect(ids.has(ziel)).toBe(true);
  });
  it("v16 mot pour mot : Urlaub/Krank/Gespräch/Sonstiges → Verwaltung, Vorschuss → Lohn, Material → Materialwirtschaft, Problem/Schicht-Tausch → Disposition, LN → LN-Management, Tankbeleg → Kraftstoff", () => {
    // Le FIL reste la Verwaltung pour les quatre (miroir serveur ci-dessus). DÉCISION DE LE PROPRIÉTAIRE 09.11.2026
    // (audit fonctions ③) : le libellé nomme TOUS les destinataires — Krank → Verwaltung + Lohn ;
    // Gespräch et Sonstiges → Verwaltung + Geschäftsführung + Einsatzleitung.
    expect(["urlaub", "krank", "gespraech", "sonstiges"].map(einreichenAbteilung)).toEqual(Array(4).fill("verwaltung"));
    expect(["urlaub", "krank", "gespraech", "sonstiges"].map(einreichenAbteilungLabel)).toEqual(["Verwaltung", "Verwaltung & Lohnbuchhaltung",
      "Verwaltung, Geschäftsführung & Einsatzleitung", "Verwaltung, Geschäftsführung & Einsatzleitung"]);
    expect(einreichenAbteilungLabel("vorschuss")).toBe("Lohnbuchhaltung");
    expect(einreichenAbteilungLabel("material")).toBe("Materialwirtschaft");
    expect(["problem", "schicht_tausch"].map(einreichenAbteilungLabel)).toEqual(["Disposition", "Disposition"]);
    expect(einreichenAbteilungLabel("ln")).toBe("LN-Management");
    expect(einreichenAbteilungLabel("tankbeleg")).toBe("Kraftstoff");
    expect(einreichenAbteilung("kraftstoff_anfrage")).toBe(null); // 64mu : hors Team
  });
  it("team_einreichen_abteilung répond au MA comme au client ; une art inconnue → null", async () => {
    const r = await als(db, "ma", async () => (await db.query(
      "select a, public.team_einreichen_abteilung(a) z from unnest($1::text[]) a", [[...Object.keys(EINREICHEN_ZIEL), "unbekannt"]])).rows);
    expect(Object.fromEntries(r.map((x) => [x.a, x.z]))).toEqual({ ...EINREICHEN_ZIEL, unbekannt: null });
  });
  it("la table est fermée en direct (RLS sans policy)", async () => {
    // (le décor accorde les droits de table de Supabase après coup : la RLS sans policy ferme seule)
    expect(await als(db, "ma", async () => (await db.query("select * from public.team_einreichen_ziel").catch(() => ({ rows: [] }))).rows)).toEqual([]);
    expect(await als(db, "master", () => code(db.query("insert into public.team_einreichen_ziel values ('x', 'lohn', null)")))).toBe("42501");
  });
});

describe("T2-b ② la Bauleitung = dispoChatRollen() aux droits standard, aucun rôle neuf", () => {
  it("client : BAULEITUNG_DROLES = dispoChatRollen()", () => {
    expect([...BAULEITUNG_DROLES].sort()).toEqual(dispoChatRollen(undefined));
  });
  it("serveur : team_bauleitung_rollen = rolle_aus_drole(BAULEITUNG_DROLES)", async () => {
    const soll = (await db.query("select distinct public.rolle_aus_drole('disposition', d)::text r from unnest($1::text[]) d order by 1", [[...BAULEITUNG_DROLES]])).rows.map((x) => x.r);
    const ist = (await db.query("select rolle::text r from public.team_bauleitung_rollen order by 1")).rows.map((x) => x.r);
    expect(ist).toEqual(soll);
  });
});

describe("T2-b ③ team_faden_runde : qui voit la Bauleitung d'un fil", () => {
  it("un Dispo actif : la Bauleitung, prénoms seulement, jamais d'e-mail ni d'uuid", async () => {
    const r = await runde("lohn", B0);
    expect(r.konv).toBe(B0);
    expect(r.bauleitung.map((b) => b.drole).sort()).toEqual([...BAULEITUNG_DROLES].sort());
    expect(r.bauleitung.find((b) => b.drole === "einsatzleiter").name).toBe("Eva");
    expect(JSON.stringify(r)).not.toMatch(/@|[0-9a-f]{8}-[0-9a-f]{4}-/);
  });
  it("le MA planifié au bloc : la même Bauleitung", async () => {
    expect((await runde("ma", B0)).bauleitung.length).toBe(BAULEITUNG_DROLES.length);
    expect((await runde("ma2", B1)).bauleitung.length).toBe(BAULEITUNG_DROLES.length);
  });
  it("FUITE : le MA NON planifié au bloc → null (rien du fil d'autrui)", async () => {
    expect(await runde("ma", B1)).toBe(null);
    expect(await runde("ma2", B0)).toBe(null);
  });
  it("le MA sorti, le compte de test, un MA de test → null", async () => {
    expect(await runde("ma_weg", B0)).toBe(null);
    expect(await runde("test", B0)).toBe(null);
    expect(await runde("ma_test", B0)).toBe(null);
  });
  it("un fil qui n'est pas de chantier (Abteilung, privé, injection) → refus 22023", async () => {
    for (const k of ["a_lohn_anna-arndt", "d_s_x_b0_t0_anna-arndt__bert-brandt", "b_x_b0' or '1'='1", ""])
      expect(await als(db, "master", () => code(db.query("select public.team_faden_runde($1)", [k])))).toBe("22023");
  });
  it("anon ne l'appelle pas", async () => {
    await db.exec("set role anon");
    try { expect(await code(db.query("select public.team_faden_runde($1)", [B0]))).toBe("42501"); } finally { await db.exec("reset role"); }
  });
});

describe("T2-b ④ BANC-GARDE : la Bauleitung lit et écrit le fil de chaque Baustelle (inchangé)", () => {
  it.each([...BAULEITUNG_DROLES])("%s lit et écrit chat:konv:b_…", async (d) => {
    const r = await als(db, d, async () => eins(db, "select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", ["chat:konv:" + B1]));
    expect(r).toEqual({ l: true, s: true });
  });
});

