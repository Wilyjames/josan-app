// AUDIT 10.11.2026 (lot « reste ») — les textes des décideurs disaient « Entscheidet … Teamleiter » pour Urlaub et
// Krank (le Teamleiter n'écrit plus les absences depuis le 24.10 : son bouton est caché) et « Sonstiges :
// Geschäftsführung oder Administrator » (le Teamleiter décide aussi). Une seule source maintenant. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as L from "../logic.js";

describe("qui décide vraiment — formulaire, attente et texte MA lisent la même source", () => {
  it("① Urlaub et Krank : pas de Teamleiter ; Sonstiges, Gespräch et Tausch : Teamleiter compris", () => {
    expect(L.antragZiel("urlaub").entscheiden).toEqual(["chefin", "master", "lohn", "verwaltung"]);
    expect(L.antragZiel("krank").entscheiden).toEqual(["einsatzleiter", "chefin", "master"]);
    expect(L.antragZiel("sonstige").entscheiden).toEqual(["chefin", "teamleiter", "master"]);
    expect(L.antragZiel("gespraech").entscheiden).toContain("teamleiter");
    expect(L.antragZiel("tausch").entscheiden).toContain("teamleiter");
  });
  it("② le mot du texte MA « Sonstiges »", () => {
    expect(L.antragEntscheiderWort("sonstige")).toBe("Geschäftsführung, Teamleiter oder Administrator");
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
