// AUDIT 10.11.2026 (lot « reste ») — les textes des décideurs disaient « Entscheidet … Teamleiter » pour Urlaub et
// Krank (le Teamleiter n'écrit plus les absences depuis le 24.10 : son bouton est caché) et « Sonstiges :
// Geschäftsführung oder Administrator » (le Teamleiter décide aussi). Une seule source maintenant. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as L from "../logic.js";

describe("qui décide vraiment — formulaire, attente et texte MA lisent la même source", () => {
  // 11.11.2026 · P015-F1 : Sonstiges et Gespräch vivent dans state:antraege, que la porte `abwesenheit` garde ENTIÈRE —
  // le Teamleiter (sans cette écriture depuis le 24.10) y voyait un bouton que la porte refusait en silence. La liste
  // ne nomme plus que ceux que la porte laisse passer ; Tausch (autre magasin) garde le Teamleiter. Aucun droit changé.
  it("① Urlaub, Krank, Sonstiges et Gespräch : pas de Teamleiter ; Tausch : Teamleiter compris", () => {
    expect(L.antragZiel("urlaub").entscheiden).toEqual(["chefin", "master", "lohn", "verwaltung"]);
    expect(L.antragZiel("krank").entscheiden).toEqual(["einsatzleiter", "chefin", "master"]);
    expect(L.antragZiel("sonstige").entscheiden).toEqual(["chefin", "master"]);
    expect(L.antragZiel("gespraech").entscheiden).toEqual(["chefin", "master"]);
    expect(L.antragZiel("vorschuss").entscheiden).toEqual(["master", "chefin", "lohn"]);
    expect(L.antragZiel("tausch").entscheiden).toContain("teamleiter");
  });
  it("② le mot du texte MA « Sonstiges »", () => {
    expect(L.antragEntscheiderWort("sonstige")).toBe("Geschäftsführung oder Administrator");
    expect(L.antragEntscheiderWort("tausch")).toBe("Einsatzleitung, Teamleiter, Geschäftsführung oder Administrator");
    const S = readFileSync(new URL("../../ma-einreichen/MaC2Einreichen.jsx", import.meta.url), "utf8");
    expect(S).not.toContain("Entscheiden: Geschäftsführung oder Administrator.");
    expect(S).toContain('Entscheiden: " + antragEntscheiderWort("sonstige") + "."');
  });
  it("③ l'attente d'App.jsx lit antragZiel, plus de liste écrite à la main", () => {
    const A = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(A).not.toContain('"Entscheidung: Geschäftsführung / Teamleiter"');
    expect(A).toContain('{tt("Entscheidung")+": "+antragZiel(a.typ).entscheiden.map(r=>tt(DROLE_LABEL[r]||r)).join(" · ")}');
  });
});
