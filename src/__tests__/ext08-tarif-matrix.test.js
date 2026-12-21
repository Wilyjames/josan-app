// ============================================================
//  EXT-08 · TARIF-MATRIX (Anzeige 3.5) — 28.10.2026.
//
//  Die Matrizen der Sätze und Preise : VERWALTUNG › Stundenlöhne
//  (`LohnSaetze`, App.jsx), Projekte › Preiskatalog je Kunde und
//  Projekte › ein Projekt › Soll/Preis/Ist je Funktion (ProjekteBereich).
//
//  DER BEFUND, AM SCHIRM GEMESSEN (scripts/ext08-tarif/matrix-bank.mjs,
//  Chromium, lang="de", Gebietsschema de-DE, 1440/1024/768/390 px, hell und
//  dunkel) :
//   ① `<input type="number">` zeigte « 19.5 » und machte aus getipptem
//     « 19,5 » die Zahl 195 — das Komma fiel stumm weg ;
//   ② die Zahl stand links im Feld (Chromium reserviert rechts die
//     Drehknöpfe), obwohl die Klasse `text-align:right` sagte ;
//   ③ bis 1024 px waren die Felder 30–32 px hoch und « ± Zusätze » 15 px :
//     Ziele unter 44 px auf dem Tablet.
//  Diese Bank hält die FORM, die das behebt ; die Schirm-Bank hält das Bild.
//  Ohne den Fix ist sie rot (kein TarifFeld, type="number", keine Klasse).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { kommaText, punktText } from "../lib/tarifZahl.js";
import TarifFeld from "../components/TarifFeld.jsx";
import { css } from "../styles.js";

const ROOT = join(import.meta.dirname, "..", "..");
const lies = (p) => readFileSync(join(ROOT, p), "utf8");
const APP = lies("src/legacy/App.jsx");
const PROJ = lies("src/modules/projekte/components/ProjekteBereich.jsx");
const STYLES = lies("src/styles.js");

const LOHN = APP.slice(APP.indexOf("function LohnSaetze({data,setStammdaten,satzZiel})"), APP.indexOf("function LohnZustaendig("));
const KATALOG = PROJ.slice(PROJ.indexOf('data-anker="pm-projekt-bearbeiten"'), PROJ.indexOf("ÉTAGE 2 — UN projet"));
const SOLLPREIS = PROJ.slice(PROJ.indexOf("Je Funktion: Soll-Stunden und Verkaufspreis"), PROJ.indexOf("Material (Soll) — Name: Menge"));

describe("EXT-08 · die Zahl eines Satzes : Komma am Schirm, derselbe Wert im Speicher", () => {
  it("zeigt mit Komma, ohne Rundung und ohne Tausenderpunkt", () => {
    expect(kommaText(19.5)).toBe("19,5");
    expect(kommaText("19.5")).toBe("19,5");
    expect(kommaText(17)).toBe("17");
    expect(kommaText(0.25)).toBe("0,25");
    expect(kommaText(1234.5)).toBe("1234,5");
    expect(kommaText("")).toBe("");
    expect(kommaText(null)).toBe("");
    expect(kommaText(undefined)).toBe("");
  });
  it("gibt nach außen die Form des alten Zahlenfelds weiter (Punkt, leer = leer)", () => {
    expect(punktText("19,5")).toBe("19.5");
    expect(punktText("19.5")).toBe("19.5");
    expect(punktText("1.234,5")).toBe("1234.5");
    expect(punktText(" 17 ")).toBe("17");
    expect(punktText("")).toBe("");
    expect(punktText("-2,5")).toBe("-2.5");
  });
  it("eine halbe Eingabe gibt NICHTS weiter (kein Springen, kein falscher Satz)", () => {
    expect(punktText("19,")).toBeNull();
    expect(punktText(",")).toBeNull();
    expect(punktText("1,2,3")).toBeNull();
    expect(punktText("abc")).toBeNull();
  });
  it("hin und zurück : jeder gespeicherte Wert kommt unverändert wieder", () => {
    for (const v of [0, 0.5, 12, 15.75, 19.5, 48.5, 168, -1.5]) expect(+punktText(kommaText(v))).toBe(v);
  });
  it("das Feld : Text mit Dezimaltastatur, Sprache de, Komma im Wert", () => {
    const html = renderToStaticMarkup(createElement(TarifFeld, { className: "inp cell lohn", value: 19.5, onChange: () => {}, step: "0.5", type: "number" }));
    expect(html).toMatch(/type="text"/);
    expect(html).toMatch(/inputMode="decimal"|inputmode="decimal"/);
    expect(html).toMatch(/lang="de"/);
    expect(html).toMatch(/value="19,5"/);
    expect(html).toMatch(/class="inp cell lohn tarif-zahl"/);
    expect(html).not.toMatch(/step=|type="number"/);
    const html2 = renderToStaticMarkup(createElement(TarifFeld, { className: "inp cell w-betrag", defaultValue: 48.5, onBlur: () => {} }));
    expect(html2).toMatch(/value="48,5"/);
  });
});

