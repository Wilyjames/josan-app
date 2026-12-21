// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA SAISIE À LA MAIN
//
//  ① aller-retour : pour chaque plan de siplaFixture.js (et ses variantes),
//     modèle lu → formulaire → modèle rend STRICTEMENT le même modèle (plus
//     la marque `herkunft`), et le même plan calculé par `planVon` ;
//  ② un plan saisi de zéro donne un dossier et un plan ;
//  ③ refus champ par champ, chaque code avec sa phrase allemande ;
//  ④ les gestes du tableau des voies ;
//  ⑤ rendu statique de l'écran (pas de navigateur dans les bancs).
//  Plans, lieux et numéros inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, planVon } from "../dossier.js";
import {
  HERKUNFT, V_GRENZE, feldSetzen, fertigstellen, formularAusModell, formularPruefen, gleisDazu, gleisDoppeln, gleisWeg, istVonHand,
  leeresFormular, leeresGleis, modellAusFormular, optionenAusFormular,
} from "../siplaManuell.js";
import { MANUELL_TEXT, manuellSatz } from "../hinweisTextManuell.js";
import { reihe, schulfall, seite, z } from "./siplaFixture.js";

const { default: ManuellErfassung, HerkunftMarke } = await import("../components/ManuellErfassung.jsx");

const PLANER = { id: "u-1", name: "Planer" };
const ZEIT = "2026-03-01T10:00:00.000Z";
const OHNE_LA = { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } };
const kopfzeile = (spalten) => { const teile = reihe("", spalten).teile.slice(1); return { y: 0, text: teile.map((t) => t.text).join("  |  "), teile }; };
const SPALTEN = [[250, "Arbeitsgleis 1"], [400, "Nachbargleis 1"], [550, "Nachbargleis 2"]];
/** Abschnitt 3 et tableau 3.1 remplis, que le cas d'école ne porte pas. */
const mitAbschnitt3 = () => {
  const seiten = schulfall({ tabellen: OHNE_LA });
  seiten.splice(4, 0, seite(5, [
    z("3. Sicherungsplanung gemäß DGUV Vorschrift 78"),
    z("[X] Arbeiten finden neben dem Gleis statt"),
    z("3.2 Folgende Fahrzeuge werden mit Warnsignalgeber ausgestattet: entfällt"),
    z("3.3 Sonstiges"),
    z("3.4 Festlegen des Sicherheitsraums (Austrittseite): Feldseite"),
    z("3.5 Lage"),
    z("Angaben des für die Sicherungsplanung Verantwortlichen zu Punkt 3.1"),
    kopfzeile(SPALTEN),
    reihe("Sperrung", [[250, "Ja"], [400, "Nein"], [550, "Ja"]]),
    reihe("Feste Absperrung", [[400, "Nein"]]),
    reihe("Sicherheitsfrist [s]", [[400, "25"]]),
    reihe("Ro 5", [[400, "Ja"]]),
    z("4. Durchführung der Sicherungsmaßnahmen"),
  ]));
  return seiten;
};
const ohneTexte = () => schulfall().filter((s) => s.nr !== 4);
const zweiAbschnitte1 = () => { const s = schulfall(); s[0].zeilen.push(...schulfall({ abschnitt1: { art: "fest", laengeM: "15,00", raeumzeit: "5 s", bahnhof: true } })[0].zeilen.slice(6)); return s; };

