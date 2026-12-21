// L'Abschnitt 1 « Auf- und Abbau Lf-Signale » (19.11.2026) : la lecture élargie des signaux Lf d'une Betra
// (betraLfLesen.js), le remplissage (lfAbschnitt1.js), la feuille PDF (faAbschnitt1Pdf.js) et la clé.
// Toutes les Betras ici sont inventées (Musterstadt, Beispielheim, Altdorf).
import { describe, expect, it, vi } from "vitest";
import * as pdfLib from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { betraAusText } from "../betraLesen.js";
import { betraNormal } from "../betra.js";
import { lfFormbogenAusFeldern, lfSignalPunkte, lfStellenLesen } from "../betraLfLesen.js";
import { siplaModell } from "../siplaModell.js";
import { hinweisText } from "../hinweisText.js";
import { seite, z } from "./siplaFixture.js";
import { LF1_ARBEITEN, istLfAufAbbau, lfAbschnitt1, lfAbschnitt1Setzen, lfAbschnitt1Text, lfLeseMeldung, lfPunkteSetzen, lfZeitraum } from "../lfAbschnitt1.js";
import { faAbschnitt1Pdf } from "../faAbschnitt1Pdf.js";
import { DOSSIER_ANGABEN_FREI } from "../dossier.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LfAbschnitt1Frei, { LfAbschnitt1, LfAbschnitt1Formular, LfOhneProjektierung } from "../components/LfAbschnitt1.jsx";

const KOPF = [
  "Musterregion", "Betra Nr. Q12 3456 27",
  "In Kraft ab 15.02.2027, 20:00 Uhr", "Außer Kraft ab 07.03.2027, 19:00 Uhr",
  "Betriebs- und Bauanweisung für", "Schwellenwechsel im Bahnhof Musterstadt, Gleis 2",
  "1 Lage der Baustelle", "1.1 VzG-Strecken 9999",
  "2 Zeitangaben", "2.1 Arbeitszeit", "vom 15.02.2027, 20:00 Uhr bis zum 07.03.2027, 19:00 Uhr",
  "-----------------------------------------------------------------",
  "2.2 Dauer der Gleissperrungen / gesperrte Gleise / Weichen",
];
const ENDE = ["3.1.2 Aufstellung und Entfernung der Langsamfahrsignale", "Die Aufstellung ist zu bestätigen.", "3.2 Angaben für die La"];

// Forme « tableau par sous-rubrique » : période sur deux lignes, Kennziffer absente, « Lf 1 wiederholt », lieu dans la remarque.
const TABELLE = [
  "3 Geschwindigkeitseinschränkungen und andere Besonderheiten für Zugfahrten",
  "3.1 Standorte der Langsamfahr- und Fahrleitungssignale, Zugbeeinflussung",
  "3.1.1 Langsamfahrstellen",
  "3.1.1.1 La-Strecke 77 a Altdorf – Beispielheim",
  "Von Mo., 22.02.2027, 06:00 Uhr,",
  "bis Mo., 01.03.2027, 06:00 Uhr.",
  "Züge von Altdorf nach Musterstadt",
  "von km 12,300 bis km 13,200 (Schutz Lfst) - 900 m - 120 km/h",
  "Lf-Signal Kennziffer in km Bemerkung",
  "Lf 1 12 11,300 rechts am Gleis in Richtung Beispielheim",
  "Lf 2 12,300 rechts am Gleis in Richtung Beispielheim",
  "rechts am Gleis 7703 des Bf Musterstadt",
  "Lf 3 13,200",
  "3.1.1.2 La-Strecke 77 b Beispielheim – Altdorf",
  "Von Mo., 22.02.2027, 06:00 Uhr,",
  "bis Mo., 01.03.2027, 06:00 Uhr.",
  "Züge von Musterstadt nach Altdorf",
  "von km 13,200 bis km 12,300 (Schutz Lfst) - 900 m - 120 km/h",
  "Lf 1 12 14,200",
  "Lf 1 wiederholt 12 13,565",
  "Lf 2 13,200",
  "Lf 3 12,300 rechts am Gleis in Richtung Altdorf",
];