describe("EXT-08 · die drei Matrizen tragen das Feld und die Klasse", () => {
  it("Stundenlöhne : kein Zahlenfeld mehr, jede Tabellen-Hülle ist .tarif-matrix", () => {
    expect(LOHN.length).toBeGreaterThan(1000);
    expect(LOHN).not.toMatch(/type="number"/);
    expect((LOHN.match(/<(TarifFeld|StundenlohnFeld)\b[^>\n]*className="inp cell lohn"/g) || []).length).toBe(5);   // P059-6 (11.11, tranché A.chef-uniques) : StundenlohnFeld rend un TarifFeld (lohn/stundenlohnFeld.js)
    expect(LOHN).not.toMatch(/<div className="table-scroll"><table className="tbl loehne">/);
    expect((LOHN.match(/<div className="table-scroll tarif-matrix"><table className="tbl loehne">/g) || []).length).toBe(4);
  });
  it("Preiskatalog je Kunde : TarifFeld in .tarif-matrix, Schreiben weiter erst beim Verlassen", () => {
    expect(KATALOG).not.toMatch(/type="number"/);
    // M11 · PROJEKT-FORMAT-1204 (04.12, hotfix demandé par M3) : le Preiskatalog prend la grammaire de la grille SOLL —
    // une colonne par fonction (.pj-sm.pj-kat-raster, mesurée dans Chromium) au lieu d'un <table> à défilement ; le
    // TarifFeld et son écriture à la sortie du champ (onBlur → katalogSetzen) restent à l'identique.
    expect(KATALOG).toMatch(/className="pj-sm pj-kat-raster"/);
    expect(KATALOG).toMatch(/<TarifFeld className="inp cell w-betrag"[\s\S]*?onBlur=\{\(e\) => projekteRepository\.katalogSetzen\(katalogKunde\.trim\(\), c, e\.target\.value, akteur\)/);
  });
  it("Projekt Soll/Preis/Ist : TarifFeld in .tarif-matrix, der Katalog-Platzhalter mit Komma", () => {
    expect(SOLLPREIS).not.toMatch(/type="number"/);
    // M11 · PROJEKT-FORMAT-1204 (04.12, hotfix demandé par M3) : la grille SOLL n'est plus un <table> à défilement mais
    // une colonne par fonction (.pj-sm, mesurée dans Chromium : projekt-format-1204-browser.test.js) ; sans prix du
    // Katalog, plus de « — » en filigrane. Le reste tient : TarifFeld (3), le Katalog-Platzhalter avec Komma.
    expect(SOLLPREIS).toMatch(/<div className=\{"pj-sm" \+ \(sollAlle \? " alle" : ""\)\} data-pj-soll="matrix">/);   // 04.12 (M11, int15 #12) : au téléphone la classe `alle` montre aussi les fonctions vides
    expect((SOLLPREIS.match(/<TarifFeld/g) || []).length).toBe(3);
    expect(SOLLPREIS).toMatch(/placeholder=\{katalog\[c\] != null \? kommaText\(katalog\[c\]\) : ""\}/);
  });
});

describe("EXT-08 · Charte 4B : Klassen in styles.js, kein festes Weiß, kein !important, 44 px", () => {
  const block = css.slice(css.indexOf(".table-scroll.tarif-matrix thead th"), css.indexOf(".tarif-matrix .linkbtn{display:inline-flex;align-items:center}}") + 60);
  it("der Block steht in der Feuille", () => {
    expect(css).toContain(".table-scroll.tarif-matrix thead th,.table-scroll.tarif-matrix .tbl td.b:first-child{background:var(--flaeche)}");
    expect(css).toContain(".tarif-matrix .tarif-zahl{text-align:right;font-variant-numeric:tabular-nums}");
    // Die Ecke (oben und links klebend) über den Kopfzellen : .table-scroll thead th hat z-index 2.
    // 28.10.2026 · EXT-06 3.5.1 : le coin monte à 4 — au Tablett (styles/tablet.js) les têtes sont à 3 et ce
    // sélecteur, plus spécifique, ramenait le coin à leur niveau (matrix-bank : « Kopfzellen laufen über die Ecke »
    // à 1024/768 px). La promesse reste : le coin au-dessus des têtes.
    expect(css).toContain(".table-scroll.tarif-matrix thead th:first-child,.table-scroll .tbl.loehne thead th:first-child{z-index:4}");
    expect(css).toMatch(/@media\(max-width:1024px\)\{\.tarif-matrix \.inp\.cell,\.tarif-matrix \.linkbtn,\.tarif-matrix \.edp-del\{min-height:44px\}/);
  });
  it("keine feste Farbe, kein !important, keine Backticks im Kommentar", () => {
    expect(block.length).toBeGreaterThan(100);
    expect(block).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important/);
    const zeile = STYLES.split("\n").find((l) => l.includes("EXT-08 Tarif-Matrix"));
    expect(zeile).toBeTruthy();
    expect(zeile.slice(zeile.indexOf("/* EXT-08"), zeile.indexOf("*/", zeile.indexOf("/* EXT-08")))).not.toMatch(/`/);
  });
  it("zeilenneutral : App.jsx 22520, styles.js 21440 Zeilen", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
