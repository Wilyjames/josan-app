// ============================================================
//  BANC · LA FICHE D'INSTRUCTION D'UNE SCHICHT
//  Données inventées (siplaFixture.js). Le plan d'école vaut du 09.03.2026
//  08:00 au 20.03.2026 17:00.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, hinweisSchluessel, modellMitKorrekturen, planVon, ZUSTAND } from "../dossier.js";
import { schulfall } from "./siplaFixture.js";
import { HAND_FELDER, einweisungBloecke, einweisungFuerSchicht, einweisungenFuerSchichten } from "../einweisung.js";
import { EINWEISUNG_SCHRIFT, einweisungSeiten, umbrechen } from "../einweisungPdf.js";
import { EINWEISUNG_TEXT } from "../hinweisTextEinweisung.js";
import { EinweisungAbschnitt } from "../components/EinweisungAbschnitt.jsx";

const PLANER = { id: "u-1", name: "Planer" };
const neu = (mehr = {}) => dossierAnlegen({ id: "d-1", modell: siplaModell(schulfall(mehr)), datei: { name: "plan.pdf" }, akteur: PLANER, zeit: "2026-03-01T10:00:00.000Z" }).dossier;
const teile = (d) => ({ plan: planVon(d, { haus: {} }), modell: modellMitKorrekturen(d.modell, d.korrekturen) });
/** Un dossier contrôlé, posé à la main : le banc ne rejoue pas le parcours de dossier.js. */
const geprueft = (d) => ({ ...d, zustand: ZUSTAND.GEPRUEFT, pruefer: { id: "u-2", name: "Prüfer" }, gepruefterPlan: planVon(d, { haus: {} }) });
const schicht = (datum, mehr = {}) => ({ wi: 0, bi: 0, tag: 0, datum, baustelle: "Musterstadt Nord", imZeitraum: null, ...mehr });
const fiche = (d, s) => { const t = teile(d); return einweisungFuerSchicht(d, t.plan, t.modell, s, { haus: {} }); };
const codes = (e) => e.hinweise.map((h) => h.code);