const FAELLE = {
  schulfall: () => schulfall(),
  ohne_la: () => schulfall({ tabellen: OHNE_LA }),
  ausgabe_2023_betra: () => schulfall({ kopf: { ausgabe: "2023", betra: "B-123456" } }),
  fest_bahnhof: () => schulfall({ abschnitt1: { art: "fest", laengeM: "15,00", raeumzeit: "5 s", bahnhof: true } }),
  punktuell_weg: () => schulfall({ abschnitt1: { art: "punktuell", punkte: [["12,450", "10", "30", "über Bahnsteig 1"], ["12,700", "10", "45"]] } }),
  punktuell_zwei_laengen: () => schulfall({ abschnitt1: { art: "punktuell", punkte: [["12,450", "10", "30"], ["12,700", "25", "45"]] } }),
  agl_2_hoechstens20: () => schulfall({ agl: { massnahme: 2, hoechstens20: true } }),
  agl_2_warnung: () => schulfall({ agl: { massnahme: 2, warnung: true } }),
  agl_7_raeumzeit: () => schulfall({ agl: { massnahme: 7 }, ngl1: { massnahme: 4 }, abschnitt1: { raeumzeit: "15 s" }, tabellen: OHNE_LA }),
  ngl_1: () => schulfall({ ngl1: { massnahme: 1 } }),
  ngl_2: () => schulfall({ ngl1: { massnahme: 2 } }),
  ngl_4: () => schulfall({ ngl1: { massnahme: 4 } }),
  ngl_7: () => schulfall({ ngl1: { massnahme: 7 } }),
  ngl_8_absperrposten: () => schulfall({ ngl1: { massnahme: 8 } }),
  ngl_8_sicherungsposten: () => schulfall({ ngl1: { massnahme: 0, sicherungsposten: true } }),
  ngl_zwei_kreuze: () => schulfall({ ngl1: { massnahme: [2, 5] } }),
  ngl_kein_kreuz: () => schulfall({ ngl1: { massnahme: 0 } }),
  ngl_asa: () => schulfall({ ngl1: { massnahme: 0, asa: true } }),
  ngl_besondere_erhoehung: () => schulfall({ ngl1: { besondere: true, erhoehung: true } }),
  km_fallend: () => schulfall({ ngl1: { km: "von km 13,000 bis km 12,400" } }),
  km_mehrere_abschnitte: () => schulfall({ ngl1: { km: "Bf Musterstadt Km 12,400 - Km 12,650 und Strecke 9999 von km 12,650 km 13,000" } }),
  km_fehlt: () => schulfall({ ngl1: { km: "gesamter Bahnhof" } }),
  v_2_9_fehlt: () => schulfall({ tabellen: { v: { agl1: 0, ngl2: 0 } } }),
  texte: () => schulfall({ texte: { t212: "gemäß Bauablaufplan bei den ATWS-Ketten in deren Bereich nicht gearbeitet wird", t214: "Standort der Posten in der Planung kennzeichnen.", t216: "- Die aktuelle Betra ist zu beachten." } }),
  laenge_400: () => schulfall({ abschnitt1: { laengeM: "400,00" } }),
  ohne_texte: ohneTexte,
  zwei_abschnitte_1: zweiAbschnitte1,
  abschnitt_3_und_tabelle_3_1: mitAbschnitt3,
  kein_sicherungsplan: () => [seite(1, [z("Irgendein anderes Dokument")])],
};

const dossierVon = (modell) => dossierAnlegen({ id: "d-1", modell, datei: null, akteur: PLANER, zeit: ZEIT });
const html = (props) => renderToStaticMarkup(createElement(ManuellErfassung, props));
const codes = (f) => formularPruefen(f).fehler.map((h) => `${h.code}@${h.feld}`);
/** Un plan saisi de zéro : pleine voie, une voie voisine en mesure 5. */
function vonNull() {
  let f = leeresFormular();
  f = feldSetzen(f, "kopf.nummer", "XX9-26-00077");
  f = feldSetzen(f, "abschnitte1.0", { ...f.abschnitte1[0], art: "fest", laengeM: "60", kmVon: "12,400", kmBis: "13,000", ort: "freie_strecke", raeumzeit: "gesperrt" });
  f = feldSetzen(f, "gleise.0", { ...f.gleise[0], name: "9999-1", kmVon: "12,400", kmBis: "13,000", angekreuzt: [1], vZulKmh: "120", vArbeitKmh: "0", fahrten: "nein" });
  f = gleisDazu(f, "ngl");
  return feldSetzen(f, "gleise.1", { ...f.gleise[1], name: "9999-2", kmVon: "12,400", kmBis: "13,000", angekreuzt: [5], vZulKmh: "110", vArbeitKmh: "110", fahrten: "ja", lage: "im_gesperrten_agl" });
}

