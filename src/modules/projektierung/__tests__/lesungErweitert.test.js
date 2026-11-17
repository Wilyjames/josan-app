// ============================================================
//  17.11.2026 · PROJEKTIERUNG · BANC DE LA LECTURE ÉLARGIE DU SICHERUNGSPLAN
//
//  Clé `projektierung:lesung_erweitert` (siplaModell.js, `wahl.erweitert`).
//  Tout est inventé : la firme, les lieux, les numéros, les km. Seuls les
//  libellés du formulaire 132.0118V10 sont ceux du vrai formulaire, et les
//  abscisses sont celles où le lecteur rend ses colonnes.
//
//  Ce que le banc tient :
//    ① sans `erweitert`, le modèle ne gagne aucun champ ;
//    ② le tableau 2.9 en entier, et la suite d'une cellule « Arbeitsbreite »
//       qui n'est plus prise pour un en-tête ;
//    ③ « mit / ohne Reduzierung » de la Feste Absperrung, jusqu'aux calculs ;
//    ④ le numéro de chaque Abschnitt 1, le Betra-Antrag ;
//    ⑤ un km vide manque, un km en texte est douteux ;
//    ⑥ la durée de 1.4 au-delà de « Außer Kraft ab » ;
//    ⑦ le critère d'exclusion en entier ; « Anlagen » avant la signature ;
//    ⑧ la clé, le montage, les écrans et le rapport de lecture.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell, abschnitt1Nummern, faReduzierungLesen } from "../siplaModell.js";
import { faPlanung } from "../faPlanung.js";
import { festeAbsperrung } from "../festeAbsperrung.js";
import { festeAbsperrungPlanung, raumPruefung } from "../weitereProjektierungen.js";
import { regelwerk } from "../regelwerk.js";
import { lesebericht } from "../lesebericht.js";
import { modellVergleich } from "../dossierVergleich.js";
import { LESUNG_TEXT } from "../hinweisTextLesung.js";
import { SCHALTER_LESUNG_ERWEITERT, lesungErweitertAn } from "../schalter.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FaAbschnitt } from "../components/FaAbschnitt.jsx";
import { z, seite, kopf, abschnitt1, arbeitsgleis, nachbargleis, tabellen28und29, texte } from "./siplaFixture.js";

afterEach(() => { _readFromFuerBank(null); });

/** Une ligne dont chaque morceau a son abscisse : ["texte", x0]. */
function zx(...stuecke) {
  const teile = stuecke.map(([text, x0]) => ({ x0, x1: x0 + text.length * 5, text }));
  return { y: 0, text: teile.map((t) => t.text).join("  |  "), teile };
}

/** Le tableau 2.9 comme le formulaire l'imprime : trois colonnes, la cellule « Arbeitsbreite » sur plusieurs lignes. */
const TABELLE_29 = [
  z("2.9 Für die Dauer der Arbeiten gilt"),
  zx(["Arbeitsgleis 1", 223], ["Nachbargleis 1", 342], ["Nachbargleis 2", 465]),
  zx(["9999-1, von Musterstadt", 197], ["9999-2, von Beispielheim", 319], ["9998-1, von Musterstadt", 442]),
  zx(["Fahrten", 94], ["Nein", 243], ["Ja, aus beiden", 343], ["Nein", 488]),
  zx(["Geschwindigkeit [km/h]", 59], ["0", 251], ["110", 371], ["0", 496]),
  zx(["Ausschluss von Lü-Sendungen", 40], ["Nein", 243], ["Ja", 371], ["Nein", 488]),
  zx(["(Berta, Cäsar, Dora)", 65]),
  zx(["Arbeitsbreite (Agl) [m]", 61], ["1,50 m in Richtung", 211]),
  zx(["Nachbargleis 1", 244]),
  zx(["9999-2, von Beispielheim", 197]),
  zx(["1,25 m in Richtung", 211]),
  zx(["Nachbargleis 2", 220]),
  zx(["9998-1, von Musterstadt", 197]),
  zx(["Bei Arbeiten neben dem Gleis:", 41]),
  zx(["geringster Abstand zwischen", 46]),
  zx(["Seitlicher Gleisbereich (Ngl) [m]", 39], ["2,50", 366], ["2,30", 489]),
  zx(["minimaler Gleisabstand [m]", 49], ["4,50", 366], ["4,00", 489]),
  zx(["Mindestabstand des", 65], ["entfällt", 239]),
  zx(["Sicherheitsraumes zur Gleismitte", 36]),
  zx(["Mindestabstand für das Ablegen", 37], ["3,00", 244], ["3,00", 366], ["3,20", 489]),
  zx(["von Geräten, Baustoffen und", 46]),
];

