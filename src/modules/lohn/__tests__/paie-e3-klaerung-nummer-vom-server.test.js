// ============================================================
//  paie E3 (10.11.2026) — LE NUMÉRO D'UN CAS DE KLÄRUNG VIENT DU SERVEUR
//  QUAND IL RÉPOND, DU CLIENT SINON (comme hier).
//
//  CAS CHIFFRÉ (hier) : deux postes de la Lohnbuchhaltung lisent la même liste
//  (dernier numéro K-2026-10-007) et ouvrent chacun un cas d'octobre : les deux
//  calculent K-2026-10-008. Seul le gardien unique du domaine empêchait que les
//  deux s'écrivent. Avec la RPC (migration 20261110121000), le premier reçoit
//  008, le second 009.
//
//  ① la règle pure `nummerWaehlen` ;
//  ② `anlegen` par la porte réelle (magasin en mémoire) : le numéro du serveur
//    est porté par le cas ; le serveur muet → le numéro du client ; le même
//    cas (rejeu) est demandé sous le MÊME fall_id que celui qui est écrit ;
//  ③ `serverNummer` : en démonstration ou hors équipe, aucun appel.
//  Le côté serveur : src/__tests__/paie-1011/lohn-klaerung-nummer-pglite.test.js
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";

globalThis.__pe3 = { antworten: [], rufe: [] };
vi.mock("../klaerungNummer.js", async (orig) => {
  const echt = await orig();
  return { ...echt, serverNummer: async (fallId, monat) => { globalThis.__pe3.rufe.push({ fallId, monat }); return globalThis.__pe3.antworten.length ? globalThis.__pe3.antworten.shift() : null; } };
});
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { lohnKlaerungRepository, naechsteNummer } = await import("../klaerung.js");
const { nummerWaehlen, serverNummer: echteServerNummer } = await vi.importActual("../klaerungNummer.js");

const MONAT = "2026-10";
const anlegen = (grund, monat = MONAT) => lohnKlaerungRepository.anlegen({ name: "P-PE3-A", monat, schicht: "BV-1 · 2026-10-12", grund }, "P-PE3 Lohn");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__pe3.antworten.length = 0; globalThis.__pe3.rufe.length = 0;
  setActiveLang("de");
});

describe("paie E3 ① — nummerWaehlen (pure)", () => {
  const belegt = ["K-2026-10-001", "K-2026-10-007"];
  it.each([
    ["le serveur répond le suivant", "K-2026-10-008", "K-2026-10-008", "K-2026-10-008"],
    ["le serveur est en avance (un autre poste a pris 008)", "K-2026-10-008", "K-2026-10-009", "K-2026-10-009"],
    ["le serveur est muet", "K-2026-10-008", null, "K-2026-10-008"],
    ["le serveur rend un numéro SOUS celui du client", "K-2026-10-008", "K-2026-10-003", "K-2026-10-008"],
    ["le serveur rend un numéro déjà porté", "K-2026-10-007", "K-2026-10-007", "K-2026-10-007"],
    ["le serveur rend un autre mois", "K-2026-10-008", "K-2026-09-020", "K-2026-10-008"],
    ["le serveur rend autre chose qu'un numéro", "K-2026-10-008", "ok", "K-2026-10-008"],
    ["le serveur rend un objet", "K-2026-10-008", { nummer: "K-2026-10-009" }, "K-2026-10-008"],
  ])("%s", (_, lokal, vomServer, soll) => {
    expect(nummerWaehlen(lokal, vomServer, belegt)).toBe(soll);
  });
  it("un numéro déjà porté n'est jamais repris, même plus haut que celui du client", () => {
    expect(nummerWaehlen("K-2026-10-002", "K-2026-10-007", belegt)).toBe("K-2026-10-002");
  });
});

describe("paie E3 ② — anlegen, par la porte réelle", () => {
  it("serveur muet (migration pas posée, hors ligne) : le numéro du client, comme hier", async () => {
    const a = await anlegen("Grund A");
    const b = await anlegen("Grund B");
    expect([a.nummer, b.nummer]).toEqual(["K-2026-10-001", "K-2026-10-002"]);
  });

  it("le serveur répond : le cas porte SON numéro, et la suite locale repart au-dessus", async () => {
    globalThis.__pe3.antworten.push("K-2026-10-009");   // un autre poste a déjà pris jusqu'à 008
    const a = await anlegen("Grund A");
    expect(a.nummer).toBe("K-2026-10-009");
    const b = await anlegen("Grund B");                 // serveur muet cette fois
    expect(b.nummer).toBe("K-2026-10-010");
    const liste = await lohnKlaerungRepository.liste();
    expect(liste.map((f) => f.nummer)).toEqual(["K-2026-10-009", "K-2026-10-010"]);
    expect(naechsteNummer(liste, MONAT)).toBe("K-2026-10-011");
  });

  it("deux postes sur la même copie : 008 et 009, plus jamais deux fois 008", async () => {
    // poste 1 et poste 2 calculent tous deux « 001 » chez eux ; le serveur les départage
    globalThis.__pe3.antworten.push("K-2026-10-001");
    const p1 = await anlegen("Grund Poste 1");
    for (const k of Object.keys(MEM)) delete MEM[k];    // le poste 2 n'a pas encore vu le cas du poste 1
    globalThis.__pe3.antworten.push("K-2026-10-002");
    const p2 = await anlegen("Grund Poste 2");
    expect([p1.nummer, p2.nummer]).toEqual(["K-2026-10-001", "K-2026-10-002"]);
  });

  it("la RPC est appelée avec l'id QUE LE CAS PORTE et le mois du compteur ; un double clic ne la rappelle pas", async () => {
    const a = await anlegen("Grund A");
    expect(globalThis.__pe3.rufe).toEqual([{ fallId: a.id, monat: MONAT }]);
    const nochmal = await anlegen("Grund A");           // le même cas encore ouvert : rendu tel quel
    expect(nochmal.id).toBe(a.id);
    expect(globalThis.__pe3.rufe).toHaveLength(1);
  });

  it("un cas sans mois de paie : compteur du mois de sa naissance, demandé au serveur sous ce mois", async () => {
    const a = await anlegen("Grund ohne Monat", "");
    expect(globalThis.__pe3.rufe[0].monat).toMatch(/^\d{4}-\d{2}$/);
    expect(a.nummer).toBe(`K-${globalThis.__pe3.rufe[0].monat}-001`);
  });

  it("un numéro du serveur déjà porté par un cas lu est refusé : le client garde le sien", async () => {
    const a = await anlegen("Grund A");                 // K-…-001 (serveur muet)
    globalThis.__pe3.antworten.push(a.nummer);          // un serveur en retard rendrait 001 de nouveau
    const b = await anlegen("Grund B");
    expect(b.nummer).toBe("K-2026-10-002");
  });
});

describe("paie E3 ③ — serverNummer ne sort pas de la démonstration", () => {
  it("en démonstration : null, sans appel réseau", async () => {
    setDemo(true);
    expect(await echteServerNummer("f-1", MONAT)).toBeNull();
  });
  it("id vide ou mois illisible : null", async () => {
    expect(await echteServerNummer("", MONAT)).toBeNull();
    expect(await echteServerNummer("f-1", "Oktober")).toBeNull();
  });
});