describe("① aller-retour modèle → formulaire → modèle", () => {
  for (const [name, seiten] of Object.entries(FAELLE)) {
    it(`${name} : même modèle, même plan`, () => {
      const gelesen = siplaModell(seiten());
      const vorher = JSON.stringify(gelesen);
      const { herkunft, ...zurueck } = modellAusFormular(formularAusModell(gelesen));
      expect(JSON.stringify(gelesen), "le modèle lu n'est pas modifié").toBe(vorher);
      expect(herkunft).toBe(HERKUNFT.ERGAENZT);
      expect(zurueck).toStrictEqual(gelesen);
      expect(Object.keys(zurueck)).toEqual(Object.keys(gelesen));
      zurueck.gleise.forEach((g, i) => expect(Object.keys(g)).toEqual(Object.keys(gelesen.gleise[i])));
      zurueck.abschnitte1.forEach((a, i) => expect(Object.keys(a)).toEqual(Object.keys(gelesen.abschnitte1[i])));
      // Le même dossier, le même plan : avec la marque de provenance aussi.
      const a = dossierVon(gelesen);
      const b = dossierVon({ ...zurueck, herkunft });
      expect(b.fehler).toBe(a.fehler);
      if (!a.fehler) expect(planVon(b.dossier, { haus: {} })).toStrictEqual(planVon(a.dossier, { haus: {} }));
    });
  }
  it("les cas couvrent Abschnitt 3, le tableau 3.1, deux Abschnitt 1 et un plan sans textes", () => {
    const m = siplaModell(mitAbschnitt3());
    expect(m.abschnitt3).toMatchObject({ nebenDemGleis: true, "3.4": "Feldseite" });
    expect(m.tabelle31.ngl1).toMatchObject({ sperrung: "Nein", frist: "25", signal: "Ja" });
    expect(siplaModell(zweiAbschnitte1()).abschnitte1).toHaveLength(2);
    expect(siplaModell(ohneTexte()).texte).toEqual({});
  });
  it("une lecture partielle se complète : la valeur saisie lève l'alerte de lecture", () => {
    const gelesen = siplaModell(FAELLE.v_2_9_fehlt());
    expect(gelesen.hinweise).toContainEqual({ code: "geschwindigkeit_2_9_fehlt", gleis: "ngl1" });
    const m = modellAusFormular(feldSetzen(formularAusModell(gelesen), "gleise.1.vArbeitKmh", "110"));
    expect(m.gleise[1].vArbeitKmh).toBe(110);
    expect(m.hinweise).not.toContainEqual({ code: "geschwindigkeit_2_9_fehlt", gleis: "ngl1" });
    expect(m.herkunft).toBe(HERKUNFT.ERGAENZT);
    expect(istVonHand(m)).toBe(true);
    expect(istVonHand(gelesen)).toBe(false);
  });
});

describe("② un plan saisi de zéro", () => {
  it("le formulaire vide porte toutes les rubriques et ne passe pas", () => {
    const f = leeresFormular();
    expect(Object.keys(f)).toEqual(["herkunft", "kopf", "abschnitte1", "gleise", "keinArbeitsgleis", "keinNachbargleis", "sicherungsunternehmen", "texte", "tabelle31", "abschnitt3", "anlagen", "einschaltungWahl"]);
    expect(Object.keys(f.texte)).toEqual(["2.10", "2.11", "2.12", "2.13", "2.14", "2.15", "2.16"]);
    expect(codes(f)).toEqual(["nummer_fehlt@kopf.nummer", "gleis_name_fehlt@gleise.0.name"]);
    expect(fertigstellen(f).modell).toBeUndefined();
    expect(modellAusFormular(f).hinweise).toContainEqual({ code: "kein_sicherungsplan" });
  });
  it("donne un modèle de la forme du lecteur, un dossier et un plan", () => {
    const r = fertigstellen(vonNull());
    expect(r.fehler).toBeUndefined();
    expect(Object.keys(r.modell)).toEqual([...Object.keys(siplaModell(schulfall())), "herkunft"]);
    expect(r.modell.herkunft).toBe(HERKUNFT.MANUELL);
    expect(r.modell.gleise.map((g) => `${g.art}${g.nr}:${g.massnahme}`)).toEqual(["agl1:1", "ngl1:5"]);
    expect(r.modell.gleise[1]).toMatchObject({ kmVon: 12.4, kmBis: 13, kmText: "von km 12,400 bis km 13,000", vArbeitKmh: 110, fahrten: true, lage: "im_gesperrten_agl" });
    expect(r.modell.hinweise).toEqual([]);
    const { dossier, fehler } = dossierVon(r.modell);
    expect(fehler).toBeUndefined();
    const plan = planVon(dossier, { haus: {} });
    expect(plan.tabelle31.map((s) => s.gleis)).toEqual(["agl1", "ngl1"]);
    expect(plan.blaetter.length).toBeGreaterThan(0);
  });
  it("l'Einschaltung n'est pas dans le modèle : elle sort comme réglage du dossier", () => {
    expect(optionenAusFormular(leeresFormular())).toEqual({});
    const r = fertigstellen(feldSetzen(vonNull(), "einschaltungWahl", "technisch"));
    expect(r.optionen).toEqual({ einschaltungWahl: "technisch" });
    expect(r.modell.einschaltungWahl).toBeUndefined();
  });
});

