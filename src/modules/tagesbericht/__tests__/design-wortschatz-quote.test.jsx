// ============================================================
//  TAGESBERICHT · KONZEPT-REST B — décisions de design n° 9 (vocabulaire) et n° 10 (aucune couleur de performance
//  par personne), sous la clé tagesbericht:design SEULEMENT.
//   ① n° 9 : « Als Thema übernehmen » (Lernen) devient « Als Aufgabe übernehmen » ;
//   ② n° 9 : « {x} von {n} Themen » (barre de la saisie éclair) devient « {x} von {n} Aufgaben » ;
//   ③ n° 10 : la case « jours » d'une PERSONNE (la quote du mois) n'a plus de chaleur or ; TEAM GESAMT la garde ;
//  AUS (sans clé design, « aus », « AN » majuscules, design sans le module) : les octets d'hier.
//  Aucune personne réelle : noms et uuid inventés.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { LernVorschlaegeAnsicht } from "../components/LernVorschlaege.jsx";
import SchnellLeiste from "../components/SchnellLeiste.jsx";
import MonatsMatrix from "../components/MonatsMatrix.jsx";

const M = "tagesbericht:modul", DS = "tagesbericht:design";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const AN = { [M]: "an", [DS]: "an" };
const AUS = {
  "sans clé design": { [M]: "an" },
  "« aus »": { [M]: "an", [DS]: "aus" },
  "« AN » majuscules": { [M]: "an", [DS]: "AN" },
  "design sans le module": { [DS]: "an" },
  "sans carte": undefined,
};

const VORSCHLAG = { funktion_id: "f-1", funktion: "Abrechnung", schluessel: "k-1", text: "Belege prüfen", tage: 3, anzahl: 3, letzter: "2026-11-20" };
const lernen = () => renderToStaticMarkup(<LernVorschlaegeAnsicht vorschlaege={[VORSCHLAG]} darf />);
const leiste = () => renderToStaticMarkup(<SchnellLeiste stand="gespeichert" standText="Gespeichert" um="10:00" x={2} n={5} onFertig={() => {}} />);
const MONATE = [{ jahr: 2026, monat: 10, label: "Okt" }, { jahr: 2026, monat: 11, label: "Nov" }];
const ZEILEN = [
  { profil_id: "p-a", name: "Person A", proMonat: [{ erfasst: 20, soll: 20 }, { erfasst: 5, soll: 20 }], gesamt: { erfasst: 25, soll: 40, offen: 15, quote: 0.625 } },
  { profil_id: "p-b", name: "Person B", proMonat: [{ erfasst: 0, soll: 20 }, { erfasst: 15, soll: 20 }], gesamt: { erfasst: 15, soll: 40, offen: 25, quote: 0.375 } },
];
const SUMME = { proMonat: [{ erfasst: 20, soll: 40 }, { erfasst: 20, soll: 40 }], gesamt: { erfasst: 40, soll: 80, offen: 40, quote: 0.5 } };
const matrix = (art) => renderToStaticMarkup(<MonatsMatrix titel="T" art={art} monate={MONATE} zeilen={ZEILEN} summe={SUMME} />);
const personZeile = (html, id) => html.split('data-person="' + id + '"')[1].split("</tr>")[0];

afterEach(() => { karte(undefined); });

describe("design n° 9 · « Aufgabe », pas « Thema » (clé design AN)", () => {
  it("① Lernen : « Als Aufgabe übernehmen », plus jamais « Als Thema übernehmen »", () => {
    karte(AN);
    const h = lernen();
    expect(h).toContain("Als Aufgabe übernehmen");
    expect(h).not.toContain("Thema");
  });
  it("② barre de la saisie éclair : « 2 von 5 Aufgaben »", () => {
    karte(AN);
    const h = leiste();
    expect(h).toContain("2 von 5 Aufgaben");
    expect(h).not.toContain("Themen");
  });
});

describe("design n° 10 · aucune chaleur or par personne sur la quote (clé design AN)", () => {
  it("③ « tage » : les cases d'une personne sont neutres ; TEAM GESAMT garde sa chaleur", () => {
    karte(AN);
    const h = matrix("tage");
    for (const id of ["p-a", "p-b"]) {
      const z = personZeile(h, id);
      expect(z).toContain("tb-matrix-zelle");
      expect(z).not.toMatch(/tb-heat-\d/);
    }
    expect(personZeile(h, "TEAM")).toMatch(/tb-heat-\d/);
  });
});

describe("AUS · le rendu d'hier, au même octet", () => {
  for (const [name, k] of Object.entries(AUS)) {
    it(name + " : les textes d'hier et la chaleur d'hier", () => {
      karte(undefined);
      const hier = { lernen: lernen(), leiste: leiste(), tage: matrix("tage"), stunden: matrix("stunden") };
      karte(k);
      expect(lernen()).toBe(hier.lernen);
      expect(leiste()).toBe(hier.leiste);
      expect(matrix("tage")).toBe(hier.tage);
      expect(matrix("stunden")).toBe(hier.stunden);
      expect(hier.lernen).toContain("Als Thema übernehmen");
      expect(hier.leiste).toContain("2 von 5 Themen");
      expect(personZeile(hier.tage, "p-a")).toContain("tb-heat-4");
      expect(personZeile(hier.tage, "p-b")).toContain("tb-heat-0");
    });
  }
  it("clé design AN : la grille « stunden » ne change pas (hors décision n° 10 telle que demandée)", () => {
    karte(undefined);
    const hier = matrix("stunden");
    karte(AN);
    expect(matrix("stunden")).toBe(hier);
  });
});
