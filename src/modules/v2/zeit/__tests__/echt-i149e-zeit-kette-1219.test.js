// ============================================================
//  V2 · ZEIT · banc C1 « VRAIES données » (i149e, 19.12.2026) — concept 6.1 (les sept maillons, la paie jamais lue).
//  Règle C1 : la clé concept:v2_echte_daten_1217 = « an » est POSÉE, avec les clés de l'écran qui montre la chaîne :
//  concept:v2_ecran_lage_1217, concept:v2_ecran_dossier_1217, concept:v2_ecran_lage_voll_1218 et concept:v2_zeit_1216.
//  Le lecteur réel de l'écran : ansicht/lage/modell.js `kette7(kette, verdikte)` (appelé par V2LageVoll.jsx) — `kette` = la
//  chaîne lue (leitstandRechnen), `verdikte` = la source du relais `datenWahl` (fiktiv : kopieVerdikte de lage/kopie.js,
//  la Kopie 17.2 ; echt : le lecteur réel). Le rendu React de V2LageVoll n'est PAS monté ici : son graphe d'imports tire la
//  paie (interdit) ; on joue donc le moteur de l'écran, avec la même Kopie.
//  Données inventées. Aucune horloge : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { GLIEDER } from "../zahlen.js";
import { ZEIT_SCHLUESSEL } from "../index.js";
import { kette7 } from "../../ansicht/lage/modell.js";
import { kopieVerdikte } from "../../ansicht/lage/kopie.js";
import { V2_ECRAN_LAGE, V2_ECRAN_DOSSIER, v2LageAn, v2DossierAn } from "../../ansicht/schalter.js";
import { V2_LAGE_VOLL, lageVollAn } from "../../ansicht/lage/schalter.js";
import { V2_ECHTE_DATEN, v2EchteDatenAn, datenWahl } from "../../anschluss/schalter.js";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";

const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const AN = { [ECHTE_DATEN]: "an", [V2_ECRAN_LAGE]: "an", [V2_ECRAN_DOSSIER]: "an", [V2_LAGE_VOLL]: "an", [ZEIT_SCHLUESSEL]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => karte(AN));
afterEach(() => schalterLeserSetzen(null));
const json = (x) => JSON.stringify(x);

// réel : la chaîne lue (heures par maillon) et les verdicts lus
const ECHT_KETTE = { glieder: [
  { nr: 1, wirksam: 412.5, gemessen: true }, { nr: 2, wirksam: 398, gemessen: true }, { nr: 3, wirksam: 341, gemessen: true },
  { nr: 4, wirksam: 296.5, gemessen: true }, { nr: 5, wirksam: 188, gemessen: true }, { nr: 6, wirksam: 999, gemessen: true },
  { nr: 7, wirksam: 150, gemessen: true }] };
const ECHT_VERDIKTE = [{ id: "v-1", fehlend: ["2 × SA"] }, { id: "v-2", fehlend: [] }, { id: "v-3", fehlend: ["1 × SI"] }, { id: "v-4", fehlend: [] }];
// fusion prod → essai (SELBST 19.12) : R2 R-6 de la prod (planPosten1219, echte AN) compte les postes du PLAN, plus `fehlend` ;
// ces verdicts n'ont pas de plan lu → « Posten im Plan: nicht gelesen » (rien d'inventé). Avant R-6 : « Posten offen: 3 · Teams vollständig: 2 von 4 ».
const ECHT_ZUSATZ = "Posten im Plan: nicht gelesen";
const ECHT_WERTE = ["412,5 Std.", "398 Std.", "341 Std.", "296,5 Std.", "188 Std.", "nicht gelesen", "150 Std."];
/** Le relais de V2LageVoll : fiktiv = Kopie 17.2 ; echt = le lecteur. */
const quelle = (echt) => datenWahl({ fiktiv: () => ({ verdikte: kopieVerdikte(), kopie: true }), echt: () => echt });

describe("concept 6.1 · sept maillons — vraies données (concept:v2_echte_daten_1217 AN, ecran_lage / ecran_dossier / ecran_lage_voll / zeit_1216 AN)", () => {
  it("clés : toutes AN ; le relais prend le lecteur réel", () => {
    expect(V2_ECHTE_DATEN).toBe(ECHTE_DATEN);
    expect([v2EchteDatenAn(), v2LageAn(), v2DossierAn(), lageVollAn(), schalterAn(ZEIT_SCHLUESSEL)]).toEqual([true, true, true, true, true]);
    expect(quelle({ verdikte: ECHT_VERDIKTE, kopie: false }).echt).toBe(true);
  });
  it("réel : les 7 maillons dans l'ordre, la VRAIE valeur ; « Freigegeben » jamais lu (paie), même si la chaîne en porte une", () => {
    const q = quelle({ verdikte: ECHT_VERDIKTE, kopie: false }).daten;
    const g = kette7(ECHT_KETTE, q.verdikte);
    expect(g.map((x) => x.label)).toEqual(GLIEDER.map((x) => x.label));
    expect(g.map((x) => x.wert)).toEqual(ECHT_WERTE);
    expect(g[1].zusatz).toBe(ECHT_ZUSATZ);
    expect([g[5].gemessen, g[5].zusatz]).toEqual([false, "kein Lohn im Zwilling"]);
    expect(json(g)).not.toContain("999");
  });
  it("source manquante (chaîne et verdicts non lus) : aucun 0, aucune Kopie ; maillon 6 « nicht gelesen », les autres « nicht gemessen »", () => {
    const g = kette7(null, []);
    expect(g.map((x) => x.wert)).toEqual(["nicht gemessen", "nicht gemessen", "nicht gemessen", "nicht gemessen", "nicht gemessen", "nicht gelesen", "nicht gemessen"]);
    expect(g.every((x) => x.gemessen === false)).toBe(true);
    expect(json(g)).not.toMatch(/\d+(,\d)? Std\.|Posten offen/);
    // chaîne lue mais un maillon non mesuré → « nicht gemessen », jamais 0
    const teil = kette7({ glieder: ECHT_KETTE.glieder.map((x) => (x.nr === 5 ? { nr: 5, wirksam: 0, gemessen: false } : x)) }, ECHT_VERDIKTE);
    expect(teil[4].wert).toBe("nicht gemessen");
  });
  it("contre-épreuve : Kopie forcée (clé réelle AUS → kopieVerdikte) → sortie ≠ réelle, la vraie valeur absente", () => {
    const echt = kette7(ECHT_KETTE, quelle({ verdikte: ECHT_VERDIKTE, kopie: false }).daten.verdikte);
    karte({ ...AN, [ECHTE_DATEN]: "aus" });
    const w = quelle({ verdikte: ECHT_VERDIKTE, kopie: false });
    expect([w.echt, w.daten.kopie]).toEqual([false, true]);
    const k = kette7(ECHT_KETTE, w.daten.verdikte);
    expect(k[1].zusatz).not.toBe(echt[1].zusatz);
    expect(json(k)).not.toContain(ECHT_ZUSATZ);
  });
});