// Forme « en phrases » : une Langsamfahrstelle par voie et par sens, dans une gare.
const SAETZE = [
  "3 Geschwindigkeitseinschränkungen und andere Besonderheiten für Zugfahrten",
  "3.1 Standorte der Langsamfahr- und Fahrleitungssignale, Zugbeeinflussung",
  "3.1.1 Langsamfahrstellen",
  "Vom 22.02.27, 23:00 Uhr bis 01.03.27, 05:00 Uhr:",
  "Züge im durchgehenden Hauptgleis 2 des Bf Musterstadt",
  "von km 5,300 bis km 6,120 (Schutz-Lfst) 820 m - 120 km/h",
  "Standorte der Lf-Signale / PZB-Sicherung:",
  "Lf 1 mit Kennziffer 12 in Regelrichtung Altdorf – Musterstadt in km 4,300 rechts",
  "Lf 2 am Gleis 2 Bahnhof Musterstadt in km 5,300 rechts",
  "Lf 1w m. Kennziffer 12 am Gleis 2 Bahnhof Musterstadt in km 5,722 rechts",
  "Lf 3 am Gleis 2 Bahnhof Musterstadt in km 6,120 rechts",
  "Züge im durchgehenden Hauptgleis 1 der Gegenrichtung des Bf Musterstadt",
  "von km 6,120 bis km 5,300 (Schutz-Lfst) 820-m - 120 km/h",
  "Lf 1 mit Kennziffer 12 in Gegenrichtung Altdorf - Musterstadt in km 7,120 links",
  "Lf 2 Gegenri. Gleis 1 Bahnhof Musterstadt in km 6,120 links",
  "Lf 1w m. Kennziffer Gegenri. Gleis 1 Bahnhof Musterstadt in km 5,552 links",
  "Lf 3 Gegenri. Gleis 1 Bahnhof Musterstadt in km 5,300 links",
];

const lesen = (mitte, opt) => betraAusText([...KOPF, ...mitte, ...ENDE], opt);