describe("③ refus champ par champ", () => {
  const mit = (pfad, wert) => codes(feldSetzen(vonNull(), pfad, wert));
  it("le plan saisi de zéro passe", () => expect(codes(vonNull())).toEqual([]));
  it("km mal formé (point, lettres, « + »)", () => {
    expect(mit("gleise.1.kmVon", "12.400")).toEqual(["km_format@gleise.1.kmVon"]);
    expect(mit("gleise.1.kmBis", "km 13")).toEqual(["km_format@gleise.1.kmBis"]);
    expect(mit("abschnitte1.0.kmVon", "12,4+50")).toEqual(["km_format@abschnitte1.0.kmVon"]);
    expect(modellAusFormular(feldSetzen(vonNull(), "gleise.1.kmVon", "12.400")).gleise[1].kmVon, "rien n'est deviné").toBeNull();
  });
  it("une seule borne de km", () => expect(mit("gleise.1.kmBis", "")).toEqual(["km_nur_eine_seite@gleise.1.kmBis"]));
  it("vitesse hors bornes, avec la source de la borne", () => {
    expect(V_GRENZE.maxKmh).toBe(280);
    expect(mit("gleise.1.vZulKmh", "300")).toEqual(["geschwindigkeit_ausserhalb@gleise.1.vZulKmh"]);
    expect(mit("gleise.1.vArbeitKmh", "-5")).toEqual(["geschwindigkeit_ausserhalb@gleise.1.vArbeitKmh"]);
    expect(mit("gleise.1.vArbeitKmh", "schnell")).toEqual(["geschwindigkeit_format@gleise.1.vArbeitKmh"]);
    expect(mit("gleise.1.vArbeitKmh", "120")).toEqual(["geschwindigkeit_ueber_vzul@gleise.1.vArbeitKmh"]);
    const [h] = formularPruefen(feldSetzen(vonNull(), "gleise.1.vZulKmh", "300")).fehler;
    expect(manuellSatz(h)).toBe("Die Geschwindigkeit liegt außerhalb von 0 bis 280 km/h (DGUV Regel 101-024, Anhang 4.3).");
  });
  it("von > bis : la validité est refusée, les km sont signalés (le lecteur les accepte aussi)", () => {
    let f = feldSetzen(vonNull(), "kopf", { ...vonNull().kopf, inKraftDatum: "20.03.2026", inKraftUhrzeit: "08:00", ausserKraftDatum: "09.03.2026", ausserKraftUhrzeit: "17:00" });
    expect(codes(f)).toEqual(["gueltigkeit_von_nach_bis@kopf.ausserKraftDatum"]);
    f = feldSetzen(feldSetzen(vonNull(), "gleise.1.kmVon", "13,000"), "gleise.1.kmBis", "12,400");
    const r = formularPruefen(f);
    expect(r.ok).toBe(true);
    expect(r.hinweise).toEqual([{ code: "km_von_groesser_bis", feld: "gleise.1.kmVon" }]);
  });
  it("voie en double (même espèce, même nom, casse et espaces indifférents)", () => {
    const f = feldSetzen(gleisDazu(vonNull(), "ngl"), "gleise.2.name", " 9999-2 ");
    expect(formularPruefen(f).fehler).toEqual([{ code: "gleis_doppelt", feld: "gleise.2.name", erstes: "gleise.1" }]);
    expect(codes(feldSetzen(vonNull(), "gleise.1.name", "9999-1")), "un Arbeitsgleis et un Nachbargleis peuvent porter le même nom").toEqual([]);
  });
  it("dates, heures, numéro, Räumzeit sans unité, cases contradictoires", () => {
    expect(mit("kopf.inKraftDatum", "31.02.2026")).toEqual(["datum_format@kopf.inKraftDatum", "uhrzeit_fehlt@kopf.inKraftUhrzeit"]);
    expect(mit("kopf.inKraftUhrzeit", "25:00")).toEqual(["uhrzeit_format@kopf.inKraftUhrzeit", "datum_fehlt@kopf.inKraftDatum"]);
    expect(mit("kopf.nummer", "XX9 26")).toEqual(["nummer_format@kopf.nummer"]);
    expect(mit("abschnitte1.0.raeumzeit", "15")).toEqual(["raeumzeit_einheit@abschnitte1.0.raeumzeit"]);
    expect(mit("keinNachbargleis", true)).toEqual(["kein_ngl_aber_zeile@keinNachbargleis"]);
    expect(mit("gleise.0.angekreuzt", [8])).toEqual(["massnahme_unbekannt@gleise.0.angekreuzt"]);
    expect(codes({ ...vonNull(), gleise: [] })).toEqual(["gleise_fehlen@gleise"]);
  });
  it("chaque code de refus a sa phrase allemande", () => {
    const quelle = fertigstellen.toString() + formularPruefen.toString();
    const benutzt = [...new Set([...quelle.matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]))].filter((c) => /_/.test(c));
    for (const code of Object.keys(MANUELL_TEXT)) expect(benutzt, code).toContain(code);
    for (const code of benutzt) expect(MANUELL_TEXT[code], code).toBeDefined();
    expect(manuellSatz({ code: "gibt_es_nicht" })).toBe("gibt_es_nicht");
  });
});

