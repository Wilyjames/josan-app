// ============================================================
//  HOTFIX 12.11.2026 — SIPO ⇒ 425 : CE QUI SE VOIT ET CE QUI SE POSE (exigences
//  du propriétaire transmises par M2, 11:02Z).
//   ⑥ là où l'on VOIT les Funktionen d'un salarié : 425 apparaît pour qui a 100,
//      marqué « automatisch (Sipo) », sans bouton de retrait, jamais écrit
//      (Funktionsliste rendue ; dossier Verwaltung : état par fonction + source) ;
//   ⑦ la Schicht / l'Einsatz en 425 : la porte de planification accepte un Sipo
//      sans 425 brut, sans motif « fehlt » ; la liste des noms ne le marque plus
//      « nicht für diese Funktion eingetragen » ; AUS = comme aujourd'hui ;
//   ⑧ LE VIOLET (précision du propriétaire, 11:26Z : « leur nom sur la Tabelle ne doit plus sortir violet »).
//      Endroits trouvés (grep de --lila, nwahl-fremd, nwahl-in-fremd, data-fremd, passt === false) : UN mécanisme,
//      NamensWahl (src/modules/einsatzsteuerung/components/NamensWahl.jsx), deux marques :
//        a) le champ de la cellule (nwahl-in-fremd, styles.js .k2-team input.k2-in.nwahl-in-fremd) — Wochenplan
//           k2-gemeldet / k2-abgerechnet (App.jsx, eintraege = maEintraegeFuer → namenEintraege) ;
//        b) la ligne de la liste ouverte (nwahl-fremd, styles.js .nwahl-zeile.nwahl-fremd) et son rang
//           (namenKern `nichtPassend`) ; c) `fremdEingeplant` (namenKern).
//      Tous lisent `passt`, posé par namen.js `fuerFunktionMarkieren` ← funktionenWirksam. Aucun export/PDF ne colore.
//  ROUGE SANS LE HOTFIX. Sans navigateur (renderToStaticMarkup). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterAll } from "vitest";
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: ({ children, value }) => createElement("select", { value, onChange: () => {} }, children) };
});
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import FunktionsListe from "../../modules/verwaltung/components/FunktionsListe.jsx";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { funktionsLage } from "../../modules/verwaltung/logic.js";
import { sipoAutomatisch } from "../../modules/verwaltung/sipo425.js";
import { darfEingeplantWerden } from "../../modules/einsatzsteuerung/logic.js";
import { namenEintraege, namenVorschlaege } from "../../modules/einsatzsteuerung/namen.js";
import { fremdEingeplant } from "../../modules/einsatzsteuerung/namenKern.js";
import NamensWahl from "../../modules/einsatzsteuerung/components/NamensWahl.jsx";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const EIN = { "funktion.sipo_425": "ein" };
const HEUTE = "2026-11-12";
const SD = { mitarbeiter: [{ id: "a", name: "Anna Sipo", funktionen: ["100 SI"] }, { id: "b", name: "Bert Hfe", funktionen: ["425 WS HFE"] }], dokumentRegel: "auch_fehlend" };
const TYPEN = [
  { id: "schein-sipo", name: "Prüfungsschein Sipo", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "schein-hfe", name: "Prüfungsschein WS HFE", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["425 WS HFE"] },
];
const DOCS = [{ id: "d1", mitarbeiterId: "a", typId: "schein-sipo", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" } }];
const rendre = () => renderToStaticMarkup(createElement(FunktionsListe, {
  stammdaten: SD, qualis: [], wochen: [], heute: HEUTE, maFunktionen: null, darfSchreiben: true, onUebernehmen: () => {} }));
afterAll(() => _readFromFuerBank(null));

describe("Sipo ⇒ 425 · ce qui se voit", () => {
  it("⑥ Funktionsliste : EIN, 425 « automatisch (Sipo) » pour Anna, sans bouton de retrait ; AUS : rien", () => {
    _readFromFuerBank(null);
    const aus = rendre();
    expect(aus).not.toContain("automatisch (Sipo)");
    _readFromFuerBank(EIN);
    const ein = rendre();
    expect(ein).toContain('data-testid="fnl-auto-a-425 WS HFE"');
    expect(ein).toContain("automatisch (Sipo)");
    expect(ein).not.toContain("fnl-auto-b-");             // 425 brut : pas de pastille automatique
    expect(ein).not.toContain('data-testid="fnl-weg-a-425 WS HFE"');   // non supprimable à la main
    expect(ein).toContain('data-testid="fnl-weg-a-100 SI"');
    // rien d'autre ne bouge : retirer la pastille automatique rend exactement le rendu AUS
    expect(ein.replace(/<span class="fnl-chip-paar" data-testid="fnl-auto-[^"]*">.*?<\/span><\/span>/g, "")).toEqual(aus);
  });
  it("⑥ dossier Verwaltung : l'état par fonction montre 425 (einsatzbereit par Sipo), la liste éditée reste brute", () => {
    _readFromFuerBank(EIN);
    const fn = ["100 SI"];
    const lage = funktionsLage(DOCS, TYPEN, [...fn, ...sipoAutomatisch(fn)], new Date(HEUTE), { dokumentRegel: "auch_fehlend" }, { maId: "a" });
    expect(lage.map((l) => [l.funktion, l.planbar])).toEqual([["100", true], ["425", true]]);
    expect(fn).toEqual(["100 SI"]);
    _readFromFuerBank(null);
    expect(sipoAutomatisch(fn)).toEqual([]);
    const src = readFileSync(join(RACINE, "modules", "verwaltung", "components", "VerwaltungBereich.jsx"), "utf8");
    expect(src).toMatch(/vw\.dokumentTypen, fnLage, new Date\(\)/);                 // l'état par fonction lit la liste affichée
    expect(src).toMatch(/useState\(fn\.join\(", "\)\)/);                              // l'éditeur garde la liste brute
    expect(src).toMatch(/fnAuto\.has\(f\.funktion\) && <small[^>]*> · \{tt\(SIPO_AUTO_TEXT\)\}/);
  });
});

describe("Sipo ⇒ 425 · la Schicht en 425", () => {
  const k = { stammdaten: SD, maDokumente: DOCS, dokumentTypen: TYPEN, maFunktionen: null, verfuegbarkeit: {} };
  const ma = SD.mitarbeiter[0];
  const fehlt425 = (r) => (r.gruende || []).some((g) => g.fehlt && (g.funktionen || []).includes("425"));
  it("⑦ AUS : Anna (Sipo) en 425 → motif « fehlt » du Schein 425, comme aujourd'hui", () => {
    _readFromFuerBank(null);
    const r = darfEingeplantWerden(ma, { datum: HEUTE, funktion: "425 WS HFE", name: ma.name }, k);
    expect(fehlt425(r)).toBe(true);
    expect(r.erlaubt).toBe(false);
  });
  it("⑦ EIN : Anna (Sipo) en 425 → acceptée, sans motif « fehlt » ; Bert (425 brut, sans papier) reste refusé", () => {
    _readFromFuerBank(EIN);
    const r = darfEingeplantWerden(ma, { datum: HEUTE, funktion: "425 WS HFE", name: ma.name }, k);
    expect(fehlt425(r)).toBe(false);
    expect(r.erlaubt).toBe(true);
    const b = darfEingeplantWerden(SD.mitarbeiter[1], { datum: HEUTE, funktion: "425 WS HFE", name: "Bert Hfe" }, k);
    expect(fehlt425(b)).toBe(true);
    const sipoFuerBert = darfEingeplantWerden(SD.mitarbeiter[1], { datum: HEUTE, funktion: "100 SI", name: "Bert Hfe" }, k);
    expect(sipoFuerBert.erlaubt).toBe(false);   // jamais l'inverse
  });
  it("⑦ la liste des noms d'une ligne 425 : Anna n'est plus « nicht für diese Funktion eingetragen » sous EIN", () => {
    const anna = () => namenEintraege(SD, { funktion: "425 WS HFE" }).find((e) => e.maId === "a");
    _readFromFuerBank(null);
    expect(JSON.stringify(anna())).toContain("nicht für diese Funktion eingetragen");
    _readFromFuerBank(EIN);
    expect(JSON.stringify(anna())).not.toContain("nicht für diese Funktion eingetragen");
  });
});

describe("Sipo ⇒ 425 · le violet", () => {
  const zelle = (wert) => renderToStaticMarkup(createElement(NamensWahl, { wert, eintraege: namenEintraege(SD, { funktion: "425 WS HFE" }), anker: "k2-gemeldet", className: "k2-in" }));
  it("⑧a champ de la cellule : Anna (Sipo) sur une Schicht 425 — violet sous AUS, plus violet sous EIN ; Bert (425 brut) jamais", () => {
    _readFromFuerBank(null);
    expect(zelle("Anna Sipo")).toContain("nwahl-in-fremd");
    expect(zelle("Bert Hfe")).not.toContain("nwahl-in-fremd");
    _readFromFuerBank(EIN);
    expect(zelle("Anna Sipo")).not.toContain("nwahl-in-fremd");
    expect(zelle("Anna Sipo")).not.toContain("data-fremd");
    expect(zelle("Bert Hfe")).not.toContain("nwahl-in-fremd");
  });
  it("⑧b liste ouverte : Anna n'est plus `passt: false` ni rangée derrière sous EIN ; sur une Schicht 100, Bert (425) reste violet", () => {
    _readFromFuerBank(null);
    expect(namenVorschlaege(SD, "a", { funktion: "425 WS HFE" }).find((e) => e.maId === "a").passt).toBe(false);
    _readFromFuerBank(EIN);
    expect(namenVorschlaege(SD, "a", { funktion: "425 WS HFE" }).find((e) => e.maId === "a").passt).not.toBe(false);
    expect(namenEintraege(SD, { funktion: "100 SI" }).find((e) => e.maId === "b").passt).toBe(false);   // jamais l'inverse
  });
  it("⑧c fremdEingeplant : AUS vrai, EIN faux pour Anna en 425", () => {
    _readFromFuerBank(null);
    expect(fremdEingeplant(namenEintraege(SD, { funktion: "425 WS HFE" }), "Anna Sipo")).toBe(true);
    _readFromFuerBank(EIN);
    expect(fremdEingeplant(namenEintraege(SD, { funktion: "425 WS HFE" }), "Anna Sipo")).toBe(false);
  });
});