describe("lecture élargie des signaux Lf (betraLfLesen.js)", () => {
  it("la forme en tableau : période sur deux lignes, signaux sans Kennziffer, Wiederholer, voie et gare", () => {
    const r = lesen(TABELLE, { lfErweitert: true });
    const la = r.betra.langsamfahrstellen;
    expect(la).toHaveLength(2);
    expect(la[0]).toMatchObject({ kmVon: 12.3, kmBis: 13.2, vKmh: 120, laengeM: 900, richtung: "von Altdorf nach Musterstadt", bezeichnung: "La-Strecke 77 a Altdorf – Beispielheim",
      vonDatum: "2027-02-22", vonZeit: "06:00", bisDatum: "2027-03-01", bisZeit: "06:00", gleisText: "Gleis 7703", bahnhof: "Bf Musterstadt" });
    expect(la[0].signale.map((s) => [s.signal, s.kennziffer, s.km])).toEqual([["Lf 1", 12, 11.3], ["Lf 2", null, 12.3], ["Lf 3", null, 13.2]]);
    expect(la[1].signale.map((s) => [s.signal, s.kennziffer, s.km])).toEqual([["Lf 1", 12, 14.2], ["Lf 1w", 12, 13.565], ["Lf 2", null, 13.2], ["Lf 3", null, 12.3]]);
    expect(la[1].bezeichnung).toBe("La-Strecke 77 b Beispielheim – Altdorf");
  });
  it("la forme en phrases : Kennziffer « mit » / « m. », côté, voie de la phrase « Züge im … Hauptgleis »", () => {
    const la = lesen(SAETZE, { lfErweitert: true }).betra.langsamfahrstellen;
    expect(la).toHaveLength(2);
    expect(la[0]).toMatchObject({ kmVon: 5.3, kmBis: 6.12, laengeM: 820, gleisText: "Gleis 2", bahnhof: "Bf Musterstadt", vonDatum: "2027-02-22", vonZeit: "23:00", bisDatum: "2027-03-01", bisZeit: "05:00" });
    expect(la[0].signale).toEqual([
      expect.objectContaining({ signal: "Lf 1", kennziffer: 12, km: 4.3, seite: "rechts" }),
      expect.objectContaining({ signal: "Lf 2", kennziffer: null, km: 5.3, seite: "rechts" }),
      expect.objectContaining({ signal: "Lf 1w", kennziffer: 12, km: 5.722 }),
      expect.objectContaining({ signal: "Lf 3", km: 6.12 }),
    ]);
    expect(la[1]).toMatchObject({ gleisText: "Gleis 1", laengeM: 820 });
    expect(la[1].signale.map((s) => [s.signal, s.kennziffer, s.km, s.seite])).toEqual([["Lf 1", 12, 7.12, "links"], ["Lf 2", null, 6.12, "links"], ["Lf 1w", null, 5.552, "links"], ["Lf 3", null, 5.3, "links"]]);
  });
  it("clé éteinte : la Betra se lit exactement comme avant (aucun signal de ces formes, numéro court)", () => {
    for (const mitte of [TABELLE, SAETZE]) {
      const aus = lesen(mitte);
      expect(aus).toEqual(lesen(mitte, {}));
      expect(aus.betra.langsamfahrstellen.some((l) => (l.signale || []).length)).toBe(false);
      expect(aus.betra.nummer).toBe("Q12");
    }
  });
  it("clé allumée : le code Ril 100 du pied de page DB (« Q12 3456 27_XMS_22.02.27-01.03.27_PR_123456 ») précède la gare", () => {
    const fuss = ["Q12 3456 27_XMS_22.02.27-01.03.27_PR_123456 - Seite 1 von 9 -"];
    const an = betraNormal(betraAusText([...KOPF, ...fuss, ...SAETZE, ...ENDE], { lfErweitert: true }).betra);
    expect(an.ril100).toBe("XMS");
    expect(lfAbschnitt1(an).felder.find((f) => f.id === "betriebsstelle").wert).toBe("XMS / Bf Musterstadt");
    expect(betraAusText([...KOPF, ...fuss, ...SAETZE, ...ENDE]).betra.ril100).toBeUndefined();
    // Deux codes différents : aucun.
    expect(betraAusText([...KOPF, ...fuss, "Q12 3456 27_XBH_22.02.27-01.03.27_PR_123456", ...SAETZE, ...ENDE], { lfErweitert: true }).betra.ril100).toBeUndefined();
  });
  it("clé allumée : le numéro « Q12 3456 27 » se lit en entier", () => {
    expect(lesen(SAETZE, { lfErweitert: true }).betra.nummer).toBe("Q12 3456 27");
  });
  it("la forme déjà lue (« La 40 », tableau avec Kennziffer) reste lue par l'ancien chemin, clé allumée ou non", () => {
    const ALT = [
      "3 Geschwindigkeitseinschränkungen und andere Besonderheiten für Zugfahrten",
      "3.1 Standorte der Langsamfahrsignale, Zugbeeinflussung", "3.1.1 Langsamfahrstellen", "La 40 im Bahnhof Musterstadt",
      "vom 16.02.2027, 04:00 Uhr bis 01.03.2027, 01:10 Uhr:", "Züge in Fahrtrichtung Altdorf – Beispielheim:",
      "von km 7,122 bis km 7,600 (Zustand während Bauarbeiten) 478 m 40 km/h", "Lf 1 4 5,778 rechts", "Lf 2 --- 7,122 rechts", "Lf 3 --- 7,600 rechts",
    ];
    expect(lesen(ALT, { lfErweitert: true }).betra.langsamfahrstellen).toEqual(lesen(ALT).betra.langsamfahrstellen);
  });
  it("une ligne de signal sans km, ou avant toute Langsamfahrstelle, n'entre pas et le dit", () => {
    const r = lfStellenLesen([{ nr: "3.1.1", titel: "Langsamfahrstellen", zeilen: ["Lf 1 4 7,100 rechts", "von km 7,100 bis km 7,600 478 m 40 km/h", "Lf 2 am Bahnsteigende rechts"] }]);
    expect(r.stellen).toHaveLength(1);
    expect(r.stellen[0].signale).toEqual([]);
    expect(r.hinweise.map((h) => h.code)).toEqual(["lf_signal_ohne_la", "lf_signal_ohne_km"]);
  });
  it("les points : un par km, triés, avec les signaux qui s'y tiennent", () => {
    const punkte = lfSignalPunkte(lesen(SAETZE, { lfErweitert: true }).betra);
    expect(punkte.map((p) => p.km)).toEqual([4.3, 5.3, 5.552, 5.722, 6.12, 7.12]);
    expect(punkte.find((p) => p.km === 5.3).signale).toEqual(["Lf 2", "Lf 3"]);
  });
  it("la Betra gardée au dossier (betraNormal) garde la voie, la gare et le côté", () => {
    const b = betraNormal(lesen(SAETZE, { lfErweitert: true }).betra);
    expect(b.langsamfahrstellen[0]).toMatchObject({ gleisText: "Gleis 2", bahnhof: "Bf Musterstadt" });
    expect(b.langsamfahrstellen[0].signale[0]).toMatchObject({ signal: "Lf 1", seite: "rechts" });
  });
});

