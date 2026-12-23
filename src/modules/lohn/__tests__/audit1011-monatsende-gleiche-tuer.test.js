// AUDIT 10.11.2026 (lot « reste », suite de Lohn M1) — Monatsende : le Sammel-PDF et le Monatsabschluss lisent la
// liste MARQUÉE du Lohn-Bereich (lohnZaehltMarkiert). Mesuré : déjà vrai depuis Lohn M1 (31e53c9787) ; ce banc
// verrouille la chaîne pour qu'elle ne se défasse pas.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lis = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("Monatsende · la même porte que le Lohn-Monat", () => {
  it("① Lohn-Bereich marque la liste et la donne au Nachweis (d'où part le Sammel-PDF)", () => {
    const LB = lis("../components/LohnBereich.jsx");
    expect(LB).toMatch(/const einsaetze = useMemo\(\(\) => \(kf\.laedt \? einsaetzeRoh : lohnZaehltMarkiert\(einsaetzeRoh, kfg, statusMap\)\)/);
    expect(LB).toMatch(/<NachweisTab einsaetze=\{einsaetze\}/);
  });
  it("② NachweisTab passe cette liste au Sammel-PDF, qui la donne à sammelNachweise", () => {
    expect(lis("../components/NachweisTab.jsx")).toContain("<NachweisSammelPdf monat={monat} sd={sd} einsaetze={einsaetze}");
    expect(lis("../components/NachweisSammelPdf.jsx")).toContain("sammelNachweise({ sd, monat, einsaetze, ist, befund, quellen, freigaben: frisch.freigaben })");
  });
  it("③ nachweisMonat (le Stundenzettel du Sammel-PDF) saute un Einsatz marqué", () => {
    expect(lis("../nachweis.js")).toMatch(/lohnZaehltNicht/);
  });
});