describe("einweisung · la fiche d'une Schicht", () => {
  it("Schicht dans la validité, dossier contrôlé : la fiche vaut", () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-12"));
    expect(e.zustand).toMatchObject({ geprueft: true, imZeitraum: true, gueltig: true });
    expect(codes(e)).not.toContain("dossier_nicht_geprueft");
    expect(codes(e)).not.toContain("schicht_ausserhalb_geltung");
    expect(e.kopf).toMatchObject({ datumText: "12.03.2026", sicherungsplanNr: "XX9-26-00001", version: 1, ausgabe: "2.0", ort: "Musterstadt Nord" });
    expect(einweisungBloecke(e).some((b) => b.warn)).toBe(false);
  });

  it("par voie : fermée/ouverte, vitesse, mesure, Annäherungsstrecke, points d'enclenchement", () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-12"));
    const [agl, ngl1, ngl2] = e.gleise;
    expect(agl).toMatchObject({ gleis: "agl1", gesperrt: true, massnahme: "Gleissperrung", annaeherungsstreckeM: null });
    expect(ngl1).toMatchObject({ gleis: "ngl1", gesperrt: false, vKmh: 110, verfahren: "handschalter", annaeherungsstreckeM: 840, fristS: 25, einschaltung: "HFE" });
    expect(ngl1.einschaltpunkte.map((p) => [p.seite, p.km])).toEqual([["links", 11.56], ["rechts", 13.84]]);
    expect(ngl2.gesperrt).toBe(true);
    expect(agl.einschaltpunkte).toEqual([]);
  });

  it("Warnsystem, postes, comportement : repris du plan, rien d'inventé", () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-12"));
    expect(e.warnsystem.blaetter[0]).toMatchObject({ einschaltung: "HFE", warngeberGesamt: 2, warngeberJeRichtung: 1, /* wandernd, 60 m → punktuelle Warnung : 1 + 1 */ zentrale: "bei den Versicherten", warnsignal: "WA2" });
    // Le plan d'école ne nomme ni Ro 1, ni Ro 2, ni Ro 3 : la fiche le dit, elle n'en choisit pas un.
    expect(e.warnsystem.roSignale).toEqual([]);
    expect(e.hinweise.find((h) => h.code === "ro_signal_nicht_im_plan")).toMatchObject({ wortlaut: "Ro 5" });
    expect(e.posten.map((p) => [p.funktion, p.seite, p.km])).toEqual([["handschalter", "links", 11.56], ["handschalter", "rechts", 13.84]]);
    expect(e.verhalten).toMatchObject({ raeumen: true, sicherheitsraum: "Feldseitig, außerhalb des Gefahrenbereichs." });
    expect(e.oberleitung).toBeNull();
    expect(e.tunnel).toBeNull();
    expect(e.festeAbsperrung).toEqual([]);
  });

  it("un signal Ro nommé par le plan est repris", () => {
    const e = fiche(geprueft(neu({ texte: { t214: "Warnsignal Ro 2 wird gegeben, bei Gefahr Ro 3." } })), schicht("2026-03-12"));
    expect(e.warnsystem.roSignale).toEqual(["Ro 2", "Ro 3"]);
    expect(codes(e)).not.toContain("ro_signal_nicht_im_plan");
  });

  it("Schicht hors validité : alerte, la fiche ne vaut pas", () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-23"));
    expect(e.zustand).toMatchObject({ geprueft: true, imZeitraum: false, gueltig: false });
    expect(e.hinweise.find((h) => h.code === "schicht_ausserhalb_geltung")).toMatchObject({ datum: "2026-03-23", von: "2026-03-09", bis: "2026-03-20" });
    const achtung = einweisungBloecke(e).find((b) => b.warn);
    expect(achtung.zeilen[0].wert).toContain("AUSSERHALB");
    expect(achtung.zeilen[0].wert).toContain("23.03.2026");
  });

  it("premier et dernier jour : l'heure de validité du plan est rappelée", () => {
    expect(fiche(geprueft(neu()), schicht("2026-03-09")).hinweise.find((h) => h.code === "schicht_am_grenztag")).toMatchObject({ art: "ab", uhrzeit: "08:00" });
    expect(fiche(geprueft(neu()), schicht("2026-03-20")).hinweise.find((h) => h.code === "schicht_am_grenztag")).toMatchObject({ art: "bis", uhrzeit: "17:00" });
  });

  it("dossier non geprüft : alerte en tête, la fiche est un Entwurf", () => {
    const e = fiche(neu(), schicht("2026-03-12"));
    expect(e.zustand).toMatchObject({ geprueft: false, imZeitraum: true, gueltig: false, pruefer: null });
    expect(codes(e)).toContain("dossier_nicht_geprueft");
    const bloecke = einweisungBloecke(e);
    expect(bloecke[0]).toMatchObject({ id: "achtung", warn: true });
    expect(bloecke[0].zeilen[0].wert).toContain("NICHT GEPRÜFT");
  });

  it("plan sans Warnsystem : pas de bloc inventé, pas de poste", () => {
    const e = fiche(geprueft(neu({ ngl1: { massnahme: 1 }, tabellen: { v: { agl1: 0, ngl1: 0, ngl2: 0 }, fahrten: { agl1: "Nein", ngl1: "Nein", ngl2: "Nein" } } })), schicht("2026-03-12"));
    expect(e.warnsystem).toBeNull();
    expect(e.posten).toEqual([]);
    expect(e.verhalten.raeumen).toBe(false);
    expect(codes(e)).not.toContain("ro_signal_nicht_im_plan");
    expect(einweisungBloecke(e).find((b) => b.id === "warnsystem").zeilen[0].wert).toBe("Kein Warnsystem projektiert.");
  });

  it("champs à la main vides, heures jamais supposées, liste de présence numérotée", () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-12"));
    expect(e.handfelder.map((f) => f.id)).toEqual(HAND_FELDER.map((f) => f.id));
    expect(e.handfelder.every((f) => f.wert === "")).toBe(true);
    expect(e.handfelder.map((f) => f.id)).toEqual(expect.arrayContaining(["notruf", "fahrdienstleiter", "ersteHilfe"]));
    expect(e.kopf.von).toBeNull();
    expect(codes(e)).toContain("schichtzeit_fehlt");
    expect(codes(e)).toContain("betra_fehlt");
    expect(e.unterweisung.zeilen.length).toBeGreaterThanOrEqual(10);
    expect(e.unterweisung.zeilen.map((z) => z.nr)).toEqual(e.unterweisung.zeilen.map((_, i) => i + 1));
    expect(e.unterweisung.zeilen.every((z) => z.name === "" && z.unterschrift === "")).toBe(true);
    // Les heures que la Schicht porte sont reprises telles quelles.
    expect(fiche(geprueft(neu()), schicht("2026-03-12", { von: "22:00", bis: "05:00" })).kopf).toMatchObject({ von: "22:00", bis: "05:00" });
    // Aucun numéro de téléphone nulle part dans la fiche.
    const hand = einweisungBloecke(e).find((b) => b.id === "hand");
    expect(hand.zeilen.every((z) => z.leer === true && z.wert === "" && !/\d/.test(z.label))).toBe(true);
  });

  it("les Hinweise acquittés du terrain ressortent, les autres non", () => {
    const d = geprueft(neu());
    const h = planVon(d, { haus: {} }).hinweise.find((x) => x.code === "la_annaeherung_pruefen");
    const mit = { ...d, quittiert: { [hinweisSchluessel(h)]: { bemerkung: "La geprüft, keine betroffen" } } };
    const e = fiche(mit, schicht("2026-03-12"));
    expect(e.quittierteHinweise).toHaveLength(1);
    expect(e.quittierteHinweise[0]).toMatchObject({ code: "la_annaeherung_pruefen", bemerkung: "La geprüft, keine betroffen" });
    expect(fiche(d, schicht("2026-03-12")).quittierteHinweise).toEqual([]);
  });

  it("chaque code d'alerte a sa phrase allemande", () => {
    const alle = [fiche(neu(), schicht("2026-03-23")), fiche(geprueft(neu()), schicht("2026-03-09")), fiche(neu(), schicht(null)), einweisungFuerSchicht(null, null, null, null)];
    for (const e of alle) for (const h of e.hinweise) {
      const t = EINWEISUNG_TEXT[h.code];
      expect(t, h.code).toBeTruthy();
      expect(typeof t === "function" ? t(h) : t, h.code).toMatch(/\S/);
    }
  });
});