const tabelle28 = () => tabellen28und29({
  spalten28: [["agl1", 258], ["ngl1", 377], ["ngl2", 500]], spalten29: [["agl1", 258]],
  vzul: { agl1: 120, ngl1: 120, ngl2: 80 }, v: {}, fahrten: { agl1: "Nein" },
}).slice(0, 3);

/** Le bloc 2.2 d'une voie en Feste Absperrung, avec la ligne « mit / ohne Reduzierung » et un critère sur trois lignes. */
function nglFa({ mit = " ", ohne = "X", kriterium = true } = {}) {
  const aus = [];
  for (const zeile of nachbargleis({ massnahme: 2 })) {
    if (kriterium && /^1 \[/.test(zeile.text)) {
      aus.push(
        z("Sicherungsmaßnahme  |  Ausschlusskriterium"),
        z("1 [ ] UV - Sperrung  |  [X] Belastung des Fahrdienstleiters in Verbindung mit der hohen"),
        zx(["aus Gründen der Unfallverhütung", 45], ["Anzahl der erforderlichen Sperrungen ist zu hoch,", 329]),
        zx(["zusätzliches Personal ist nicht verfügbar", 329]),
      );
      continue;
    }
    aus.push(zeile);
    if (/^2 \[/.test(zeile.text)) {
      aus.push(
        z(`[${mit}] mit / [${ohne}] ohne Reduzierung des  |  [ ] Aufenthalt im Gleisbereich des Nachbargleises erforderlich`),
        zx(["seitlichen Gleisbereichs um bis zu 0,2 m", 73]),
      );
    }
  }
  return aus;
}

const ABSCHNITT_3 = [
  z("3. Sicherungsplanung gemäß Abschnitt 2"),
  z("3.2 Folgende Fahrzeuge werden mit Warnsignalgeber ausgestattet:"), z("entfällt"),
  z("3.3 Standorte der Sicherungsposten"),
  z("Anlagen: ATWS-Planung,"),
  z("Postenplan"),
  z("Für die Angaben im Abschnitt 3 verantwortlich:"),
  z("Banc GmbH,"),
  z("Emil Probe (0000 000000)  |  02.03.2026 10:00:00  |  U-ID: TESTUID (**)"),
  z("(OE/Sicherungsunternehmen, Name in Druckbuchstaben, Tel.Nr.)  |  (Datum)  |  (Unterschrift)"),
  z("4. Durchführung der Sicherungsmaßnahmen"),
];

/** Le plan inventé du banc. `dauer14` remplace la ligne de durée de 1.4 ; `a1` les options de l'Abschnitt 1. */
function plan({ ngl = {}, dauer14 = null, a1 = {}, zweiA1 = false, tabelle = TABELLE_29 } = {}) {
  const mitDauer = (zeilen) => zeilen.map((x) => (dauer14 && /^09\.03\.2026 \/ 08:00 Uhr/.test(x.text) ? z(dauer14) : x));
  const seiten = [seite(1, [...kopf(), ...mitDauer(abschnitt1(a1))])];
  if (zweiA1) seiten.push(seite(2, [z("Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTTEST002"), ...abschnitt1({ art: "fest", laengeM: "20,00" })]));
  const kopfAlle = z(`Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTTEST001${zweiA1 ? "; TESTTEST002" : ""}`);
  const kopfGekuerzt = z("Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTTEST001; TESTTE");
  seiten.push(
    seite(seiten.length + 1, [
      kopfAlle,
      z("2.1 Sicherungsmaßnahmen vor Fahrten im Arbeitsgleis:"),
      ...arbeitsgleis(),
      z("2.2 Sicherungsmaßnahmen vor Fahrten im Nachbargleis:"),
      ...nglFa(ngl),
      ...nachbargleis({ name: "9998-1, von Musterstadt nach Dorfhausen", massnahme: 1 }),
      z("2.3 Durchführung der Sicherungsmaßnahme"),
      z("Banc Sicherung GmbH, Teststraße 1, 00000 Musterstadt"),
    ]),
    seite(seiten.length + 2, [zweiA1 ? kopfGekuerzt : kopfAlle, ...tabelle28(), ...tabelle], { breite: 842, hoehe: 595, drehung: 270 }),
    seite(seiten.length + 3, [kopfAlle, ...texte(), ...ABSCHNITT_3]),
  );
  return seiten;
}

const lies = (seiten, erweitert = true) => siplaModell(seiten, { mitLesung: true, ...(erweitert ? { erweitert: true } : {}) });
const gleis = (m, k) => m.gleise.find((g) => `${g.art}${g.nr}` === k);
const NEUE_GLEIS_FELDER = ["gleisabstandM", "seitlicherGleisbereichM", "sicherheitsraumAbstandM", "ablegenAbstandM", "abstandNebenGleisM", "lueAusgeschlossen", "arbeitsbreiten", "arbeitsbreiteText", "arbeitsbreiteM", "faMitReduzierung"];

describe("① sans `erweitert`, le plan se lit comme avant", () => {
  const alt = lies(plan({ zweiA1: true }), false);

  it("aucun champ neuf sur les voies, l'en-tête, les Abschnitte 1", () => {
    for (const g of alt.gleise) for (const f of NEUE_GLEIS_FELDER) expect(f in g, `${g.art}${g.nr}.${f}`).toBe(false);
    expect("abschnitt1Nummern" in alt.kopf).toBe(false);
    expect("betraAntrag" in alt.kopf).toBe(false);
    for (const a of alt.abschnitte1) expect("nr" in a).toBe(false);
    expect(Object.keys(alt.lesung.felder).some((k) => /gleisabstandM|faMitReduzierung|betraAntrag|\.nr$/.test(k))).toBe(false);
  });

  it("ce que la lecture d'avant savait reste identique dans la lecture élargie", () => {
    const neu = lies(plan({ zweiA1: true }));
    for (const g of alt.gleise) {
      const n = gleis(neu, `${g.art}${g.nr}`);
      for (const f of ["name", "kmVon", "kmBis", "massnahme", "angekreuzt", "unter", "vZulKmh", "vArbeitKmh", "fahrten", "lage", "gelegentlich"]) expect(n[f], `${g.art}${g.nr}.${f}`).toEqual(g[f]);
    }
    expect(neu.texte).toEqual(alt.texte);
    expect(neu.hinweise).toEqual(alt.hinweise);
    expect(neu.sicherungsunternehmen).toBe(alt.sicherungsunternehmen);
  });

  it("le défaut d'avant est bien là : sans la clé, ni Gleisabstand ni Reduzierung ne sont lus", () => {
    expect(gleis(alt, "ngl1").gleisabstandM).toBeUndefined();
    expect(gleis(alt, "ngl1").faMitReduzierung).toBeUndefined();
    // … et « Anlagen » court jusque dans le bloc de signature.
    expect(alt.abschnitt3.anlagen).toContain("Emil Probe");
  });
});

describe("② le tableau 2.9 en entier", () => {
  const m = lies(plan());

  it("minimaler Gleisabstand : 4,50 pour le Nachbargleis 1, 4,00 pour le Nachbargleis 2 (la ligne « Nachbargleis 1 » seule n'est pas un en-tête)", () => {
    expect(gleis(m, "ngl1").gleisabstandM).toBe(4.5);
    expect(gleis(m, "ngl2").gleisabstandM).toBe(4);
    expect(gleis(m, "agl1").gleisabstandM).toBeUndefined();
  });

  it("seitlicher Gleisbereich, Ablegen, Lü : chaque valeur sous sa voie", () => {
    expect(gleis(m, "ngl1").seitlicherGleisbereichM).toBe(2.5);
    expect(gleis(m, "ngl2").seitlicherGleisbereichM).toBe(2.3);
    expect([gleis(m, "agl1").ablegenAbstandM, gleis(m, "ngl1").ablegenAbstandM, gleis(m, "ngl2").ablegenAbstandM]).toEqual([3, 3, 3.2]);
    expect([gleis(m, "agl1").lueAusgeschlossen, gleis(m, "ngl1").lueAusgeschlossen, gleis(m, "ngl2").lueAusgeschlossen]).toEqual([false, true, false]);
  });

  it("« entfällt » n'est pas un nombre : pas de champ, pas de doute", () => {
    expect(gleis(m, "agl1").sicherheitsraumAbstandM).toBeUndefined();
    expect(m.lesung.felder["gleise.agl1.sicherheitsraumAbstandM"]).toBeUndefined();
  });

  it("l'Arbeitsbreite : dite dans la colonne de l'Arbeitsgleis, en direction de chaque voie", () => {
    expect(gleis(m, "agl1").arbeitsbreiten).toEqual([{ m: 1.5, richtung: "ngl1" }, { m: 1.25, richtung: "ngl2" }]);
    expect(gleis(m, "ngl1").arbeitsbreiteM).toBe(1.5);
    expect(gleis(m, "ngl2").arbeitsbreiteM).toBe(1.25);
  });

  it("Fahrten et Geschwindigkeit restent ceux d'avant", () => {
    expect(m.gleise.map((g) => [g.fahrten, g.vArbeitKmh])).toEqual([[false, 0], [true, 110], [false, 0]]);
  });

  it("deux Arbeitsgleise : « Arbeitsgleis 2 | Arbeitsgleis 1 » sous l'Arbeitsbreite ne retourne pas les colonnes", () => {
    const zwei = [
      z("2.9 Für die Dauer der Arbeiten gilt"),
      zx(["Arbeitsgleis 1", 223], ["Arbeitsgleis 2", 345]),
      zx(["Fahrten", 94], ["Nein", 243], ["Nein", 366]),
      zx(["Geschwindigkeit [km/h]", 59], ["0", 251], ["0", 373]),
      zx(["Arbeitsbreite (Agl) [m]", 61], ["2,50 m in Richtung", 211], ["1,75 m in Richtung", 345]),
      zx(["Arbeitsgleis 2", 223], ["Arbeitsgleis 1", 355]),
      zx(["Mindestabstand für das Ablegen", 37], ["3,00", 244], ["3,40", 366]),
    ];
    const seiten = [
      seite(1, [...kopf(), ...abschnitt1()]),
      seite(2, [z("2.1 Sicherungsmaßnahmen vor Fahrten im Arbeitsgleis:"), ...arbeitsgleis(), ...arbeitsgleis({ name: "9999-2, von Beispielheim nach Musterstadt" }), z("Es ist kein Nachbargleis vorhanden"), z("2.3 Durchführung der Sicherungsmaßnahme"), z("Banc Sicherung GmbH")]),
      seite(3, zwei),
    ];
    const e = lies(seiten);
    expect([gleis(e, "agl1").ablegenAbstandM, gleis(e, "agl2").ablegenAbstandM]).toEqual([3, 3.4]);
    expect(gleis(e, "agl1").arbeitsbreiten).toEqual([{ m: 2.5, richtung: "agl2" }]);
    expect(gleis(e, "agl2").arbeitsbreiten).toEqual([{ m: 1.75, richtung: "agl1" }]);
    expect([gleis(e, "agl1").arbeitsbreiteM, gleis(e, "agl2").arbeitsbreiteM]).toEqual([1.75, 2.5]);
  });

  it("un vrai second en-tête (suite du tableau avec d'autres voies) fait toujours foi", () => {
    const zweiBloecke = [
      z("2.9 Für die Dauer der Arbeiten gilt"),
      zx(["Arbeitsgleis 1", 223], ["Nachbargleis 1", 342]),
      zx(["minimaler Gleisabstand [m]", 49], ["4,80", 366]),
      zx(["Nachbargleis 2", 223]),
      zx(["minimaler Gleisabstand [m]", 49], ["4,20", 244]),
    ];
    const e = lies(plan({ tabelle: zweiBloecke }));
    expect([gleis(e, "ngl1").gleisabstandM, gleis(e, "ngl2").gleisabstandM]).toEqual([4.8, 4.2]);
  });

  it("le rapport de lecture : la page de la rangée ; une case vide d'un Nachbargleis manque", () => {
    expect(m.lesung.felder["gleise.ngl1.gleisabstandM"]).toEqual({ seite: 3, sicherheit: "sicher" });
    expect(m.lesung.felder["gleise.ngl2.arbeitsbreiteM"]).toEqual({ seite: 3, sicherheit: "sicher" });
    const ohne = lies(plan({ tabelle: TABELLE_29.map((x) => (/^minimaler Gleisabstand/.test(x.text) ? zx(["minimaler Gleisabstand [m]", 49], ["4,50", 366]) : x)) }));
    expect(ohne.lesung.felder["gleise.ngl2.gleisabstandM"]).toEqual({ seite: 3, sicherheit: "fehlt" });
    const text = lies(plan({ tabelle: TABELLE_29.map((x) => (/^minimaler Gleisabstand/.test(x.text) ? zx(["minimaler Gleisabstand [m]", 49], ["ca. 4", 366], ["4,00", 489]) : x)) }));
    expect(text.lesung.felder["gleise.ngl1.gleisabstandM"]).toEqual({ seite: 3, sicherheit: "unsicher" });
    expect(gleis(text, "ngl1").gleisabstandM).toBeUndefined();
  });
});

describe("③ « mit / ohne Reduzierung » de la Feste Absperrung", () => {
  it("la case cochée fait la valeur ; rien de coché, les deux ou une case douteuse : pas de valeur", () => {
    expect(gleis(lies(plan({ ngl: { mit: " ", ohne: "X" } })), "ngl1").faMitReduzierung).toBe(false);
    expect(gleis(lies(plan({ ngl: { mit: "X", ohne: " " } })), "ngl1").faMitReduzierung).toBe(true);
    for (const [mit, ohne] of [[" ", " "], ["X", "X"], ["?", " "]]) expect(gleis(lies(plan({ ngl: { mit, ohne } })), "ngl1").faMitReduzierung, `${mit}/${ohne}`).toBeUndefined();
    expect(faReduzierungLesen([z("3 [ ] ATWS")])).toBeNull();
  });

  it("le rapport de lecture : sûr, manquant, douteux — seulement pour la voie en Feste Absperrung", () => {
    expect(lies(plan()).lesung.felder["gleise.ngl1.faMitReduzierung"]).toEqual({ seite: 2, sicherheit: "sicher" });
    expect(lies(plan({ ngl: { mit: " ", ohne: " " } })).lesung.felder["gleise.ngl1.faMitReduzierung"].sicherheit).toBe("fehlt");
    expect(lies(plan({ ngl: { mit: "?", ohne: " " } })).lesung.felder["gleise.ngl1.faMitReduzierung"].sicherheit).toBe("unsicher");
    expect(lies(plan()).lesung.felder["gleise.ngl2.faMitReduzierung"]).toBeUndefined();
  });

  /** Une voie voisine en Feste Absperrung, 600 m, 110 km/h. */
  const fall = (mehr = {}) => {
    const g = { art: "ngl", nr: 1, name: "9999-2, von Beispielheim nach Musterstadt", kmVon: 12.4, kmBis: 13, vArbeitKmh: 110, ...mehr };
    const werte = { ...regelwerk().werte, faUeberstandM: 0 };
    return { modell: { gleise: [g] }, plan: { festeAbsperrungen: [{ gleis: "ngl1", name: g.name, ...festeAbsperrung(g, { werte }) }], rechnungen: [{ gleis: "ngl1", verfahren: "feste_absperrung" }], regelwerk: { werte } } };
  };

  it("faPlanung : le Gleisabstand et la Reduzierung du plan servent, la saisie l'emporte", () => {
    const ohne = fall();
    const r0 = faPlanung(ohne.modell, ohne.plan, {});
    expect(r0.zeilen[0].hinweise).toContain("faplan_gleisabstand_fehlt");
    expect(r0.zeilen[0].reduzierungM).toBe(0);
    for (const f of ["mitReduzierung", "reduzierungLautPlan", "gleisabstandLautPlanM"]) expect(f in r0.zeilen[0], f).toBe(false);

    const mit = fall({ gleisabstandM: 4.5, faMitReduzierung: true });
    const r1 = faPlanung(mit.modell, mit.plan, {});
    expect(r1.zeilen[0].hinweise).not.toContain("faplan_gleisabstand_fehlt");
    expect(r1.zeilen[0].gleisabstandM).toBe(4.5);
    expect(r1.zeilen[0].reduzierungM).toBeGreaterThan(0);
    expect(r1.zeilen[0]).toMatchObject({ mitReduzierung: true, reduzierungLautPlan: true, gleisabstandLautPlanM: 4.5 });
    // La saisie du planificateur passe devant le plan.
    const r2 = faPlanung(mit.modell, mit.plan, { jeGleis: { ngl1: { mitReduzierung: false, gleisabstandM: 5.2 } } });
    expect(r2.zeilen[0].reduzierungM).toBe(0);
    expect(r2.zeilen[0]).toMatchObject({ mitReduzierung: false, reduzierungLautPlan: true, gleisabstandM: 5.2, gleisabstandLautPlanM: 4.5 });
    expect(r1.zeilen[0].abstandSollM).toBeLessThan(r2.zeilen[0].abstandSollM);
  });

  it("weitere Projektierungen : « fa_reduzierung_angabe_fehlt » tombe quand le plan le dit", () => {
    const g = { kmVon: 12.4, kmBis: 13, vArbeitKmh: 110 };
    expect(festeAbsperrungPlanung(g, {}).hinweise).toContain("fa_reduzierung_angabe_fehlt");
    const ohne = festeAbsperrungPlanung({ ...g, faMitReduzierung: false }, {});
    expect(ohne.hinweise).not.toContain("fa_reduzierung_angabe_fehlt");
    const mit = festeAbsperrungPlanung({ ...g, faMitReduzierung: true }, {});
    expect(mit.abstandRegelM).toBeLessThan(ohne.abstandRegelM);
    // L'option saisie passe devant.
    expect(festeAbsperrungPlanung({ ...g, faMitReduzierung: true }, { faMitReduzierung: false }).abstandRegelM).toBe(ohne.abstandRegelM);
    const raumMit = raumPruefung({ art: "ngl", vArbeitKmh: 110, fahrten: true, faMitReduzierung: true }, { verfahren: "feste_absperrung" });
    const raumOhne = raumPruefung({ art: "ngl", vArbeitKmh: 110, fahrten: true }, { verfahren: "feste_absperrung" });
    expect(raumMit.reduzierungM).toBeGreaterThan(0);
    expect(raumOhne.reduzierungM).toBe(0);
  });

  it("l'écran de la Feste Absperrung dit ce que le plan porte, et rien quand il ne porte rien", () => {
    const html = (f) => renderToStaticMarkup(createElement(FaAbschnitt, { modell: f.modell, plan: f.plan, optionen: { fa: {} }, setzen: () => true, haus: {}, nurLesen: false }));
    const mit = html(fall({ gleisabstandM: 4.5, faMitReduzierung: false }));
    expect(mit).toContain('data-anker="projektierung-fa-lautplan-ngl1"');
    expect(mit).toContain("Laut Sicherungsplan");
    expect(mit).toContain("ohne Reduzierung des seitlichen Gleisbereichs");
    expect(mit).toContain('placeholder="4,5');
    const ohne = html(fall());
    expect(ohne).not.toContain("projektierung-fa-lautplan-");
    expect(ohne).not.toContain("Laut Sicherungsplan");
  });
});

describe("④ le numéro de chaque Abschnitt 1, le Betra-Antrag", () => {
  it("un numéro par Abschnitt 1, lu sur la page où il commence ; un morceau coupé au bord est écarté", () => {
    const m = lies(plan({ zweiA1: true }));
    expect(m.kopf.abschnitt1Nummern).toEqual(["TESTTEST001", "TESTTEST002"]);
    expect(m.abschnitte1.map((a) => a.nr)).toEqual(["TESTTEST001", "TESTTEST002"]);
    expect(m.lesung.felder["abschnitte1.1.nr"]).toEqual({ seite: 2, sicherheit: "sicher" });
  });

  it("abschnitt1Nummern : « Anlage zu Abschnitt 1 Nr. X » n'est pas un en-tête, une page sans en-tête ne compte pas", () => {
    const r = abschnitt1Nummern([
      seite(1, [z("Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTAAA0001")]),
      seite(2, [z("Eingangsdatum: 02.03.2026  |  Abschnitt 1 Nr.: TESTAAA0001; TESTBBB0002; TESTBB")]),
      seite(3, [z("Eingangsdatum: 02.03.2026  |  Anlage zu Abschnitt 1 Nr. TESTZZZ0009")]),
      seite(4, [z("Lageplanskizze")]),
    ]);
    expect(r.alle).toEqual(["TESTAAA0001", "TESTBBB0002"]);
    expect(r.jeSeite).toEqual({ 1: ["TESTAAA0001"], 2: ["TESTAAA0001", "TESTBBB0002"] });
  });

  it("« Betra-Antrag 123456 » et « Betraantrag 123456 » : un champ à part, jamais la Betra", () => {
    for (const wort of ["Betra-Antrag 123456", "Betraantrag 123456", "Betra-Antrag Nr. 123456"]) {
      const m = lies(plan({ dauer14: `09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:00 Uhr, ${wort}, Arbeiten an einzelnen Tagen` }));
      expect(m.kopf.betraAntrag, wort).toBe("123456");
      expect(m.kopf.betra, wort).toBeNull();
      expect(m.lesung.felder["kopf.betraAntrag"]).toEqual({ seite: 1, sicherheit: "sicher" });
    }
    expect("betraAntrag" in lies(plan()).kopf).toBe(false);
  });
});

describe("⑤ les km de l'Abschnitt 1", () => {
  it("un km vide manque ; un km en texte est douteux ; un km lu est sûr", () => {
    const leer = lies(plan({ a1: { kmVon: "", kmBis: "" } })).lesung.felder;
    expect([leer["abschnitte1.0.kmVon"].sicherheit, leer["abschnitte1.0.kmBis"].sicherheit]).toEqual(["fehlt", "fehlt"]);
    const halb = lies(plan({ a1: { kmVon: "12,400", kmBis: "" } })).lesung.felder;
    expect([halb["abschnitte1.0.kmVon"].sicherheit, halb["abschnitte1.0.kmBis"].sicherheit]).toEqual(["sicher", "fehlt"]);
    // Un texte à la place du nombre : la ligne n'est pas lue, les deux km sont douteux, pas manquants.
    const text = lies(plan({ a1: { kmVon: "siehe Skizze", kmBis: "13,000" } })).lesung.felder;
    expect([text["abschnitte1.0.kmVon"].sicherheit, text["abschnitte1.0.kmBis"].sicherheit]).toEqual(["unsicher", "unsicher"]);
    // La lecture d'avant marquait le km vide « unsicher » : c'est le défaut corrigé.
    expect(lies(plan({ a1: { kmVon: "", kmBis: "" } }), false).lesung.felder["abschnitte1.0.kmVon"].sicherheit).toBe("unsicher");
  });
});

describe("⑥ la durée de 1.4 au-delà de « Außer Kraft ab »", () => {
  it("le Hinweis nomme la fin de la durée et la fin du plan ; dans la validité, rien", () => {
    const spaet = lies(plan({ dauer14: "09.03.2026 / 08:00 Uhr - 25.03.2026 / 17:00 Uhr" }));
    const h = spaet.lesung.hinweise.filter((x) => x.code === "lesung_dauer_nach_ausserkraft");
    expect(h).toEqual([{ code: "lesung_dauer_nach_ausserkraft", abschnitt: 1, bis: "25.03.2026 17:00 Uhr", ausserKraft: "20.03.2026 17:00 Uhr" }]);
    const satz = LESUNG_TEXT.lesung_dauer_nach_ausserkraft(h[0]);
    expect(satz).toContain("25.03.2026 17:00 Uhr");
    expect(satz).toContain("20.03.2026 17:00 Uhr");
    expect(LESUNG_TEXT.lesung_dauer_nach_ausserkraft()).not.toContain("undefined");
    expect(lies(plan()).lesung.hinweise.some((x) => x.code === "lesung_dauer_nach_ausserkraft")).toBe(false);
    // Le même jour, une minute plus tard : dépassé.
    expect(lies(plan({ dauer14: "09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:01 Uhr" })).lesung.hinweise.some((x) => x.code === "lesung_dauer_nach_ausserkraft")).toBe(true);
    expect(lies(plan({ dauer14: "09.03.2026 / 08:00 Uhr - 25.03.2026 / 17:00 Uhr" }), false).lesung.hinweise.some((x) => x.code === "lesung_dauer_nach_ausserkraft")).toBe(false);
  });
});

describe("⑦ le critère d'exclusion en entier, « Anlagen » avant la signature", () => {
  it("le critère coché porte ses lignes de suite ; la lecture d'avant s'arrêtait à la première", () => {
    const voll = lies(plan()).lesung.gleise.ngl1.ausschluss.angekreuzt;
    expect(voll).toEqual([{ massnahme: 1, kriterium: "Belastung des Fahrdienstleiters in Verbindung mit der hohen Anzahl der erforderlichen Sperrungen ist zu hoch, zusätzliches Personal ist nicht verfügbar", seite: 2 }]);
    const kurz = lies(plan(), false).lesung.gleise.ngl1.ausschluss.angekreuzt;
    expect(kurz).toEqual([{ massnahme: 1, kriterium: "Belastung des Fahrdienstleiters in Verbindung mit der hohen", seite: 2 }]);
  });

  it("la colonne de gauche et le critère suivant ne débordent pas dans le critère", () => {
    const k = lies(plan()).lesung.gleise.ngl1.ausschluss.angekreuzt[0].kriterium;
    expect(k).not.toContain("Unfallverhütung");
    expect(k).not.toContain("Gleisabstand zu gering");
    expect(k).not.toContain("Aufenthalt im Gleisbereich");
  });

  it("« Anlagen » de l'Abschnitt 3 s'arrête avant le responsable", () => {
    const m = lies(plan());
    expect(m.abschnitt3.anlagen).toBe("ATWS-Planung, Postenplan");
    expect(JSON.stringify(m.abschnitt3)).not.toContain("Emil Probe");
  });
});

describe("⑧ la clé, le montage, le rapport de lecture, la comparaison", () => {
  it("la clé est éteinte par défaut ; elle demande aussi le module", () => {
    expect(SCHALTER_LESUNG_ERWEITERT).toBe("projektierung:lesung_erweitert");
    expect(lesungErweitertAn()).toBe(false);
    _readFromFuerBank({ "projektierung:lesung_erweitert": "an" });
    expect(lesungErweitertAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(lesungErweitertAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:lesung_erweitert": "an" });
    expect(lesungErweitertAn()).toBe(true);
  });

  it("l'écran ne demande la lecture élargie que sous la clé, à un seul endroit", () => {
    const quelle = readFileSync(new URL("../components/ProjektierungBereich.jsx", import.meta.url), "utf8");
    expect(quelle).toContain("siplaModell(seiten, { mitLesung: true, ...(lesungErweitertAn() ? { erweitert: true } : {}) })");
    expect(quelle.split("siplaModell(").length).toBe(2);
    expect(quelle.split("lesungErweitertAn()").length).toBe(2);
  });

  it("le rapport de lecture gagne ses lignes avec la lecture élargie, et aucune sans elle", () => {
    const titel = (m) => lesebericht(m).abschnitte.flatMap((a) => a.zeilen.map((x) => `${a.id}|${x.titel}|${x.wert ?? "–"}`));
    const neu = titel(lies(plan({ zweiA1: true, dauer14: "09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:00 Uhr, Betra-Antrag 123456" })));
    expect(neu).toContain("gleise.ngl1|Minimaler Gleisabstand (2.9)|4,50 m");
    expect(neu).toContain("gleise.ngl2|Seitlicher Gleisbereich (2.9)|2,30 m");
    expect(neu).toContain("gleise.ngl1|Arbeitsbreite in Richtung dieses Gleises (2.9)|1,50 m");
    expect(neu).toContain("gleise.ngl1|Ausschluss von Lü-Sendungen (2.9)|Ja");
    expect(neu).toContain("gleise.ngl1|Feste Absperrung: Reduzierung des seitlichen Gleisbereichs|ohne Reduzierung");
    expect(neu).toContain("kopf|Betra-Antrag (1.4)|123456");
    expect(neu).toContain("abschnitte1.1|Abschnitt 1 Nr.|TESTTEST002");
    const alt = titel(lies(plan({ zweiA1: true }), false));
    expect(alt.some((x) => /Gleisabstand|Reduzierung|Betra-Antrag|Abschnitt 1 Nr\.|Lü-Sendungen|Ablegen/.test(x))).toBe(false);
  });

  it("deux lectures comparées : le Gleisabstand et la Reduzierung qui changent se disent ; sans les champs, aucune ligne", () => {
    const a = lies(plan());
    const b = lies(plan({ ngl: { mit: "X", ohne: " " }, tabelle: TABELLE_29.map((x) => (/^minimaler Gleisabstand/.test(x.text) ? zx(["minimaler Gleisabstand [m]", 49], ["4,80", 366], ["4,00", 489]) : x)) }));
    const codes = modellVergleich(a, b).filter((x) => x.bezug === "Nachbargleis 1").map((x) => x.code);
    expect(codes).toContain("gleisabstand");
    expect(codes).toContain("fa_reduzierung");
    const ohne = modellVergleich(lies(plan(), false), lies(plan(), false));
    expect(ohne.filter((x) => ["gleisabstand", "seitlicher_gleisbereich", "fa_reduzierung"].includes(x.code))).toEqual([]);
  });
});
