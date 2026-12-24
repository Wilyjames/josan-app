// M1.c-projekte (11.11.2026) — P039-5 (routeur M1.r16a, parcours 039, MAJEUR, argent).
//  Projekte › Projekt › SOLL : « Preis €/h » = -10 ou « Soll (h) » = -5 s'enregistraient sans un mot
//  (`aendern` n'avait aucune garde ; `katalogSetzen` en a une depuis P069-07). Attendu : refus
//  « Zahl ≥ 0 », rien d'écrit ; le vide (= Katalog) reste permis. Banc repris de
//  a/parcours-039-1111 (projekt-preis-negativ.rouge.test.js), sans « .rouge ». DONNÉES ERFUNDEN.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";

const P = { id: "p-039", titel: "Probe-Maßnahme", kunde: "Kunde Probe", pnr: "P-039", anrs: [], preise: {}, sollStunden: {}, istKorrektur: {} };
beforeEach(async () => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); await sSet("state:projekte", [P]); });
const projekt = async () => ((await sGet("state:projekte", [])) || []).find((p) => p.id === P.id);

describe("P039-5 · Projekt : ni prix ni heures négatifs dans la grille du projet", () => {
  it("Preis €/h « -10 » → refus, le prix n'est pas écrit", async () => {
    await expect(projekteRepository.aendern(P.id, (p) => ({ preise: { ...(p.preise || {}), 100: -10 } }), "banc")).rejects.toThrow(/Preis 100: Zahl ≥ 0/);
    expect((await projekt()).preise).toEqual({});
  });
  it("Soll (h) « -5 » → refus", async () => {
    await expect(projekteRepository.aendern(P.id, (p) => ({ sollStunden: { ...(p.sollStunden || {}), 100: -5 } }), "banc")).rejects.toThrow(/Soll \(Std\.\) 100: Zahl ≥ 0/);
    expect((await projekt()).sollStunden).toEqual({});
  });
  it("une valeur qui n'est pas un nombre (NaN) est refusée aussi", async () => {
    await expect(projekteRepository.aendern(P.id, { preise: { 100: NaN } }, "banc")).rejects.toThrow(/≥ 0/);
  });
  it("témoin : 5,5 h, 42 €/h, 0 et le vide (= Katalog) passent", async () => {
    await projekteRepository.aendern(P.id, (p) => ({ preise: { ...(p.preise || {}), 100: 42, 150: undefined, 200: 0 }, sollStunden: { 100: 5.5 } }), "banc");
    expect(await projekt()).toMatchObject({ preise: { 100: 42, 200: 0 }, sollStunden: { 100: 5.5 } });
  });
  it("témoin : un patch qui ne touche ni prix ni heures n'est pas concerné", async () => {
    await projekteRepository.aendern(P.id, { anforderungen: "zwei Sicherungsposten" }, "banc");
    expect((await projekt()).anforderungen).toBe("zwei Sicherungsposten");
  });
});