describe("l'Abschnitt 1 Lf (lfAbschnitt1.js)", () => {
  const betra = betraNormal(lesen(SAETZE, { lfErweitert: true }).betra);
  const wert = (a1, id) => a1.felder.find((f) => f.id === id).wert;
  const herkunft = (a1, id) => a1.felder.find((f) => f.id === id).herkunft;
  it("remplit tout depuis la Betra : points, km, gare, voies, dates (un jour de chaque côté), Betra en 1.7", () => {
    const a1 = lfAbschnitt1(betra, {}, { akteurName: "Planerin Banc", akteurEmail: "banc@example.org", firma: "Banc GmbH, Musterweg 1, 12345 Musterstadt" });
    expect(a1).toMatchObject({ noetig: true, art: "lf", nummer: "Q12 3456 27", punkteHerkunft: "betra", signale: 6, offen: [] });
    expect(a1.punkte.map((p) => [p.km, p.laengeM, p.dauerMin, p.weg])).toEqual([
      ["4,300", "10", "15", "außerhalb Gleisbereich gesperrtes Gleis"], ["5,300", "10", "10", "außerhalb Gleisbereich gesperrtes Gleis"],
      ["5,552", "10", "10", "außerhalb Gleisbereich gesperrtes Gleis"], ["5,722", "10", "10", "außerhalb Gleisbereich gesperrtes Gleis"],
      ["6,120", "10", "10", "außerhalb Gleisbereich gesperrtes Gleis"], ["7,120", "10", "15", "außerhalb Gleisbereich gesperrtes Gleis"],
    ]);
    expect(wert(a1, "arbeiten")).toBe(LF1_ARBEITEN);
    expect(wert(a1, "artArbeitsstelle")).toBe("punktuelle Arbeitsstelle");
    expect([wert(a1, "ort"), wert(a1, "betriebsstelle"), wert(a1, "gleis")]).toEqual(["Bahnhof", "Bf Musterstadt", "Gleis 1, Gleis 2"]);
    expect([wert(a1, "kmVon"), wert(a1, "kmBis")]).toEqual(["4,300", "7,120"]);
    expect([wert(a1, "inKraft"), wert(a1, "ausserKraft")]).toEqual(["21.02.2027 um 00:00", "02.03.2027 um 00:00"]);
    expect(wert(a1, "dauer")).toBe("21.02.2027 / 00:00 Uhr - 02.03.2027 / 00:00 Uhr, zu jeder Zeit im angegebenen Zeitraum");
    expect([wert(a1, "breiteLinksGleis"), wert(a1, "arbeitsgleis"), wert(a1, "breiteRechtsGleis")]).toEqual(["Feldseite", "Gleis 1 & Gleis 2 im Wechsel", "Gleis 2 & Gleis 1 im Wechsel"]);
    expect([wert(a1, "beschaeftigte"), wert(a1, "breiteLinksM"), wert(a1, "breiteRechtsM"), wert(a1, "raeumzeit")]).toEqual(["3", "1,50", "1,50", "gesperrt"]);
    expect([wert(a1, "betra"), wert(a1, "weitere")]).toEqual(["Q12 3456 27", "Q12 3456 27"]);
    expect(a1.felder.find((f) => f.id === "weitere").titel).toMatch(/Lf-Signale/);
    expect([wert(a1, "unternehmen"), wert(a1, "email"), wert(a1, "name")]).toEqual(["Banc GmbH, Musterweg 1, 12345 Musterstadt", "banc@example.org", "Planerin Banc"]);
    // Parcours réel : l'app ne tient que le nom de la maison → la ligne complète des plans Lf de la maison.
    expect(wert(lfAbschnitt1(betra, {}, { firma: "Josan GmbH" }), "unternehmen")).toBe("Josan GmbH, Werner-von-Siemens-Straße 2, 64319 Pfungstadt");
    expect(wert(lfAbschnitt1(betra, {}), "unternehmen")).toBe("Josan GmbH, Werner-von-Siemens-Straße 2, 64319 Pfungstadt");
    expect([herkunft(a1, "gleis"), herkunft(a1, "dauer"), herkunft(a1, "email")]).toEqual(["betra", "vorgabe", "konto"]);
  });
  it("moins de trois points : 10 min partout ; une seule voie : elle est l'Arbeitsgleis, la Feldseite à droite, la gauche à remplir", () => {
    const eine = { nummer: "F 1", langsamfahrstellen: [{ kmVon: 1, kmBis: 2, vKmh: 60, gleisText: "Gleis 3", vonDatum: "2027-01-10", bisDatum: "2027-01-12", signale: [{ signal: "Lf 1", km: 0.5 }, { signal: "Lf 2", km: 1 }] }] };
    const a1 = lfAbschnitt1(eine);
    expect(a1.punkte.map((p) => p.dauerMin)).toEqual(["10", "10"]);
    expect([wert(a1, "arbeitsgleis"), wert(a1, "breiteRechtsGleis"), wert(a1, "breiteLinksGleis")]).toEqual(["Gleis 3", "Feldseite", ""]);
    expect(a1.offen).toEqual(expect.arrayContaining(["breiteLinksGleis", "ort", "betriebsstelle"]));
    // Dans une gare, une seule voie : les deux voisins se saisissent, rien n'est deviné (plan NW5 de la maison : 9402 et 9404).
    const imBf = lfAbschnitt1({ ...eine, langsamfahrstellen: [{ ...eine.langsamfahrstellen[0], bahnhof: "Bf Musterstadt" }] });
    expect([wert(imBf, "ort"), wert(imBf, "breiteLinksGleis"), wert(imBf, "breiteRechtsGleis")]).toEqual(["Bahnhof", "", ""]);
    expect(imBf.offen).toEqual(expect.arrayContaining(["breiteLinksGleis", "breiteRechtsGleis"]));
  });
  it("sans Betra : tout ce que la Betra donne reste à remplir, et les points aussi", () => {
    const a1 = lfAbschnitt1(null);
    expect(a1.punkte).toEqual([]);
    expect(a1.punkteHerkunft).toBe("eingabe");
    expect(a1.offen).toEqual(expect.arrayContaining(["inKraft", "kmVon", "dauer", "punkte"]));
    expect(lfZeitraum(null)).toBe(null);
  });
  it("la période : celle des Langsamfahrstellen, sinon la validité de la Betra", () => {
    expect(lfZeitraum({ gueltigVon: "2027-01-01", gueltigBis: "2027-01-31", langsamfahrstellen: [] })).toMatchObject({ von: "2027-01-01", bis: "2027-01-31" });
    expect(lfZeitraum(betra)).toMatchObject({ von: "2027-02-22", bis: "2027-03-01" });
  });
  it("une saisie l'emporte ; rendre la valeur proposée l'efface", () => {
    const a = lfAbschnitt1Setzen({}, "beschaeftigte", "4", "3");
    expect(a.eingaben).toEqual({ werte: { beschaeftigte: "4" } });
    const a1 = lfAbschnitt1(betra, a.eingaben);
    expect([wert(a1, "beschaeftigte"), herkunft(a1, "beschaeftigte"), a1.geaendert]).toEqual(["4", "eigen", 1]);
    expect(lfAbschnitt1Setzen(a.eingaben, "beschaeftigte", "3", "3").eingaben).toBe(null);
    expect(lfAbschnitt1Setzen({}, "gibtsnicht", "x", "").fehler).toBe("feld_unbekannt");
    expect(lfAbschnitt1Setzen({}, "zugang", "x".repeat(601), "").fehler).toBe("wert_zu_gross");
  });
  it("les points saisis remplacent ceux de la Betra ; un km illisible est refusé ; null revient à la Betra", () => {
    const r = lfPunkteSetzen({}, [{ km: "5,300", laengeM: "5", dauerMin: "10", weg: "Bahnsteig" }]);
    const a1 = lfAbschnitt1(betra, r.eingaben);
    expect(a1.punkteHerkunft).toBe("eigen");
    expect(a1.punkte).toEqual([{ km: "5,300", laengeM: "5", dauerMin: "10", weg: "Bahnsteig", signale: "" }]);
    expect([wert(a1, "kmVon"), wert(a1, "kmBis")]).toEqual(["5,300", "5,300"]);
    expect(lfPunkteSetzen({}, [{ km: "fünf" }]).fehler).toBe("km_ungueltig");
    expect(lfPunkteSetzen({}, Array.from({ length: 41 }, () => ({ km: "1,000" }))).fehler).toBe("punkte_ungueltig");
    expect(lfPunkteSetzen(r.eingaben, null).eingaben).toBe(null);
  });
  it("le texte à copier porte le tableau des points", () => {
    const t = lfAbschnitt1Text(lfAbschnitt1(betra));
    expect(t).toMatch(/^Abschnitt 1 · Auf-, Abbau und Wartung Lf-Signale · zur Betra Q12 3456 27/);
    expect(t).toContain("4,300 · 10 · 15 · außerhalb Gleisbereich gesperrtes Gleis");
  });
  it("le plan lu EST un « Auf- und Abbau Lf-Signale » : toutes les manières de l'écrire, et rien d'autre", () => {
    for (const arbeiten of ["Auf -Abbau& wartung LF Signale", "Auf-Abbau-Wartung LF Signale", "Auf Abbau und Wartung LF Signale", "Auf-Abbau & Wartung Lf Signale", "Auf- und Abbau Lf-Signale"]) {
      expect(istLfAufAbbau({ abschnitte1: [{ arbeiten }] }), arbeiten).toBe(true);
    }
    for (const arbeiten of ["Auf- und Abbau Feste Absperrung", "Gleiserneuerung mit Lf-Signalen", "Schwellenwechsel"]) {
      expect(istLfAufAbbau({ abschnitte1: [{ arbeiten }] }), arbeiten).toBe(false);
    }
    expect(istLfAufAbbau({ abschnitte1: [{ arbeiten: "Auf- und Abbau Lf-Signale" }, { arbeiten: "Schienenwechsel" }] })).toBe(false);
    expect(istLfAufAbbau(null)).toBe(false);
  });
  it("le dossier garde les saisies dans un champ libre (lfAbschnitt1)", () => {
    expect(DOSSIER_ANGABEN_FREI).toContain("lfAbschnitt1");
  });
});

