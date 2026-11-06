// AUDIT calcul · C5 (ROUGE, Mineur). Wortlaut 153 (19.08) : « ce n est que le contrat vollzeit qui a droit
// aux urlaub et krankschreibung » — côté Baustelle, les 7 Vertragsarten non-Vollzeit n'ont pas d'Urlaub PAYÉ.
// Le STANDARD du code (lib/vertrag.js#absenzBezahlt : `return true` pour urlaub) le paie à tous ; seule une
// surcharge `sd.absenzRegeln[vertrag].urlaub=false` (présente en prod selon le Wortlaut) le retient.
// Sans cette ligne de données (nouvelle base, grille remise à zéro), un Teilzeit est payé.
import { describe, it, expect } from "vitest";
import { kategorienLohn } from "../../../../lib/lohn.js";
import { sdMit, MA, NAME } from "./_audit-welt.js";

describe("C5 · Urlaub Teilzeit : le standard doit être « non payé »", () => {
  it("Teilzeit 80, 2 jours d'Urlaub de 8 h, grille vide → 0 €", () => {
    const sd = sdMit(); const ma = { id: MA, name: NAME, vertrag: "teilzeit_80" };
    const kl = kategorienLohn(sd, ma, [{ datum: "2026-10-12", kuerzel: "Urlaub", stunden: 8 }, { datum: "2026-10-13", kuerzel: "Urlaub", stunden: 8 }]);
    expect(kl.betrag).toBe(0);   // ROUGE : 320 (16 h × 20 €)
  });
});
