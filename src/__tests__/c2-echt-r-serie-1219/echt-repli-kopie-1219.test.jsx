// ============================================================
//  C2-ECHT-R-SERIE (I161) — les exigences classées REPLI KOPIE : leur valeur n'existe aujourd'hui QUE sur la copie
//  (montants du ch. 09, lits/matériel, chaîne des confirmations, mémoire hebdomadaire, dossiers, exécution). Ce banc ne
//  les déclare PAS « getestet » : il prouve seulement que, sur les vraies données, l'écran ne retombe pas sur la copie et
//  dit « nicht gemessen » / « nicht gelesen » à la place de la valeur (jamais un chiffre de la Kopie).
//  Contre-épreuve : clé echte_daten absente → la copie et ses chiffres reviennent (le contrôle est rouge).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { zeigen, aufraeumen, kopieMarken, A61, faulImTor } from "./_buehne.jsx";
import { FAELLE } from "./faelle.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z")); });
afterEach(() => { vi.useRealTimers(); aufraeumen(); });
const R14 = FAELLE.find((f) => f.id === "R14").echt[0].stand;   // un poste ouvert → P1 avec renfort
// (« +0 € » de ziel/varianten.js — ressources internes, aucun coût modélisé — n'est pas un chiffre de la Kopie : relevé au rapport.)
// Libellé « nicht geprüft (… nicht gelesen) » : wortlaut voulu par 1a81538f91c (R2 R-2, 19.12, COORD) — rien de lu ≠ « 0 von N Schichten geprüft ».
const ehrlich = (text) => [/Kosten:? nicht gemessen/.test(text) || "Kosten", !/\d{2,}\s?€|€\s?\d{2,}/.test(text) || "€ ≥ 10",
  /Unterkunft: nicht geprüft \(Unterkünfte nicht gelesen\)/.test(text) || "Unterkunft", /Material: nicht geprüft \(Material nicht gelesen\)/.test(text) || "Material"].filter((x) => x !== true);

describe("REPLI KOPIE (R12, R13, R19 · E4, R10, R44, R45) : sur les vraies données, « nicht gemessen », jamais la copie", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect(zeigen("vergleich", R14).text.length).toBeGreaterThan(100);
  });
  it("Vergleich + Krise, données réelles : coûts « nicht gemessen », aucun montant ≥ 10 €, Unterkunft et Material « nicht gelesen », 0 marque de Kopie", () => {
    for (const s of [R14, echtStand()]) {
      const r = ["vergleich", "krise"].map((x) => zeigen(x, s));
      const text = r.map((x) => x.text).join(" ");
      expect(ehrlich(text)).toEqual([]);
      expect(r.flatMap((x) => kopieMarken(x.html))).toEqual([]);
    }
  });
  it("KOPIE forcée : la copie revient avec ses montants (le contrôle « ehrlich » est rouge)", () => {
    const r = ["vergleich", "krise"].map((x) => zeigen(x, R14, { an: false }));
    expect(r.flatMap((x) => kopieMarken(x.html)).length).toBeGreaterThan(0);
    expect(ehrlich(r.map((x) => x.text).join(" ")).length).toBeGreaterThan(0);
  });
});