describe("la feuille PDF de l'Abschnitt 1 Lf", () => {
  const seitenText = async (bytes) => {
    const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
    const seiten = [];
    for (let i = 1; i <= doc.numPages; i += 1) seiten.push((await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
    return seiten;
  };
  it("sort, avec le tableau des points et toutes ses valeurs", async () => {
    const betra = betraNormal(lesen(SAETZE, { lfErweitert: true }).betra);
    const a1 = lfAbschnitt1(betra, {}, { akteurName: "Planerin Banc" });
    const r = await faAbschnitt1Pdf(pdfLib, a1);
    const seiten = await seitenText(r.bytes);
    expect(seiten).toHaveLength(r.seiten);
    const alles = seiten.join(" ");
    expect(alles).toContain("punktuelle Arbeitsstelle, (Angabe der einzelnen Punkte):");
    for (const t of ["Arbeitsort", "Länge der punktuellen", "geplante Dauer der", "Wie erfolgt der Weg zum", "4,300", "5,552", "7,120", "Q12 3456 27", "Gleis 1 & Gleis 2 im Wechsel", "Auf-, Abbau und Wartung Lf-Signale", "Bf Musterstadt"]) expect(alles, t).toContain(t);
    expect(alles).not.toContain("Länge der Arbeitsstelle (optional)");
    expect(alles.indexOf("7,120")).toBeLessThan(alles.indexOf("1.4"));
  });
  it("un très long tableau passe à la page suivante avec son en-tête", async () => {
    const viele = Array.from({ length: 40 }, (_, i) => ({ km: `${10 + i},000`, laengeM: "10", dauerMin: "10", weg: "außerhalb Gleisbereich gesperrtes Gleis" }));
    const a1 = lfAbschnitt1(null, lfPunkteSetzen({}, viele).eingaben);
    const r = await faAbschnitt1Pdf(pdfLib, a1);
    const seiten = await seitenText(r.bytes);
    expect(r.seiten).toBeGreaterThanOrEqual(4);
    expect(seiten[1]).toContain("Arbeitsort");
    expect(seiten.join(" ")).toContain("49,000");
  });
});

describe("la clé projektierung:lf_abschnitt1", () => {
  it("éteinte par défaut (carte sans la clé) ; allumée seulement avec le module", async () => {
    vi.resetModules();
    const karte = new Map();
    vi.doMock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => karte.get(k) === true, konfigWarten: () => Promise.resolve() }));
    const { lfAbschnitt1An, SCHALTER_LF_ABSCHNITT1 } = await import("../schalter.js");
    expect(SCHALTER_LF_ABSCHNITT1).toBe("projektierung:lf_abschnitt1");
    expect(lfAbschnitt1An()).toBe(false);
    karte.set("projektierung:lf_abschnitt1", true);
    expect(lfAbschnitt1An()).toBe(false);
    karte.set("projektierung:modul", true);
    expect(lfAbschnitt1An()).toBe(true);
    vi.doUnmock("../../../data/backendFlag.js");
  });
});

