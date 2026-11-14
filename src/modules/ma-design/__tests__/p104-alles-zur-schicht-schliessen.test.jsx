// ============================================================
//  14.11.2026 · P104 (ORDRES-LOT-16 l.187, preuves-k4 PREUVE-ma-cablage-2-T1:36)
//  — « Banc pour la fermeture du panneau "Alles zur Schicht" par Échap, par le
//  fond, et avant Dokumente » : PAS EN PROD, « jamais écrit (aucun banc Escape
//  sur ce panneau) ».
//
//  CE QUE CE BANC PROUVE, ET COMMENT. Le vrai clic (Chromium) demanderait de
//  monter une borne de banc : c'est interdit à cette fenêtre. Alors on prouve
//  la CHAÎNE, morceau par morceau, sans rien monter :
//   ① Échap : `sheetOeffnen` (sheetFokus.js) est rejoué pour de vrai sur un
//     document factice — la touche appelle la fermeture DU MOMENT ;
//   ② la feuille du panneau branche cette fermeture sur le fond (.mx-scrim),
//     sur la croix et sur Échap (zuRef), et le geste Retour d'Android ferme la
//     même feuille (useRueckTaste, P62) ;
//   ③ le panneau passe bien `onZu={() => setOffen(null)}` à la feuille ;
//   ④ AVANT DOKUMENTE : choisir un document REFERME d'abord le panneau, puis
//     appelle `onDokument(id)` — jamais l'inverse, sinon la feuille resterait
//     ouverte par-dessus l'écran des documents.
//  Ce qui reste à voir à l'écran (nav37) : le rendu réel des deux gestes.
//  Mutants tués : scrim rebranché sur `onZu` au lieu de `zu` (②) ; l'ordre
//  inversé en `onDokument(id); setOffen(null);` (④).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { sheetOeffnen } from "../sheetFokus.js";

const SRC = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
const sektion = (von, bis) => SRC.slice(SRC.indexOf(von), SRC.indexOf(bis, SRC.indexOf(von)));
const SHEET = sektion("export function Sheet(", "export function AllesZurSchichtKarte(");
const PANNEAU = sektion("export function AllesZurSchichtKarte(", "export function WocheKarte(");

describe("P104 · le panneau « Alles zur Schicht » se referme", () => {
  it("① Échap appelle la fermeture du moment, et plus rien une fois la feuille partie", () => {
    const hoerer = new Set();
    const doc = { activeElement: null, addEventListener: (t, f) => t === "keydown" && hoerer.add(f),
      removeEventListener: (t, f) => hoerer.delete(f), contains: () => true,
      druecke: (key) => [...hoerer].forEach((f) => f({ key })) };
    const fermer = vi.fn();
    const aus = sheetOeffnen({ doc, zuRef: { current: fermer }, knopf: null });
    doc.druecke("Escape");
    expect(fermer).toHaveBeenCalledTimes(1);
    doc.druecke("a");                       // une autre touche ne ferme rien
    expect(fermer).toHaveBeenCalledTimes(1);
    aus();
    doc.druecke("Escape");                  // feuille partie : l'écoute aussi
    expect(fermer).toHaveBeenCalledTimes(1);
  });

  it("② la feuille branche le fond, la croix, Échap et le geste Retour sur la MÊME fermeture", () => {
    expect(SHEET, "Retour d'Android (P62)").toContain("const zu = useRueckTaste(true, onZu)");
    expect(SHEET, "Échap passe par zuRef, tenu à jour").toContain("zuRef.current = zu;");
    expect(SHEET, "l'écoute d'Échap vient de sheetFokus").toContain("sheetOeffnen({");
    expect(SHEET, "le fond ferme").toMatch(/className=\{"mx-scrim"[^}]*\}[^>]*onClick=\{zu\}/);
    expect(SHEET, "la croix ferme").toMatch(/data-anker="heute\.panel\.schliessen"[^>]*onClick=\{zu\}/);
  });

  it("③ le panneau donne sa fermeture à la feuille", () => {
    expect(PANNEAU).toMatch(/<Sheet titel=\{tt\(z0\.t\)\}[^>]*onZu=\{\(\) => setOffen\(null\)\}/);
  });

  it("④ un document referme le panneau AVANT de l'ouvrir", () => {
    const m = /onDokument=\{onDokument \? \(id\) => \{ ([^}]*) \}/.exec(PANNEAU);
    expect(m, "le branchement du document est resté sur une ligne lisible").toBeTruthy();
    const corps = m[1];
    expect(corps).toContain("setOffen(null)");
    expect(corps).toContain("onDokument(id)");
    expect(corps.indexOf("setOffen(null)"), "fermer d'abord, ouvrir ensuite").toBeLessThan(corps.indexOf("onDokument(id)"));
  });
});
