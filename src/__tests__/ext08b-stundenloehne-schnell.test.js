// ============================================================
//  EXT-08b · STUNDENLÖHNE SCHNELL (3.5) — 28.10.2026.
//
//  GEMESSEN (scripts/r34/lohn-bank, VT2609 120 MA, CPU×4, Netz 6 × 250 ms ;
//  Schwelle : scripts/ext08-tarif/stundenloehne-bank.mjs) : die Ansicht
//  « Stundenlöhne » war erst nach 1,5–2,2 s bereit (Deploy-Messung 2,3 s).
//  Zwei Ursachen, beide UNTER dem sichtbaren Bereich :
//   ① die Tabelle « Stundenlöhne je Mitarbeiter & Funktion » steht bei
//     1 790 px (Fenster 1 000 px). Ihre Zeilen (SichtbarZeilen) beobachten
//     die EIGENE rollende Hülle (.table-scroll, 62vh) : was IN der Hülle
//     sichtbar wäre, wurde gesetzt, auch wenn die Hülle selbst weit unter dem
//     Rand lag — vier Schübe bis 1,9 s ;
//   ② « Konditionen mit Gültig-ab » ganz unten lädt einen eigenen Chunk
//     (faul) und liest state:lohnkonditionen : Gerüst und Anfrage hielten
//     die Ansicht bis ~1,3 s offen.
//  DIE KORREKTUR : beide Blöcke in SichtbarBlock (Wurzel = das Fenster,
//  Vorlauf 600 px) — gesetzt, wenn die Seite sie annähert ; der Abschnitt
//  sofort beim Deep-Link des Prüfassistenten (satzZiel) ; beim Drucken alles. Ein neuer Deep-Link (satzZiel.t) setzt ihn neu.
//  Nachher : bereit 287–381 ms, 0 Anfragen beim Öffnen,
//  Text je Rolle gleich (texte-vergleich : 3 Ansichten gleich), 0 Schreibungen.
//  Diese Bank hält die Form ; ohne die Korrektur ist sie rot.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");
const APP = readFileSync(join(ROOT, "src/legacy/App.jsx"), "utf8");
const LOHN = APP.slice(APP.indexOf("function LohnSaetze({data,setStammdaten,satzZiel})"), APP.indexOf("function LohnZustaendig("));
const VIEW = APP.slice(APP.indexOf("function LohnSaetzeView(props)"), APP.indexOf("// ---------- LEISTUNGSNACHWEISE"));

describe("EXT-08b · was unter dem Rand liegt, wird erst beim Annähern gesetzt", () => {
  it("SichtbarBlock ist importiert (auf einer bestehenden Importzeile)", () => {
    expect(APP).toMatch(/^import SichtbarBlock from "\.\.\/components\/SichtbarBlock\.jsx"; import TarifFeld from/m);
  });
  it("der Abschnitt je Mitarbeiter & Funktion steht in SichtbarBlock — sofort beim Deep-Link", () => {
    // Der ganze Abschnitt (Kopf, Suche, Tabelle) : so bleibt « …</table></div></Sec> »
    // unverändert, das r34-loehne-sichtbar-zeilen ④ wörtlich liest.
    const auf = LOHN.indexOf('<SichtbarBlock key={satzZiel&&satzZiel.t||"-"} hoehe="calc(62vh + 230px)" sofort={!!(satzZiel&&satzZiel.name)}><Sec n="€/h" t="STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION"');
    expect(auf).toBeGreaterThan(0);
    const zu = LOHN.indexOf("</SichtbarZeilen>);})}</tbody></table></div></Sec></SichtbarBlock>");
    expect(zu).toBeGreaterThan(auf);
    // genau dieser Abschnitt : die SichtbarZeilen-Zeilen liegen dazwischen
    expect(LOHN.slice(auf, zu)).toContain("<SichtbarZeilen key={m.id}");
    // die drei kleinen Tabellen oben bleiben sofort gesetzt
    expect((LOHN.slice(0, auf).match(/<SichtbarBlock/g) || []).length).toBe(0);
  });
  it("Konditionen mit Gültig-ab (eigener Chunk + state:lohnkonditionen) steht in SichtbarBlock", () => {
    expect(VIEW).toContain("<SichtbarBlock hoehe={320}><KonditionenGueltigAb sd={props.data.stammdaten} drole={props.drole} toast={props.toast}/></SichtbarBlock>");
  });
  it("App.jsx bleibt zeilenneutral (22520 Zeilen)", () => {
    expect(APP.split("\n").length).toBe(22521);
  });
});