describe("einweisung · le PDF", () => {
  it("une Schicht : PDF rechargeable, A4, deux pages au plus, gros corps", async () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-12"));
    const { bytes, seiten, jeEinweisung } = await einweisungSeiten(pdfLib, e, { firma: "Banc Sicherung GmbH" });
    const doc = await pdfLib.PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(seiten);
    expect(jeEinweisung).toEqual([seiten]);
    expect(seiten).toBeGreaterThanOrEqual(1);
    expect(seiten).toBeLessThanOrEqual(2);
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(595);
    expect(Math.round(height)).toBe(842);
    expect(EINWEISUNG_SCHRIFT.text).toBeGreaterThanOrEqual(12);
    expect(doc.getTitle()).toContain("XX9-26-00001");
  });

  it("toutes les Schichten : une fiche par Schicht, dans l'ordre des dates, même hors validité et non geprüft", async () => {
    const d = neu();
    const t = teile(d);
    const fiches = einweisungenFuerSchichten(d, t.plan, t.modell, [schicht("2026-03-23"), schicht("2026-03-10"), schicht("2026-03-12")], { haus: {} });
    expect(fiches.map((f) => f.kopf.datum)).toEqual(["2026-03-10", "2026-03-12", "2026-03-23"]);
    const { bytes, seiten, jeEinweisung } = await einweisungSeiten(pdfLib, fiches);
    expect(jeEinweisung).toHaveLength(3);
    expect(jeEinweisung.every((n) => n >= 1 && n <= 2)).toBe(true);
    expect((await pdfLib.PDFDocument.load(bytes)).getPageCount()).toBe(seiten);
  });

  it("un signe hors WinAnsi ne fait pas échouer la fiche", async () => {
    const e = fiche(geprueft(neu()), schicht("2026-03-12", { baustelle: "Łódź → Nord ✓" }));
    const { bytes } = await einweisungSeiten(pdfLib, e);
    expect((await pdfLib.PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(1);
  });

  it("umbrechen coupe aux mots", () => {
    expect(umbrechen("eins zwei drei", 9, (t) => t.length)).toEqual(["eins zwei", "drei"]);
  });
});

describe("einweisung · l'écran", () => {
  const html = (props) => renderToStaticMarkup(createElement(EinweisungAbschnitt, props));
  it("sans Schicht : le dit ; avec : aperçu, état et boutons", () => {
    const d = neu();
    const t = teile(d);
    expect(html({ dossier: d, ...t })).toContain("projektierung-einweisung-leer");
    const seite = html({ dossier: d, ...t, schichten: [schicht("2026-03-12"), schicht("2026-03-23", { imZeitraum: false })] });
    expect(seite).toContain("projektierung-einweisung-vorschau");
    expect(seite).toContain("projektierung-einweisung-achtung");
    expect(seite).toContain("projektierung-einweisung-pdf-alle");
    expect(seite).toContain("Entwurf, nicht geprüft");
    expect(html({})).toBe("");
  });
});
