// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'ÉCRAN ASSEMBLÉ
//
//  ① la page se peint sans dossier, sans chute, et dit ce qu'elle attend ;
//  ② le système posé : choix, liste de matériel, limites avec leur source ;
//  ③ les autres Projektierungen : saisies, résultats, feuilles ;
//  ④ le dessin sur le plan : sans fichier, l'écran le demande ;
//  ⑤ le dossier accepte les saisies neuves, refuse une valeur hors règle, et
//     se rouvre quand on touche à un dossier contrôlé.
//  Les gestes eux-mêmes sont éprouvés par les fonctions pures ; ici, le rendu
//  statique (pas de navigateur dans les bancs). Personnes et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { DOSSIER_ANGABEN, OPTION_FELDER, ZUSTAND, dossierAnlegen, modellMitKorrekturen, optionSetzen, planVon, pruefungAbschliessen, zurPruefungGeben } from "../dossier.js";
import { PARAMETER_WEITERE } from "../weitereProjektierungen.js";
import { seitenVon } from "../blattWeitere.js";
import { schulfall } from "./siplaFixture.js";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;

const Bereich = (await import("../components/ProjektierungBereich.jsx")).default;
const SystemAbschnitt = (await import("../components/SystemAbschnitt.jsx")).default;
const WeitereAbschnitt = (await import("../components/WeitereAbschnitt.jsx")).default;
const LageplanAbschnitt = (await import("../components/LageplanAbschnitt.jsx")).default;