describe("l'écran (rendu statique)", () => {
  const betra = betraNormal(lesen(SAETZE, { lfErweitert: true }).betra);
  const html = (props) => renderToStaticMarkup(createElement(LfAbschnitt1Formular, { betra, eingaben: {}, onEingaben: () => true, heute: "2026-11-19", ...props }));
  it("montre l'Abschnitt 1 rempli : les points juste après 1.3, le PDF, la signature", () => {
    const h = html();
    expect(h).toContain('data-anker="projektierung-lf1"');
    expect(h).toContain('data-punkte="6"');
    expect(h).toContain("ABSCHNITT 1 · AUF- UND ABBAU LF-SIGNALE");
    expect(h.indexOf("1.3 Lage der Arbeitsstelle")).toBeLessThan(h.indexOf('data-anker="projektierung-lf1-punkte"'));
    expect(h.indexOf('data-anker="projektierung-lf1-punkte"')).toBeLessThan(h.indexOf("1.4 Dauer der Arbeiten"));
    expect(h).toContain("5,552");
    expect(h).toContain('data-anker="projektierung-lf1-pdf"');
    expect(h).toContain('data-anker="projektierung-fa1-unterschrift"');
    expect(h).toContain("Alle Pflichtangaben sind ausgefüllt.");
  });
  it("sans Betra : les points s'ouvrent à la saisie, ce qui manque est dit", () => {
    const h = html({ betra: null });
    expect(h).toContain('data-anker="projektierung-lf1-punkt-neu"');
    expect(h).toMatch(/Angaben fehlen noch/);
    expect(h).toContain("die einzelnen Punkte");
  });
  it("parcours réel : un point ajouté à la main reste ouvert à la saisie (son km se tape tout de suite)", () => {
    const eingaben = lfPunkteSetzen({}, [{ km: "", laengeM: "10", dauerMin: "10", weg: "außerhalb Gleisbereich gesperrtes Gleis" }]).eingaben;
    const h = html({ betra: null, eingaben });
    expect(h).toMatch(/<input[^>]*data-anker="projektierung-lf1-punkt-0-km"/);
    // Les points lus dans la Betra se lisent sans saisie.
    expect(html()).not.toMatch(/<input[^>]*data-anker="projektierung-lf1-punkt-0-km"/);
  });
  it("dans un dossier archivé : rien ne s'ouvre, chaque bouton fermé dit pourquoi", () => {
    const h = renderToStaticMarkup(createElement(LfAbschnitt1, { optionen: { betra }, setzen: () => true, nurLesen: true }));
    expect(h).not.toContain("<textarea");
    for (const m of h.matchAll(/<button[^>]*disabled=""[^>]*>/g)) expect(m[0], m[0]).toMatch(/title="[^"]+"/);
  });
  it("dans un dossier sans Betra lue : la phrase qui renvoie à « Betra und La »", () => {
    expect(renderToStaticMarkup(createElement(LfAbschnitt1, { optionen: {}, setzen: () => true }))).toContain('data-anker="projektierung-lf1-ohne-betra"');
  });
  it("l'outil sans dossier : le champ pour lire la Betra ; le plan Lf lui-même : pas de Projektierung", () => {
    expect(renderToStaticMarkup(createElement(LfAbschnitt1Frei, {}))).toContain('data-anker="projektierung-lf1-betra-datei"');
    expect(renderToStaticMarkup(createElement(LfOhneProjektierung, { nummer: "XX1-27-00001" }))).toContain("keine Projektierung nötig");
  });
});

