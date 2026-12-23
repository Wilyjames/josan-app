// C2-NICHT-GELESEN · 23.12.2026 — les titres d'Abläufe et de leurs pas, tels que le bureau les lit : aucun mot de développeur.
import { describe, it, expect } from "vitest";
import KAT from "../../../../lesen/ablaeufeKatalog1217.gen.json";
import { TITEL_1223 } from "../worteTitel1223.js";
import { klarName } from "../worte.js";
const NAMEN = [...new Set(KAT.ablaeufe.flatMap((a) => [a.name, ...a.schritte.map((s) => s.titel)]))];
/** Ce que personne au bureau ne dit. LN, LV, AU, TÜV, QM, PSA, DATEV, KW restent : ce sont ses mots. */
const TECHNIK = /_|->|→|\b(Server\w*|Client|Payload|Fakt(en)?|Netz-\w+|Netz|Kaskade|Fiche|Purgen?|\w*-Purge|KV\S*|Sentinelle|Kompass|md5\S*|Journal\w*|Demo\w*|Paie\S*|Faden|\w*fäden|\w*faden|Reglage|Plafond|Takt|MA|GF|Kern|Voucher|Homonym|Kachel|Staffelstab|Werksreset|App\.jsx|v1|Szenario\w*|Photo|Bande|validieren|Eskalation|eskalieren)\b|\((einsatzleiter|chefin|lnb|ohne Aufrufer)/;
describe("heute · worteTitel1223 — chaque titre dit ce qui se passe", () => {
  it("chaque titre corrigé existe encore au catalogue, une phrase courte, jamais vide", () => {
    for (const [alt, neu] of Object.entries(TITEL_1223)) { expect(NAMEN, alt).toContain(alt); expect(neu.length, neu).toBeGreaterThan(4); expect(neu.length, neu).toBeLessThan(100); expect(klarName(alt)).toBe(neu); }
  });
  it("aucun mot technique ne reste dans les 705 Abläufe et leurs pas", () => { expect(NAMEN.map(klarName).filter((n) => TECHNIK.test(n))).toEqual([]); });
  it("les notes de travail partent, les personnes et les abréviations du bureau restent", () => {
    expect(klarName("Material planen (material)")).toBe("Material planen"); expect(klarName("Tankbeleg einreichen (Mitarbeiter)")).toBe("Tankbeleg einreichen (Mitarbeiter)");
    expect(klarName("Übergabe beantworten (MA)")).toBe("Übergabe beantworten (Mitarbeiter)"); expect(klarName("Nachtrag entscheiden")).toBe("Nachtrag entscheiden"); expect(klarName(null)).toBe("");
  });
});
