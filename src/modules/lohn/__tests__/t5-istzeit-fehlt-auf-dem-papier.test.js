// ============================================================
//  23.10.2026 · TRAIN 5 · #13 — « ISTZEIT MANQUANTE » SUR LE STUNDENZETTEL
//  IMPRIMÉ, PAS SEULEMENT À L'ÉCRAN.
//
//  Doctrine (Wilfrid, 23.10, relayée par la principale) : « sans Istzeit, la
//  journée se paie sur le plan, avec l'avertissement "Istzeit manquante" sur
//  le Stundenzettel ». Le calcul ne bouge pas.
//
//  CE QUI EXISTAIT DÉJÀ, REPRIS ET NON RÉÉCRIT (456df84a0) :
//  `lohn/components/IstzeitFehltHinweis.jsx` — le helper `tageOhneIstzeit` et
//  la ligne sous le total de `NachweisTab.jsx`. L'ÉCRAN le dit donc.
//
//  CE QUI MANQUAIT : le DOCUMENT. Le Stundenzettel qui part au Mitarbeiter et
//  au Steuerberater est le PDF (`nachweisPdf.js`), qui peint les cellules de
//  `nachweisVorlageDaten` — et ni l'une ni l'autre ne portaient l'avis. Le
//  feuillet remis annonçait un euro reposant sur le plan sans le dire, alors
//  que l'écran d'à côté le disait. Le commentaire de tête du composant le
//  posait pourtant : « Le document part au Mitarbeiter et au Steuerberater :
//  il doit dire sur quoi il a compté. »
//
//  LA FORME : remplacements 1:1 seulement — `nachweisVorlage.js` 266 → 266,
//  `nachweisPdf.js` 425 → 425 (cas ⑥). Le helper est IMPORTÉ, pas recopié
//  (leçon n°275 : une seule question, posée une fois).
//
//  DONNÉES INVENTÉES : « Alice Muster », « Baustelle A ».
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";

// ---- un jsPDF de banc : il retient ce qui est ÉCRIT, il ne dessine rien ----
const geschrieben = [];
vi.mock("jspdf", () => {
  class FakePdf {
    constructor() {
      this.internal = { pageSize: { getWidth: () => 595, getHeight: () => 842 } };
      this.lastAutoTable = { finalY: 400 };
      return new Proxy(this, {
        get(t, k) {
          if (k in t) return t[k];
          if (k === "text") return (s) => { geschrieben.push(Array.isArray(s) ? s.join(" ") : String(s)); };
          if (k === "splitTextToSize") return (s) => [String(s)];
          if (k === "getTextWidth") return (s) => String(s || "").length * 4;
          return () => 0;
        },
      });
    }
  }
  return { jsPDF: FakePdf };
});
vi.mock("jspdf-autotable", () => ({ default: (doc) => { doc.lastAutoTable = { finalY: 400 }; } }));

const lies = (p) => { try { return readFileSync(new URL(p, import.meta.url), "utf8"); } catch { return ""; } };

const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Alice Muster", vertrag: "vollzeit" }],
  loehne: { m1: { std: 20 } },
});
const schicht = (tag, over = {}) => ({
  name: "Alice Muster", monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag,
  funktion: "100 SI", von: "08:00", bis: "16:30", net: 480,
  baustelle: "Baustelle A", anr: "A-1", status: "",
  wirk: statusWirkung(""), uhrzeit: "08:00-16:30", ...over,
});
const nw = (einsaetze, ist = null) =>
  nachweisMonat({ monat: "2026-11", name: "Alice Muster", sd, einsaetze, ...(ist ? { ist } : {}) });

beforeEach(() => { geschrieben.length = 0; });

describe("T5 #13 · le Stundenzettel imprimé dit « Istzeit fehlt »", () => {
  it("① la cellule du gabarit porte les journées payées sur le plan faute d'Istzeit", () => {
    const n = nw([schicht(0), schicht(1)]);
    expect(n.lohnkosten.gesamt, "le calcul NE BOUGE PAS : le plan paie").toBe(320);
    const d = nachweisVorlageDaten(n);
    expect(d.istzeitFehlt, "les deux journées, nommées").toEqual(["2026-11-02", "2026-11-03"]);
  });

  it("② la cellule est la MÊME question que l'écran (`tageOhneIstzeit`), pas une seconde", async () => {
    const { tageOhneIstzeit } = await import("../components/IstzeitFehltHinweis.jsx");
    const n = nw([schicht(0), schicht(2)]);
    expect(nachweisVorlageDaten(n).istzeitFehlt).toEqual(tageOhneIstzeit(n));
    expect(lies("../nachweisVorlage.js"), "importé, pas recopié")
      .toMatch(/import \{ tageOhneIstzeit \} from "\.\/components\/IstzeitFehltHinweis\.jsx";/);
  });

  it("③ un mois sans journée en cause ne porte AUCUN avis (liste vide)", () => {
    const n = nw([]);
    expect(nachweisVorlageDaten(n).istzeitFehlt).toEqual([]);
  });

  it("④ le PDF ÉCRIT la phrase et les dates sur le feuillet", async () => {
    const { nachweisPdfErzeugen } = await import("../nachweisPdf.js");
    await nachweisPdfErzeugen(nw([schicht(0), schicht(1)]), { dateiname: "x.pdf" });
    const zeile = geschrieben.find((s) => s.includes("Istzeit fehlt"));
    expect(zeile, "la phrase est sur le papier").toBeTruthy();
    expect(zeile).toContain("der Lohn rechnet auf dem Plan");
    expect(zeile, "les journées en date lisible").toContain("02.11.2026");
    expect(zeile).toContain("03.11.2026");
  });

  it("⑤ un feuillet sans journée en cause n'écrit RIEN de tel", async () => {
    const { nachweisPdfErzeugen } = await import("../nachweisPdf.js");
    await nachweisPdfErzeugen(nw([]), { dateiname: "y.pdf" });
    expect(geschrieben.some((s) => s.includes("Istzeit fehlt"))).toBe(false);
  });

  it("⑥ 1:1 — aucune ligne décalée dans les deux fichiers cités par numéro", () => {
    expect(lies("../nachweisVorlage.js").split("\n").length, "nachweisVorlage.js").toBe(267);
    expect(lies("../nachweisPdf.js").split("\n").length, "nachweisPdf.js").toBe(426);
  });

  it("⑦ la phrase imprimée est une clé des cinq langues (aucune clé neuve)", () => {
    const auto = lies("../../../i18n.auto.js");
    const cle = '"Istzeit fehlt — der Lohn rechnet auf dem Plan, nicht auf erfassten Zeiten.":';
    expect(auto.split(cle).length - 1).toBe(5);
  });
});
