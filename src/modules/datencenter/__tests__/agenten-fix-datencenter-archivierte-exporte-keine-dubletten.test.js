// ============================================================
//  FIX 10.09.2026 — UNE VERSION REMPLACÉE N'EST PAS UN DOUBLON.
//
//  TROUVÉ À L'ÉCRAN (sonde a9-r22-datencenter-oeil, staging, build BI8_4XVl) :
//  après une journée d'exports du Lohn-Monat, le panneau PRÜFUNG du
//  Datencenter annonçait « ⧉ 3 Dubletten » — « 28× Josan_Lohn_2026-09.csv ·
//  SEHR WAHRSCHEINLICH · gleicher Name, gleiche Zuordnung, gleicher Tag ».
//  Vingt-huit VERSIONS ARCHIVÉES du même fichier, comptées comme des doubles.
//
//  LA RÈGLE. Décision 28 : chaque export refait remplace le précédent
//  (« Ersetzt die Datei vom … ») et l'ancien reste au centre, `archiviert`,
//  jamais détruit (`lohnexport.js` l.352-362 ; `sammleDokumente` l.629-646 :
//  `startStatus: "archiviert"`). Une pièce archivée est, par définition,
//  remplacée par une autre : elle n'est pas un doublon de celle qui la
//  remplace. Elle sort donc du rapprochement §12.1 — et reste lisible au
//  centre, avec sa date et son empreinte.
//
//  CE QUE CE BANC PROUVE, par les portes réelles : `sammleDokumente` avec des
//  items `state:lohnexporte` tels que `lohnExportAblegen` les écrit (un
//  `aktuell`, deux `archiviert` du même fichier, même jour), `wendeOverlayAn`
//  (la couche document, qui pose `bearbStatus` — hooks.js `alle`), puis le MÊME
//  filtre + map que `DokumentPruefung.jsx` — recopié ici mot pour mot.
// ============================================================
import { describe, it, expect } from "vitest";
import { sammleDokumente, wendeOverlayAn } from "../logic.js";
import { dubletten } from "../../dateien/qualitaet.js";

/** LA PORTE DE L'ÉCRAN, mot pour mot (DokumentPruefung.jsx, `doppelt`). */
const wiePruefung = (dokumente) => dubletten(dokumente.filter((d) => d.bearbStatus !== "archiviert").map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "",
  lieferant: d.lieferant || "",
  referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
  betragCt: d.betragCt || 0, datum: d.datum,
})));

/** Ce que la porte faisait AVANT le fix (sans le filtre) — pour prouver que
 *  le doublon existait bien, et que c'est le filtre qui le retire. */
const wieVorher = (dokumente) => dubletten(dokumente.map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "",
  lieferant: d.lieferant || "",
  referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
  betragCt: d.betragCt || 0, datum: d.datum,
})));

const TAG = "2026-09-10T";
const exportItem = (id, status, h) => ({
  id, datei: "Josan_Lohn_2026-09.csv", typ: "csv", monat: "2026-09", herkunft: "Lohn-Monat",
  status, ts: `${TAG}${h}:00:00.000Z`, akteur: "Administrator", schluessel: "csv|Lohn-Monat|2026-09",
});

describe("Datencenter · PRÜFUNG — les versions archivées d'un export ne sont pas des Dubletten", () => {
  const lohnExporte = [
    exportItem("e1", "archiviert", "10"),
    exportItem("e2", "archiviert", "12"),
    exportItem("e3", "aktuell", "14"),
  ];
  const dokumente = wendeOverlayAn(sammleDokumente({ lohnExporte }));

  it("le centre garde les trois versions (rien n'est détruit), deux archivées et une actuelle", () => {
    const exporte = dokumente.filter((d) => String(d.id).startsWith("lohnexport:"));
    expect(exporte).toHaveLength(3);
    expect(exporte.filter((d) => d.bearbStatus === "archiviert").map((d) => d.id).sort()).toEqual(["lohnexport:e1", "lohnexport:e2"]);
    expect(exporte.find((d) => d.id === "lohnexport:e3").bearbStatus).toBe("bearbeitet");
  });

  it("AVANT le fix, ces trois versions formaient un groupe « sehr wahrscheinlich » (le défaut vu à l'écran)", () => {
    const vorher = wieVorher(dokumente);
    expect(vorher.length).toBeGreaterThanOrEqual(1);
    expect(vorher.some((g) => g.grund === "gleicher Name, gleiche Zuordnung, gleicher Tag")).toBe(true);
  });

  it("la porte de l'écran ne compte plus aucune Dublette : une version remplacée n'est pas un doublon", () => {
    expect(wiePruefung(dokumente)).toEqual([]);
  });

  it("deux versions ACTUELLES du même fichier le même jour restent une Dublette (le filtre ne masque que l'archivé)", () => {
    const zwei = wendeOverlayAn(sammleDokumente({ lohnExporte: [exportItem("a1", "aktuell", "10"), exportItem("a2", "aktuell", "12")] }));
    const gruppen = wiePruefung(zwei);
    expect(gruppen).toHaveLength(1);
    expect(gruppen[0].grund).toBe("gleicher Name, gleiche Zuordnung, gleicher Tag");
  });
});
