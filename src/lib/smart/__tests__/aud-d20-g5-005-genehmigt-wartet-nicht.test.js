// ============================================================
//  04.11.2026 · AUD-D20-G5-005 (Business-Audit, lot d20-ma) — « EIN ANTRAG
//  VON DIR WARTET NOCH AUF EINE ANTWORT — krank +1 », alors que ses deux
//  Anträge sont « GENEHMIGT » (staging, m09 : krank a1790740805247-6ex1ff,
//  urlaub a1791172806088-kii73y).
//
//  `antragOffen` (antraege/logic.js:104-115) répond « quelqu'un doit encore
//  agir » : un Vorschuss genehmigt attend sa retenue, un Tausch genehmigt son
//  inscription au plan — c'est vrai pour la MAISON (n°69). Mais la phrase de
//  la bande du Mitarbeiter dit autre chose : « wartet noch auf eine Antwort ».
//  Une demande genehmigt A SA RÉPONSE. La bande demande donc au juge de la
//  maison ET à `antragWartetAufEntscheidung` (même fichier) ; `offeneAntraege`
//  garde la définition de la maison (smart-b2-mitarbeiter, l.111).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { beifahrerMitarbeiter, BEIFAHRER_TEXT } from "../beifahrerMitarbeiter.js";
import { antragWartetAufEntscheidung, ANTRAG_STATUS } from "../../../modules/antraege/logic.js";

const WELT = { gelesen: true, punkte: [] };
const person = { name: "M09 Muster", maId: "m09" };
const satz = (antraege) => beifahrerMitarbeiter({ data: { antraege }, welt: WELT, person, vorschau: { dossiers: [] }, tab: "antr", max: 9 })
  .filter((s) => s.text === BEIFAHRER_TEXT.ANTRAG_OFFEN).map((s) => s.namen[0]);

describe("AUD-D20-G5-005 · la bande du Mitarbeiter ne dit plus « wartet » d'une demande accordée", () => {
  it("krank + urlaub genehmigt : aucune phrase « wartet noch auf eine Antwort »", () => {
    expect(satz([
      { id: "a1", mitarbeiterId: "m09", name: "M09 Muster", typ: "krank", status: "genehmigt" },
      { id: "a2", mitarbeiterId: "m09", name: "M09 Muster", typ: "urlaub", status: "genehmigt" },
    ])).toEqual([]);
  });

  it("une demande pas encore décidée se dit toujours (beantragt, kollege, pruefung, rueckfrage)", () => {
    expect(satz(["beantragt", "kollege", "pruefung", "rueckfrage"].map((status, i) => ({ id: "b" + i, mitarbeiterId: "m09", typ: "t" + i, status }))))
      .toEqual(["t0", "t1", "t2", "t3"]);
  });

  it("le juge : décidé = genehmigt ou clos ; un état inconnu demain reste « en attente » (doctrine n°69)", () => {
    const warten = ANTRAG_STATUS.filter(antragWartetAufEntscheidung);
    expect(warten).toEqual(["beantragt", "kollege", "pruefung", "rueckfrage"]);
    expect(antragWartetAufEntscheidung("neu-morgen")).toBe(true);
    expect(antragWartetAufEntscheidung("offen")).toBe(true);
  });
});