describe("④ les gestes du tableau des voies", () => {
  it("ajouter, dupliquer (sans le nom), retirer : sans toucher l'original", () => {
    const f = vonNull();
    const vorher = JSON.stringify(f);
    const doppelt = gleisDoppeln(f, 1);
    expect(doppelt.gleise.map((g) => `${g.art}:${g.name}`)).toEqual(["agl:9999-1", "ngl:9999-2", "ngl:"]);
    expect(doppelt.gleise[2]).toMatchObject({ kmVon: "12,400", vZulKmh: "110", angekreuzt: [5] });
    expect(doppelt.gleise[2].unter).not.toBe(f.gleise[1].unter);
    expect(gleisWeg(doppelt, 0).gleise.map((g) => g.name)).toEqual(["9999-2", ""]);
    expect(gleisDazu(f, "agl").gleise[2]).toEqual(leeresGleis("agl"));
    expect(JSON.stringify(f)).toBe(vorher);
    // Les numéros suivent l'ordre des lignes, comme chez le lecteur.
    expect(modellAusFormular(feldSetzen(doppelt, "gleise.2.name", "9998-1")).gleise.map((g) => `${g.art}${g.nr}`)).toEqual(["agl1", "ngl1", "ngl2"]);
  });
});

describe("⑤ rendu statique", () => {
  it("formulaire vide : la marque, les rubriques, le tableau et ses gestes", () => {
    const t = html({ onFertig() {}, onAbbruch() {} });
    expect(t).toContain("von Hand erfasst");
    for (const anker of ["projektierung-manuell-marke", "projektierung-manuell-kopf-nummer", "projektierung-manuell-gleise", "projektierung-manuell-gleise-0-kmVon",
      "projektierung-manuell-gleise-0-doppeln", "projektierung-manuell-gleise-0-weg", "projektierung-manuell-ngl-dazu", "projektierung-manuell-texte-2-10",
      "projektierung-manuell-einschaltungWahl", "projektierung-manuell-tabelle31-vorhanden", "projektierung-manuell-fertig", "projektierung-manuell-abbruch"]) expect(t, anker).toContain(`data-anker="${anker}"`);
    expect(t, "ce qui manque ne se reproche pas avant le premier essai").not.toContain("data-fehler");
  });
  it("pré-rempli d'une lecture : les valeurs lues, la marque « ergänzt », le tableau 3.1", () => {
    const t = html({ start: siplaModell(mitAbschnitt3()) });
    expect(t).toContain("gelesen, von Hand ergänzt");
    expect(t).toContain('value="XX9-26-00001"');
    expect(t).toContain('value="12,400"');
    expect(t).toContain('data-anker="projektierung-manuell-gleise-2-t31-sperrung"');
    expect(t).toContain('data-anker="projektierung-manuell-abschnitt3-3-4"');
  });
  it("un champ mal écrit montre sa phrase sous le champ ; verrouillé, rien ne s'édite", () => {
    const t = html({ start: feldSetzen(vonNull(), "gleise.1.kmVon", "12.400") });
    expect(t).toContain('data-fehler="km_format"');
    expect(t).toContain("Den Kilometer bitte mit Komma schreiben");
    const zu = html({ start: vonNull(), nurLesen: true, onAbbruch() {} });
    expect(zu).not.toContain("projektierung-manuell-fertig");
    expect(zu).not.toContain("projektierung-manuell-gleise-0-weg");
    expect(zu).not.toMatch(/<input(?![^>]*disabled)[^>]*>/);
  });
  it("la marque de provenance : seulement sur un modèle saisi ou complété", () => {
    const marke = (modell) => renderToStaticMarkup(createElement(HerkunftMarke, { modell }));
    expect(marke(siplaModell(schulfall()))).toBe("");
    expect(marke(fertigstellen(vonNull()).modell)).toContain("von Hand erfasst");
  });
});
