// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la grille d'un projet (Soll (h) / Preis €/h) enregistre « -10 » €/h et « -5 » h sans un mot — à verdir par la correction dans src/modules/projekte/repository.js:383 (aendern)
//
//  Parcours 039 (Disposition · profil Projektmanager, téléphone 390×844) : Projekte ›
//  « Probe-Maßnahme » › SOLL — « Preis €/h », colonne 100 : « -10 », Tab. Obtenu : aucun
//  message ; en base `preise: { "100": -10 }` : le prix de vente de la fonction 100 de
//  CE projet devient négatif (Erlös, marge, Nachtrag-Kandidaten faux). Même chose pour
//  « Soll (h) » = « -5 ». (P069-07 a nommé la même faute dans le PREISKATALOG du
//  Kunde, `katalogSetzen` ; la grille du projet passe par une autre porte, `aendern`.)
//  Attendu : refus « Zahl ≥ 0 », rien d'écrit ; le vide reste permis (= Katalog).
//  Banc de COMPORTEMENT : la vraie porte du dépôt, stockage de démonstration (MEM).
//  DONNÉES ERFUNDEN.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { projekteRepository } from "../../modules/projekte/repository.js";

const P = { id: "p-039", titel: "Probe-Maßnahme", kunde: "Kunde Probe", pnr: "P-039", anrs: [], preise: {}, sollStunden: {}, istKorrektur: {} };
beforeEach(async () => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); await sSet("state:projekte", [P]); });
const projekt = async () => ((await sGet("state:projekte", [])) || []).find((p) => p.id === P.id);

describe("parcours 039 · Projekt : ni prix ni heures négatifs dans la grille du projet", () => {
  it("Preis €/h « -10 » → refus, le prix n'est pas écrit", async () => {
    await expect(projekteRepository.aendern(P.id, (p) => ({ preise: { ...(p.preise || {}), 100: -10 } }), "banc")).rejects.toThrow(/≥ 0/);
    expect((await projekt()).preise).toEqual({});
  });
  it("Soll (h) « -5 » → refus", async () => {
    await expect(projekteRepository.aendern(P.id, (p) => ({ sollStunden: { ...(p.sollStunden || {}), 100: -5 } }), "banc")).rejects.toThrow(/≥ 0/);
    expect((await projekt()).sollStunden).toEqual({});
  });
  it("témoin : 5,5 h, 42 €/h et le vide (= Katalog) passent", async () => {
    await projekteRepository.aendern(P.id, (p) => ({ preise: { ...(p.preise || {}), 100: 42, 150: undefined }, sollStunden: { 100: 5.5 } }), "banc");
    expect(await projekt()).toMatchObject({ preise: { 100: 42 }, sollStunden: { 100: 5.5 } });
  });
});