describe("tous les documents d'un Lf (19.11.2026, campagne sur les documents du propriétaire)", () => {
  // Les noms de champs sont ceux du Formbogen 819.1305 de DB InfraGO ; les valeurs sont inventées.
  const FELDER = {
    "VzG-Strecke": "9999", "Verortung der vorübergehenden Lfst": "XMS-XBH", "Geschwindigkeit der Lfst": "120", "Signal-Lf-1-Kennziffer": "12",
    "Lfst-Bestehenszeitraum_Datum_Beginn": "10.08.2027", "Lfst-Bestehenszeitraum_Uhrzeit_Beginn": "00:00",
    "Lfst-Bestehenszeitraum_Datum_Ende": "04.09.2027", "Lfst-Bestehenszeitraum_Uhrzeit_Ende": "23:59",
    "-[Antrags-]Nr._Auswahl": "Betra-Antrags-Nr.:", "Betra-[Antrags-]Nummer": "123456", "Lfst-Gültigkeitszeitraum": "MO 10.08.207, 00:00 Uhr- FR, 04.09.2027",
  };
  it("le Formbogen 819.1305 : période, Strecke, lieu, vitesse, Kennziffer, demande de Betra ; les points restent à saisir", () => {
    const fb = lfFormbogenAusFeldern(FELDER);
    expect(fb.betra).toMatchObject({ nummer: null, gueltigVon: "2027-08-10", gueltigVonZeit: "00:00", gueltigBis: "2027-09-04", gueltigBisZeit: "23:59",
      formbogen: { antrag: "123456", strecke: "9999", verortung: "XMS-XBH", vKmh: 120, kennziffer: 12 }, langsamfahrstellen: [] });
    expect(fb.hinweise.map((h) => h.code)).toEqual(["lf_formbogen_ohne_standorte"]);
    const a1 = lfAbschnitt1(betraNormal(fb.betra));
    const w = (id) => a1.felder.find((f) => f.id === id).wert;
    // Les plans de la maison faits sur un tel Formbogen disent exactement : 09.08. 00:00 – 05.09. 00:00.
    expect([w("inKraft"), w("ausserKraft"), w("betriebsstelle"), w("weitere"), w("betra")]).toEqual(["09.08.2027 um 00:00", "05.09.2027 um 00:00", "9999 XMS-XBH", "Formbogen 819.1305, Betra-Antrags-Nr. 123456", ""]);
    expect(a1.punkte).toEqual([]);
    expect(a1.offen).toContain("punkte");
    expect(lfLeseMeldung({ art: "lf_formbogen", betra: fb.betra, hinweise: fb.hinweise }).satz).toMatch(/Lageplanskizze/);
  });
  it("un autre PDF, ou un Formbogen sans période lisible, n'est pas pris pour ce qu'il n'est pas", () => {
    expect(lfFormbogenAusFeldern({})).toBe(null);
    expect(lfFormbogenAusFeldern({ Name: "x" })).toBe(null);
    const ohne = lfFormbogenAusFeldern({ ...FELDER, "Lfst-Bestehenszeitraum_Datum_Ende": "31.02.2027" });
    expect(ohne.betra.gueltigVon).toBeUndefined();
    expect(ohne.hinweise.map((h) => h.code)).toContain("lf_formbogen_zeitraum_offen");
    for (const h of ohne.hinweise) expect(hinweisText(h)).not.toBe(h.code);
  });
  it("« In Kraft ab So., 19.07.2027, 20:00 Uhr » : le jour de semaine devant la date ne cache plus la validité (clé allumée seulement)", () => {
    const kopf = ["Betra Nr. F 765432 27", "In Kraft ab So., 18.07.2027, 20:00 Uhr", "Außer Kraft ab Fr., 13.08.2027, 18:00 Uhr", "Betriebs- und Bauanweisung", ...KOPF.slice(4)];
    const an = betraAusText([...kopf, ...TABELLE, ...ENDE], { lfErweitert: true }).betra;
    expect([an.gueltigVon, an.gueltigVonZeit, an.gueltigBis, an.gueltigBisZeit]).toEqual(["2027-07-18", "20:00", "2027-08-13", "18:00"]);
    expect(betraAusText([...kopf, ...TABELLE, ...ENDE]).betra.gueltigVon).toBeFalsy();
  });
  it("un Sicherungsplan déposé à la place de la Betra : la phrase le dit, la Betra lue reste", () => {
    const m = lfLeseMeldung({ art: null, betra: {}, hinweise: [{ code: "betra_ist_sicherungsplan" }] });
    expect(m).toEqual({ satz: expect.stringMatching(/ist ein Sicherungsplan, keine Betra/), uebernehmen: false });
    expect(lfLeseMeldung({ art: "betra", betra: { langsamfahrstellen: [{ signale: [{}, {}] }] }, hinweise: [] }).satz).toMatch(/gelesen: 2/);
    expect(lfLeseMeldung({ art: "betra", betra: { langsamfahrstellen: [] }, hinweise: [] }).satz).toMatch(/keine Standorte/);
  });
  it("le document de prolongation (132.0118V18) n'est pas lu comme un plan « | » : il dit quel plan il prolonge et jusqu'à quand", () => {
    const seiten = [seite(1, [
      z("Eingangsdatum: 24.09.2027  |  Abschnitt 1 Nr.: AAAAAAAAAAA"), z("Sicherungsplan Nr.  |  zu Betra Nr."), z("XX1-27-00077(1)"),
      z("Dokument zur Verlängerung der Gültigkeitsdauer des Sicherungsplans"), z("In Kraft ab 25.09.2027  |  um  |  18:00  |  Uhr,"),
      z("Neu Außer Kraft ab 12.12.2027  |  um  |  23:59  |  Uhr"), z("Verlängern bis: 12.12.2027"),
    ])];
    const m = siplaModell(seiten, { mitLesung: true, erweitert: true });
    expect(m.kopf.nummer).toBe(null);
    expect(m.kopf.verlaengerung).toEqual({ plan: "XX1-27-00077", dokument: "XX1-27-00077(1)", ausserKraft: { datum: "12.12.2027", uhrzeit: "23:59" } });
    const h = m.hinweise.find((x) => x.code === "sipla_verlaengerung");
    expect(hinweisText(h)).toBe("Diese Datei verlängert den Sicherungsplan XX1-27-00077 bis 12.12.2027 (Vordruck 132.0118V18). Sie ist kein eigener Sicherungsplan: bitte den Sicherungsplan selbst lesen lassen; die neue Gültigkeit steht in diesem Dokument.");
    // Sans la lecture élargie : comme avant (le séparateur était pris pour le numéro).
    expect(siplaModell(seiten, { mitLesung: true }).kopf.nummer).toBe("|");
  });
  it("les plans Lf de la maison, quelle que soit leur 1.2, ne demandent aucune Projektierung", () => {
    for (const arbeiten of ["Auf -Abbau& wartung LF Signale", "Auf-Abbau-Wartung LF Signale", "Auf Abbau und Wartung LF Signale", "Auf-Abbau & Wartung Lf Signale", "Auf- und Abbau Lf-Signale", "Auf-Abbau & Wartung LF Signale"]) {
      expect(istLfAufAbbau({ abschnitte1: [{ arbeiten }] }), arbeiten).toBe(true);
    }
  });
});