const PLANER = { id: "u-1", name: "Planer" };
const PRUEFER = { id: "u-2", name: "Prüfer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const neu = (mehr = {}) => dossierAnlegen({ id: "d-1", modell: siplaModell(schulfall({ ...mehr, tabellen: { ...OHNE_LA, ...mehr.tabellen } })), datei: { name: "plan.pdf" }, akteur: PLANER, zeit: T(1) }).dossier;
const mit = (dossier, feld, wert) => { const r = optionSetzen(dossier, { feld, wert, akteur: PLANER, zeit: T(2) }); expect(r.fehler, feld).toBeUndefined(); return r.dossier; };
const html = (komponente, props) => renderToStaticMarkup(createElement(komponente, props));
const marke = (text, anker) => new RegExp(`data-anker="${anker}"`).test(text);
const teile = (dossier) => ({ plan: planVon(dossier, { haus: {} }), modell: modellMitKorrekturen(dossier.modell, dossier.korrekturen), optionen: dossier.optionen });

describe("① la page, sans dossier", () => {
  it("se peint, demande le Sicherungsplan, et offre déjà la Lf-Signalisierung", () => {
    const text = html(Bereich, { data: { weeks: [] }, akteur: "Planer" });
    expect(marke(text, "projektierung-datei")).toBe(true);
    expect(text).toContain("Sicherungsplan lesen (PDF)");
    expect(text).toContain("projektierung.bereich-werkzeuge");
    for (const anker of ["projektierung-tabelle", "projektierung-dossier", "projektierung-regeln", "projektierung-system", "projektierung-weitere", "projektierung-lageplan-rahmen"]) expect(marke(text, anker), anker).toBe(false);
  });

  it("sans nom de personne, l'écran dit pourquoi aucun dossier ne s'ouvrira", () => {
    expect(html(Bereich, { data: {}, akteur: "" })).toContain("Ohne den Namen des Bearbeiters");
    expect(html(Bereich, { data: {}, akteur: "Planer" })).not.toContain("Ohne den Namen des Bearbeiters");
  });
});

describe("② le système posé", () => {
  it("sans marque : la liste de matériel sort, aucune limite n'est montrée", () => {
    const t = teile(neu());
    const text = html(SystemAbschnitt, { ...t, setzen: () => true, gesperrt: false });
    expect(marke(text, "projektierung-stueckliste")).toBe(true);
    expect(text).toContain("Warngeber");
    expect(text).toContain("Einschaltstelle");
    expect(marke(text, "projektierung-system-grenzen")).toBe(false);
  });

  it("un fabricant : son nom, ses limites sourcées, et les limites sans source publique laissées vides", () => {
    const t = teile(mit(neu(), "systemProfil", "zoellner_mfw"));
    const text = html(SystemAbschnitt, { ...t, setzen: () => true, gesperrt: false });
    expect(text).toContain("ZÖLLNER Signal GmbH");
    expect(marke(text, "projektierung-system-grenzen")).toBe(true);
    expect(text).toContain("keine öffentliche Quelle, siehe Betriebsanleitung");
    expect(text).toContain("Bahntechnisch freigegebene");
  });

  it("un plan sans feuille d'avertissement n'a pas cette section", () => {
    const t = teile(neu({ ngl1: { massnahme: 1 } }));
    expect(t.plan.blaetter.filter((b) => b.blattArt === "warnsystem")).toEqual([]);
    expect(html(SystemAbschnitt, { ...t, setzen: () => true, gesperrt: false })).toBe("");
  });

  it("2.12 éteint des chaînes : la section demande le texte de 3.6 et nomme l'Anlage 3", () => {
    const t = teile(neu({ texte: { t212: "gemäß folgender Festlegung durch die BzS: Kette 2 nachts aus" } }));
    const text = html(SystemAbschnitt, { ...t, setzen: () => true, gesperrt: false });
    expect(marke(text, "projektierung-ketten-kennzeichnung")).toBe(true);
    expect(text).toContain("Anlage 3");
  });

  it("dossier fermé à la saisie : les champs sont désactivés", () => {
    const t = teile(neu());
    expect(html(SystemAbschnitt, { ...t, setzen: () => true, gesperrt: true })).toMatch(/data-anker="projektierung-system-profil"[^>]*disabled|disabled[^>]*data-anker="projektierung-system-profil"/);
  });
});

describe("③ les autres Projektierungen", () => {
  it("chaque voie a son Gefahrenbereich ; les voies fermées ont leurs Sh 2 ; les feuilles se comptent", () => {
    const d = neu();
    const t = teile(d);
    const text = html(WeitereAbschnitt, { ...t, setzen: () => true, gesperrt: false, blattAngaben: { status: "entwurf" } });
    expect(marke(text, "projektierung-weitere-gleise")).toBe(true);
    expect(marke(text, "projektierung-weitere-sh2")).toBe(t.plan.weitere.sperrsignale.length > 0);
    const seiten = seitenVon(t.modell, t.plan.weitere);
    expect(marke(text, "projektierung-weitere-pdf")).toBe(seiten.length > 0);
  });

  it("des postes sans système : le plan de postes et ses saisies apparaissent", () => {
    const t = teile(neu({ ngl1: { massnahme: 8 } }));
    const text = html(WeitereAbschnitt, { ...t, setzen: () => true, gesperrt: false, blattAngaben: { status: "entwurf" } });
    expect(t.plan.weitere.postenplaene.length + t.plan.weitere.absperrposten.length).toBeGreaterThan(0);
    if (t.plan.weitere.postenplaene.length) expect(marke(text, "projektierung-weitere-posten")).toBe(true);
    if (t.plan.weitere.absperrposten.length) expect(marke(text, "projektierung-weitere-absperrposten")).toBe(true);
  });

  it("une Feste Absperrung : sa pose se saisit (réduction, écart, machines)", () => {
    const t = teile(neu({ ngl1: { massnahme: 2 } }));
    const text = html(WeitereAbschnitt, { ...t, setzen: () => true, gesperrt: false, blattAngaben: { status: "entwurf" } });
    expect(marke(text, "projektierung-weitere-fa")).toBe(true);
    // La liste de la maison (JosanWahl, Wortlaut 459) ne peint que le choix fait : le champ se reconnaît à son ancre.
    expect(marke(text, "projektierung-weitere-ngl1-reduzierung")).toBe(true);
  });

  it("caténaire et tunnel : cochés, leurs champs s'ouvrent, et le résultat se lit", () => {
    let d = mit(neu(), "oberleitung", { ausgeschaltet: true, schaltKmVon: 12, schaltKmBis: 14 });
    d = mit(d, "tunnel", { kmVon: 12.5, kmBis: 12.9, nischen: true });
    const t = teile(d);
    const text = html(WeitereAbschnitt, { ...t, setzen: () => true, gesperrt: false, blattAngaben: { status: "entwurf" } });
    expect(marke(text, "projektierung-weitere-ol-von")).toBe(true);
    expect(marke(text, "projektierung-weitere-tunnel-nischen")).toBe(true);
    expect(marke(text, "projektierung-weitere-ol-ergebnis")).toBe(true);
    expect(text).toContain("El 6");
  });
});

describe("④ le dessin sur le plan", () => {
  it("sans fichier en main, l'écran demande de le choisir de nouveau ; sans feuille, pas de section", () => {
    const t = teile(neu());
    const text = html(LageplanAbschnitt, { datei: null, anlagen: [], seitenzahl: 0, blaetter: t.plan.blaetter, zeichnungen: {}, onZeichnungen: () => {} });
    expect(text).toContain("bitte die Datei des Sicherungsplans erneut wählen");
    expect(html(LageplanAbschnitt, { datei: null, anlagen: [], seitenzahl: 0, blaetter: [], zeichnungen: {}, onZeichnungen: () => {} })).toBe("");
    // Un dossier rouvert n'a plus son PDF (il n'est jamais gardé) : l'écran offre de le choisir, pour le dessin seulement.
    expect(marke(html(LageplanAbschnitt, { datei: null, onDatei: () => {}, anlagen: [], seitenzahl: 0, blaetter: t.plan.blaetter, zeichnungen: {}, onZeichnungen: () => {} }), "projektierung-lageplan-datei")).toBe(true);
  });
});

describe("⑤ le dossier et les saisies neuves", () => {
  it("toutes les saisies de l'écran sont des champs du dossier", () => {
    for (const feld of ["systemProfil", "systemDetektor", "zentraleKm", "ausschaltstellen", "katastermaschine", "kennzeichnung36", "gleisWerte", "versicherte", "posten", "sperrung", "tunnel", "oberleitung", "postenVerbindungM", "handschalterVerlaengerung"]) {
      expect(OPTION_FELDER, feld).toContain(feld);
    }
    expect(new Set(OPTION_FELDER).size).toBe(OPTION_FELDER.length);
    expect(DOSSIER_ANGABEN.filter((k) => k in PARAMETER_WEITERE)).toEqual([]);
  });

  it("une saisie change le calcul et laisse sa ligne au fil", () => {
    const d = mit(neu(), "gleisWerte", { ngl1: { seitlicherGleisbereichM: 1.5 } });
    expect(d.spur.at(-1)).toMatchObject({ aktion: "option_gesetzt", feld: "gleisWerte" });
    const raum = planVon(d, { haus: {} }).weitere.raum.find((r) => r.gleis === "ngl1");
    expect(raum.seitlich).toMatchObject({ istM: 1.5, ok: false });
  });

  it("une valeur hors des bornes d'une règle n'entre pas, qu'elle soit d'un fichier de règles ou de l'autre", () => {
    const d = neu();
    expect(optionSetzen(d, { feld: "sh2SicherheitsabstandM", wert: 10, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "wert_ausserhalb_regel" });
    expect(optionSetzen(d, { feld: "sicherheitszuschlagS", wert: 5, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "wert_ausserhalb_regel" });
    expect(optionSetzen(d, { feld: "gibt_es_nicht", wert: 1, akteur: PLANER, zeit: T(2) })).toEqual({ fehler: "feld_unbekannt" });
  });

  it("toucher à un dossier contrôlé le rouvre : version suivante, plus de contrôleur", () => {
    const pret = zurPruefungGeben(neu(), { akteur: PLANER, zeit: T(2) }).dossier;
    const controle = pruefungAbschliessen(pret, { akteur: PRUEFER, zeit: T(3), ergebnis: "geprueft" }).dossier;
    expect(controle.zustand).toBe(ZUSTAND.GEPRUEFT);
    const rouvert = mit(controle, "systemProfil", "zoellner_mfw");
    expect(rouvert).toMatchObject({ zustand: ZUSTAND.ENTWURF, version: controle.version + 1, pruefer: null, gepruefterPlan: null });
  });
});
