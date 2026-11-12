// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — NOTIFICATIONS, LES 8 ÉCRITURES
//  MUETTES (sendeAlle, _setStatus, _setStatusErstmals, markAlleGelesen,
//  erinnern, zurueckziehen, sende, zurueckziehenAlle).
//
//  Écarté au motif « réparation due à l'agent du module ». Rejoué ici par la
//  FAÇADE publique du module (`notificationsRepository`) — pas par le backend
//  interne — sur le chemin KV, celui qui tourne en production (setDemo(false)
//  ⇒ backendFuer rend « kv »). VERDICT MESURÉ : SAIN.
//
//  Les deux `_setStatus*` sont des helpers PRIVÉS du statut lu/accusé par
//  destinataire : ils n'ont pas de porte à eux, on joue leurs APPELANTS.
//  `markGelesen` reste sans trace (Q8) — prouvé, pas déclaré.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../repository.js";

const WHO = { art: "ma", id: "dorian-hellmann" };
const AN = "ma:dorian-hellmann";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);                       // chemin KV : celui de la production
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  if (_resetDemo) _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

const avis = (id, titel) => ({ id, typ: "info", prioritaet: "info", titel,
  text: "Bitte prüfen", an: AN });

describe("REJEU n°158 · notifications — la cloche dit ce qu'elle écrit", () => {
  it("sende : un avis NEUF écrit sa ligne au journal universel", async () => {
    const { neu } = await gespielt(() => notificationsRepository.sende(avis("nx-1", "Dokument abgelaufen")));
    expect(neu.length, "un avis posé est passé en silence").toBeGreaterThan(0);
    expect(neu[0].ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("sendeAlle : le lot s'écrit, et un lot RÉÉMIS à l'identique ne dit rien", async () => {
    const lot = [avis("nx-2", "Erste"), avis("nx-3", "Zweite")];
    const a = await gespielt(() => notificationsRepository.sendeAlle(lot));
    expect(a.neu.length, "le lot est passé en silence").toBeGreaterThan(0);
    const b = await gespielt(() => notificationsRepository.sendeAlle(lot));
    expect(b.neu.length, "un lot qui n'écrit rien s'est raconté quand même").toBe(0);
  });

  it("markAlleGelesen : éteindre TOUT le badge est un geste — il s'écrit ; lire UN avis, non (Q8)", async () => {
    await notificationsRepository.sendeAlle([avis("nx-4", "Eins"), avis("nx-5", "Zwei")]);
    const eine = await gespielt(() => notificationsRepository.markGelesen(WHO, "nx-4"));
    expect(eine.neu.length, "lire UN avis a écrit au Verlauf — Q8 dit le contraire").toBe(0);
    const alle = await gespielt(() => notificationsRepository.markAlleGelesen(WHO));
    expect(alle.neu.length, "le lot marqué lu est passé en silence").toBeGreaterThan(0);
  });

  it("erinnern : repousser une échéance s'écrit ; deux reports = deux lignes", async () => {
    await notificationsRepository.sende(avis("nx-6", "Frist"));
    const a = await gespielt(() => notificationsRepository.erinnern(WHO, "nx-6", 3));
    expect(a.neu.length, "un report d'échéance est passé en silence").toBeGreaterThan(0);
    const b = await gespielt(() => notificationsRepository.erinnern(WHO, "nx-6", 3));
    expect(b.neu.length, "le second report n'a pas laissé sa propre ligne").toBeGreaterThan(0);
  });

  it("zurueckziehen / zurueckziehenAlle : un retrait est une décision, il s'écrit", async () => {
    await notificationsRepository.sendeAlle([avis("nx-7", "Weg"), avis("nx-8", "Auch weg")]);
    const a = await gespielt(() => notificationsRepository.zurueckziehen("nx-7"));
    expect(a.neu.length, "le retrait d'un avis est passé en silence").toBeGreaterThan(0);
    const b = await gespielt(() => notificationsRepository.zurueckziehenAlle(["nx-8"]));
    expect(b.neu.length, "le retrait en lot est passé en silence").toBeGreaterThan(0);
  });
});
