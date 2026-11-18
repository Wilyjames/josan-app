// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DES AUTRES PROJEKTIERUNGEN
//
//  Tout ce qui se planifie en plus de l'ATWS et des Lf :
//  ① Gefahrenbereich et Sicherheitsraum (Anhang 1 de la DGUV Regel 101-024) ;
//  ② le plan de postes ; ③ les Absperrposten ; ④ la Feste Absperrung ;
//  ⑤ les signaux d'une voie fermée (Sh 2) ; ⑥ la caténaire ;
//  ⑦ tunnels, plus de 200 km/h, petits groupes, traversée ;
//  ⑧ l'ensemble, sur un plan lu ; ⑨ les feuilles, mesurées puis relues en PDF.
//  Plan inventé (siplaFixture.js) ; les nombres attendus sont ceux des textes
//  cités en tête de weitereProjektierungen.js.
// ============================================================
import { describe, it, expect } from "vitest";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { annaeherungsstrecke } from "../regeln.js";
import { SEITE } from "../blattPlan.js";
import {
  GEFAHRENBEREICH, PARAMETER_WEITERE, absperrposten, festeAbsperrungPlanung, gefahrenbereich, gleisabstandPruefung, gleisquerung,
  hochgeschwindigkeit, oberleitung, postenplan, raumPruefung, regelwerkWeitere, schutzabstand, selbstsicherung, sperrsignale,
  tunnelPruefung, versicherteZahl, wegZurArbeitsstelle, weitereVon,
} from "../weitereProjektierungen.js";
import { festeAbsperrungPlan, kopfVon, postenPlan, seitenVon, sperrsignalPlan, weiterePdf, weiterePlan } from "../blattWeitere.js";
import * as W from "../blattWeitereWortlaut.js";
import { schulfall } from "./siplaFixture.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const messen = (t, size) => String(t).length * size * 0.5;
const texte = (plan) => plan.elemente.filter((e) => e.t === "text").map((e) => e.text);
const alles = (mehr, optionen = {}) => {
  const modell = siplaModell(schulfall(mehr));
  const plan = planen(modell, optionen);
  return { modell, plan, weitere: weitereVon(modell, plan, optionen) };
};
const codes = (r) => r.hinweise.map((h) => (typeof h === "string" ? h : h.code));

/** Une feuille de planen() réduite à ce que le plan de postes lit : 600 m de chantier, 840 m de chaque côté. */
const BLATT = Object.freeze({
  blattArt: "postenplan", schutzgleise: ["Gleis A"], schutzgleisArt: "ngl", kmKlein: 12.4, kmGross: 13,
  links: { km: 12.4, beginnKm: 11.56, annaeherungsstreckeM: 840 }, rechts: { km: 13, beginnKm: 13.84, annaeherungsstreckeM: 840 },
});

async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
  const seiten = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    seiten.push({ breite: page.view[2], hoehe: page.view[3], texte: tc.items.map((i) => i.str).filter((s) => s.trim()) });
  }
  return seiten;
}

describe("① Gefahrenbereich et Sicherheitsraum", () => {
  it("le tableau de l'Anhang 1 est recopié case par case", () => {
    expect(GEFAHRENBEREICH.map((z) => [z.bisKmh, z.bM])).toEqual([[40, 1.85], [50, 2], [70, 2.1], [90, 2.2], [120, 2.3], [140, 2.4], [160, 2.5], [280, 3]]);
  });

  it("la vitesse monte à la colonne supérieure ; 1,85 m seulement pour 3 Versicherte au plus", () => {
    const b = (v, o) => gefahrenbereich(v, o).bM;
    expect([40, 50, 51, 70, 90, 110, 120, 121, 160, 161, 280].map((v) => b(v))).toEqual([2, 2, 2.1, 2.1, 2.2, 2.3, 2.3, 2.4, 2.5, 3, 3]);
    expect(b(40, { bisDreiVersicherte: true })).toBe(1.85);
    expect(b(41, { bisDreiVersicherte: true })).toBe(2);
  });

  it("sans vitesse ou au-delà de 280 km/h : une erreur, jamais un nombre", () => {
    expect(gefahrenbereich(null)).toEqual({ fehler: "geschwindigkeit_fehlt" });
    expect(gefahrenbereich(0)).toEqual({ fehler: "geschwindigkeit_fehlt" });
    expect(gefahrenbereich(281)).toEqual({ fehler: "geschwindigkeit_ueber_280" });
  });

  it("entraxe : moins de 0,8 m entre les deux Gefahrenbereiche, ce sont des Nachbargleise", () => {
    expect(gleisabstandPruefung(4, 100, 100)).toMatchObject({ zwischenraumM: -0.6, nachbargleise: true, aufenthaltZwischenGleisen: false });
    expect(gleisabstandPruefung(5.4, 120, 120)).toMatchObject({ zwischenraumM: 0.8, nachbargleise: false, aufenthaltZwischenGleisen: true });
    expect(gleisabstandPruefung(null, 100, 100)).toEqual({ fehler: "gleisabstand_fehlt" });
  });

  it("les valeurs de 2.9 se contrôlent seulement quand elles sont là", () => {
    const gleis = { art: "ngl", vArbeitKmh: 110 };
    const offen = raumPruefung(gleis);
    expect(offen).toMatchObject({ gefahrenbereichM: 2.3, hinweise: [] });
    expect(offen.seitlich).toEqual({ istM: null, sollM: 2.3, ok: null });
    expect(offen.sicherheitsraum).toMatchObject({ mindestabstandGleismitteM: 2.3, nebenGleisM: 0.5, zwischenGleisenM: 0.8, hoeheM: 2 });
    expect(raumPruefung(gleis, { seitlicherGleisbereichM: 2.3 }).seitlich.ok).toBe(true);
    expect(raumPruefung(gleis, { seitlicherGleisbereichM: 2.1 }).hinweise).toEqual(["seitlicher_gleisbereich_zu_klein"]);
  });

  it("Feste Absperrung « mit Reduzierung » : 0,2 m de moins ; Absperrposten : 2,50 m au moins", () => {
    const gleis = { art: "ngl", vArbeitKmh: 110, seitlicherGleisbereichM: 2.1 };
    expect(raumPruefung(gleis, { verfahren: "feste_absperrung", faMitReduzierung: true })).toMatchObject({ reduzierungM: 0.2, hinweise: [] });
    expect(raumPruefung(gleis, { verfahren: "feste_absperrung" }).hinweise).toEqual(["seitlicher_gleisbereich_zu_klein"]);
    const asp = raumPruefung({ ...gleis, seitlicherGleisbereichM: 2.4 }, { verfahren: "absperrposten" });
    expect(asp.seitlich.sollM).toBe(2.5);
    expect(asp.hinweise).toEqual(["absperrposten_gleisbereich_unter_2_50"]);
  });

  it("largeur de travail contre l'entraxe ; Sicherheitsraum plus près que 2,50 m sans exclusion des Lü", () => {
    const gleis = { art: "ngl", vArbeitKmh: 110 };
    const r = raumPruefung(gleis, { gleisabstandM: 4, arbeitsbreiteM: 1.9 });
    expect(r.arbeitsbreite).toEqual({ istM: 1.9, platzM: 1.7, ok: false });
    expect(r.hinweise).toEqual(["arbeitsbreite_im_gleisbereich"]);
    expect(raumPruefung(gleis, { sicherheitsraumAbstandM: 2.2 }).hinweise).toEqual(["sicherheitsraum_im_gefahrenbereich", "sicherheitsraum_unter_2_50_lue_pruefen"]);
    expect(raumPruefung(gleis, { sicherheitsraumAbstandM: 2.4 }).hinweise).toEqual(["sicherheitsraum_unter_2_50_lue_pruefen"]);
    expect(raumPruefung(gleis, { sicherheitsraumAbstandM: 2.4, lueAusgeschlossen: true }).hinweise).toEqual([]);
  });
});

describe("② le plan de postes", () => {
  it("sans distance de vue : un Außenposten de chaque côté, au Beginn der Annäherungsstrecke ; le nombre de Zwischenposten reste ouvert", () => {
    const r = postenplan(BLATT);
    expect(r.posten.filter((p) => p.funktion === "aussenposten").map((p) => [p.seite, p.km])).toEqual([["links", 11.56], ["rechts", 13.84]]);
    expect(r.anzahl).toEqual({ aussenposten: 2, zwischenposten: null, innenposten: 1, ueberwachungsposten: 0, gesamt: null });
    expect(r.hinweise).toEqual(["posten_sicht_fehlt", "posten_verbindung_fehlt"]);
    expect(r.posten.find((p) => p.funktion === "innenposten")).toMatchObject({ km: 12.7, seite: null });
  });

  it("le poste du chantier voit le Beginn der Annäherungsstrecke : pas d'Außenposten de ce côté", () => {
    const r = postenplan(BLATT, { sichtLinksM: 900, sichtRechtsM: 300, postenVerbindungM: 840 });
    expect(r.seiten.links).toMatchObject({ aussenposten: 0, zwischenposten: 0 });
    expect(r.seiten.rechts).toMatchObject({ aussenposten: 1, zwischenposten: 0 });
    expect(r.anzahl.gesamt).toBe(2);
    expect(r.hinweise).toEqual([]);
  });

  it("les Zwischenposten rétablissent la liaison : 840 m, liaison de 300 m → deux par côté, proposés à intervalles égaux", () => {
    const r = postenplan(BLATT, { sichtLinksM: 0, sichtRechtsM: 0, postenVerbindungM: 300 });
    expect(r.anzahl).toMatchObject({ aussenposten: 2, zwischenposten: 4, innenposten: 1, gesamt: 7 });
    expect(r.posten.filter((p) => p.funktion === "zwischenposten").map((p) => [p.seite, p.km, p.vorschlag]))
      .toEqual([["links", 11.84, true], ["links", 12.12, true], ["rechts", 13.56, true], ["rechts", 13.28, true]]);
    expect(r.hinweise).toEqual([]);
  });

  it("voie de travail non fermée : plus d'un Zwischenposten par sens, ou plus d'un Innenposten, la règle 5.3.1 ne tient plus", () => {
    const agl = { ...BLATT, schutzgleisArt: "agl" };
    expect(postenplan(agl, { sichtLinksM: 0, sichtRechtsM: 0, postenVerbindungM: 300 }).hinweise).toEqual(["zwischenposten_mehr_als_einer"]);
    const einer = postenplan(agl, { sichtLinksM: 0, sichtRechtsM: 0, postenVerbindungM: 420 });
    expect(einer.anzahl.zwischenposten).toBe(2);
    expect(einer.posten.filter((p) => p.funktion === "zwischenposten").map((p) => p.km)).toEqual([11.98, 13.42]);
    expect(einer.hinweise).toEqual([]);
    expect(postenplan(agl, { sichtLinksM: 900, sichtRechtsM: 900, innenpostenAnzahl: 2 }).hinweise).toEqual(["innenposten_mehr_als_einer"]);
    expect(postenplan(agl, { sichtLinksM: 900, sichtRechtsM: 900, arbeitsstelleLaengeM: 60 }).hinweise).toEqual(["innenposten_laenge_pruefen"]);
  });

  it("circulations d'un seul côté, Überwachungsposten saisis, chantier mobile, nuit", () => {
    const r = postenplan({ ...BLATT, wanderndeBaustelle: true }, { richtungen: "links", sichtLinksM: 0, postenVerbindungM: 840, ueberwachungspostenAnzahl: 2, nacht: true });
    expect(r.seiten.rechts).toEqual({ fahrten: false, aussenposten: 0, zwischenposten: 0 });
    expect(r.anzahl).toEqual({ aussenposten: 1, zwischenposten: 0, innenposten: 1, ueberwachungsposten: 2, gesamt: 4 });
    expect(r.hinweise).toEqual(["posten_wandern_mit", "postenkette_bei_dunkelheit_pruefen"]);
  });

  it("sans km ou sans Annäherungsstrecke, pas de plan inventé", () => {
    expect(postenplan({ links: {}, rechts: {} })).toEqual({ fehler: "km_fehlt" });
    expect(postenplan({ links: { km: 1, beginnKm: 0.5 }, rechts: { km: 2, beginnKm: 2.5 } })).toEqual({ fehler: "annaeherungsstrecke_fehlt" });
  });
});

describe("③ les Absperrposten", () => {
  it("en principe un Versicherter par Absperrposten", () => {
    expect(absperrposten({ vArbeitKmh: 100 }, { versicherte: 5 })).toMatchObject({ versicherte: 5, versicherteJePosten: 1, anzahl: 5, gleisbereichMinM: 2.5, hinweise: [] });
  });

  it("deux ou trois par poste : réglable jusqu'à 3, et à justifier en 3.7", () => {
    expect(absperrposten({ vArbeitKmh: 100 }, { versicherte: 5, absperrpostenVersicherteJePosten: 3 })).toMatchObject({ anzahl: 2, hinweise: ["absperrposten_zuordnung_begruenden"] });
    expect(regelwerkWeitere({ absperrpostenVersicherteJePosten: 4 }).verstoesse).toEqual([{ code: "parameter_ausserhalb_regel", parameter: "absperrpostenVersicherteJePosten", wert: 4 }]);
  });

  it("au-delà de 160 km/h, voie de travail non fermée, Gleisbereich sous 2,50 m : trois alertes", () => {
    expect(absperrposten({ vArbeitKmh: 170 }, { versicherte: 1, aglGesperrt: false, seitlicherGleisbereichM: 2.3 }).hinweise)
      .toEqual(["absperrposten_ueber_160", "absperrposten_agl_nicht_gesperrt", "absperrposten_gleisbereich_unter_2_50"]);
  });

  it("l'effectif ne se devine pas dans un texte libre", () => {
    expect(versicherteZahl("2")).toBe(2);
    expect(versicherteZahl("2 Ma / 1 Trupp")).toBeNull();
    expect(absperrposten({ vArbeitKmh: 100 }, { versicherte: "2 Ma / 1 Trupp" })).toEqual({ fehler: "versicherte_fehlen" });
  });
});

describe("④ la Feste Absperrung", () => {
  const gleis = (v) => ({ kmVon: "12,400", kmBis: "13,000", vArbeitKmh: v });

  it("jusqu'à 120 km/h : au bord du Gefahrenbereich, 0,2 m de moins avec « mit Reduzierung », jamais sous 1,90 m", () => {
    expect(festeAbsperrungPlanung(gleis(110), { faMitReduzierung: true })).toMatchObject({ einsatzfall: "regelfall", gefahrenbereichM: 2.3, reduzierungM: 0.2, abstandRegelM: 2.1 });
    expect(festeAbsperrungPlanung(gleis(110), { faMitReduzierung: false })).toMatchObject({ reduzierungM: 0, abstandRegelM: 2.3 });
    expect(festeAbsperrungPlanung(gleis(70), { faMitReduzierung: true }).abstandRegelM).toBe(1.9);
    expect(festeAbsperrungPlanung(gleis(50), { faMitReduzierung: true }).abstandRegelM).toBe(1.9);
    expect(festeAbsperrungPlanung(gleis(110)).hinweise).toContain("fa_reduzierung_angabe_fehlt");
  });

  it("de 121 à 160 km/h : sur le bord du Gefahrenbereich, sans réduction ; au-delà : non admise", () => {
    expect(festeAbsperrungPlanung(gleis(140), { faMitReduzierung: true })).toMatchObject({ einsatzfall: "ueber_120", reduzierungM: 0, abstandRegelM: 2.4 });
    expect(festeAbsperrungPlanung(gleis(170)).einsatzfall).toBe("nicht_zulaessig");
  });

  it("un Holm ne dépasse pas 3,20 m : le nombre de champs a un minimum, même sans système", () => {
    const r = festeAbsperrungPlanung(gleis(110), { faMitReduzierung: true });
    expect(r).toMatchObject({ laengeM: 600, gesamtM: 600, elemente: null, felderMin: 188, holmMaxM: 3.2 });
    expect(r.hinweise).toEqual(["fa_element_fehlt"]);
    expect(festeAbsperrungPlanung(gleis(110), { faMitReduzierung: true, faElementLaengeM: 4 }).hinweise).toEqual(["fa_holm_ueber_3_20"]);
    expect(festeAbsperrungPlanung(gleis(110), { faMitReduzierung: true, faElementLaengeM: 3 })).toMatchObject({ elemente: 200, pfosten: 201, hinweise: [] });
  });

  it("distance choisie : sous 1,90 m refusée ; plus près que le bord seulement avec ATWS", () => {
    const o = { faMitReduzierung: false, faElementLaengeM: 3 };
    expect(festeAbsperrungPlanung(gleis(110), { ...o, faAbstandGleismitteM: 1.8 }).hinweise).toEqual(["fa_abstand_unter_1_90", "fa_dichter_als_gefahrenbereich"]);
    expect(festeAbsperrungPlanung(gleis(110), { ...o, faAbstandGleismitteM: 2 })).toMatchObject({ dichterAlsGefahrenbereich: true, hinweise: ["fa_dichter_als_gefahrenbereich"] });
    expect(festeAbsperrungPlanung(gleis(110), { ...o, faAbstandGleismitteM: 2, verfahren: "feste_absperrung_atws" }).hinweise).toEqual([]);
    expect(festeAbsperrungPlanung(gleis(110), { ...o, faAbstandGleismitteM: 2.3 })).toMatchObject({ dichterAlsGefahrenbereich: false, hinweise: [] });
  });

  it("moins de trois champs, Gleisbaumaschine à moins de 5 m d'entraxe, ouvertures", () => {
    const kurz = { kmVon: "12,400", kmBis: "12,406", vArbeitKmh: 100 };
    expect(festeAbsperrungPlanung(kurz, { faMitReduzierung: true, faElementLaengeM: 3 })).toMatchObject({ elemente: 2, hinweise: ["fa_unter_drei_feldern"] });
    const o = { faMitReduzierung: true, faElementLaengeM: 3 };
    expect(festeAbsperrungPlanung(gleis(100), { ...o, gbm: true, gleisabstandM: 4.5 }).hinweise).toEqual(["fa_gbm_gleisabstand_unter_5"]);
    const mit = festeAbsperrungPlanung(gleis(100), { ...o, faOeffnungen: [{ km: "12,700", breiteM: 1.2 }, { km: 14 }, {}] });
    expect(mit.oeffnungen).toEqual([{ km: 12.7, breiteM: 1.2, innerhalb: true }, { km: 14, breiteM: null, innerhalb: false }]);
    expect(mit.hinweise).toEqual(["fa_oeffnung_ausserhalb", "fa_oeffnung_km_fehlt", "fa_oeffnung_sichern"]);
  });

  it("sans km ou sans vitesse : une erreur", () => {
    expect(festeAbsperrungPlanung({ vArbeitKmh: 100 })).toEqual({ fehler: "km_fehlt" });
    expect(festeAbsperrungPlanung({ kmVon: 1, kmBis: 2 })).toEqual({ fehler: "geschwindigkeit_fehlt" });
  });
});

describe("⑤ les signaux d'une voie fermée (Sh 2)", () => {
  const gleis = { kmVon: "13,000", kmBis: "12,400" };

  it("pleine voie : une Wärterhaltscheibe à chaque bout, 50 m avant le point à protéger", () => {
    const r = sperrsignale(gleis, { ort: "freie_strecke" });
    expect(r.signale.map((s) => [s.signal, s.ende, s.grenzeKm, s.km, s.abstandIstM])).toEqual([["Sh 2", "klein", 12.4, 12.35, 50], ["Sh 2", "gross", 13, 13.05, 50]]);
    expect(r.hinweise).toEqual(["sh2_aufstellung_nach_betra", "sh2_sperrgrenzen_aus_betra"]);
    expect(PARAMETER_WEITERE.sh2SicherheitsabstandM).toMatchObject({ wert: 50, min: 50 });
  });

  it("les limites de la Betra passent avant le km du SiPla ; la distance se règle vers le haut seulement", () => {
    const r = sperrsignale(gleis, { ort: "freie_strecke", sperrKmVon: 12, sperrKmBis: 14, sh2SicherheitsabstandM: 100 });
    expect(r.signale.map((s) => s.km)).toEqual([11.9, 14.1]);
    expect(r.hinweise).toEqual(["sh2_aufstellung_nach_betra"]);
    expect(regelwerkWeitere({ sh2SicherheitsabstandM: 30 }).verstoesse).toHaveLength(1);
  });

  it("tunnel : la Wärterhaltscheibe sort du tunnel, du côté d'où vient la circulation", () => {
    const r = sperrsignale(gleis, { ort: "freie_strecke", tunnel: { kmVon: 13.02, kmBis: 13.5 } });
    expect(r.signale[1]).toMatchObject({ km: 13.5, vorPortal: true, abstandIstM: 500 });
    expect(r.signale[0]).toMatchObject({ km: 12.35, vorPortal: false });
    expect(r.hinweise).toContain("sh2_ausserhalb_tunnel");
  });

  it("en gare, aucune distance n'est fixée : le signal est à la limite, et l'alerte renvoie à la Betra", () => {
    const r = sperrsignale(gleis, { ort: "bahnhof" });
    expect(r.signale.map((s) => [s.km, s.sicherheitsabstandM])).toEqual([[12.4, null], [13, null]]);
    expect(r.hinweise).toContain("sh2_bahnhof_grenze_festlegen");
  });

  it("sans lieu ou sans km : une erreur", () => {
    expect(sperrsignale(gleis, {})).toEqual({ fehler: "ort_fehlt" });
    expect(sperrsignale({}, { ort: "bahnhof" })).toEqual({ fehler: "sh2_km_fehlt" });
  });

  it("une voie fermée sans km (en gare, bornée par des signaux) ne bloque pas le dossier : la Betra place les Sh 2", async () => {
    // Vu dans un plan réel : quatre voies voisines fermées le long des quais, sans aucun km dans 2.2.
    expect(sperrsignale({ kmVon: null, kmBis: null }, { ort: "bahnhof" }).fehler).toBe("sh2_km_fehlt");
    const { hinweisArt, HINWEIS_ART } = await import("../dossier.js");
    const { hinweisText } = await import("../hinweisText.js");
    expect(hinweisArt("sh2_km_fehlt")).toBe(HINWEIS_ART.ZU_QUITTIEREN);
    expect(hinweisText({ code: "sh2_km_fehlt" })).toMatch(/Betra/);
  });
});

describe("⑥ la caténaire", () => {
  it("Schutzabstand selon la tension nominale (3.3.27)", () => {
    expect(schutzabstand(1)).toEqual({ abstandM: 1, maschineGeerdetBegrenztM: 0.3 });
    expect(schutzabstand(15)).toEqual({ abstandM: 1.5, maschineGeerdetBegrenztM: 0.3 });
    expect(schutzabstand(25)).toEqual({ abstandM: 1.5, maschineGeerdetBegrenztM: 0.5 });
    expect(schutzabstand(110)).toEqual({ abstandM: 2, maschineGeerdetBegrenztM: null });
    expect(schutzabstand(220)).toEqual({ fehler: "nennspannung_ueber_110" });
  });

  it("sous tension : le Schutzabstand, et rien d'autre", () => {
    expect(oberleitung({ kmVon: 12.4, kmBis: 13 })).toMatchObject({ ausgeschaltet: false, nennspannungKV: 15, schutzabstandM: 1.5, signale: [], hinweise: ["oberleitung_unter_spannung"] });
  });

  it("section coupée : El 6 proposé aux deux bouts, aucune terre proposée", () => {
    const r = oberleitung({ kmVon: 12.4, kmBis: 13 }, { ausgeschaltet: true, schaltKmVon: 12.2, schaltKmBis: 13.3 });
    expect(r.signale).toEqual([{ signal: "El 6", km: 12.2, vorschlag: true }, { signal: "El 6", km: 13.3, vorschlag: true }]);
    expect(r).toMatchObject({ laengeM: 1100, erdungen: [], erdungsgarniturenAnzahl: null });
    expect(r.hinweise).toEqual(["el6_standort_nach_betra", "bahnerdung_angaben_fehlen"]);
  });

  it("ce qui est saisi est repris ; chantier ou terre hors de la section coupée : alerte", () => {
    const r = oberleitung({ kmVon: 12.4, kmBis: 13.4 }, { ausgeschaltet: true, schaltKmVon: 12.2, schaltKmBis: 13.3, el6: ["12,150", 13.35], erdungen: [12.3, 13.5] });
    expect(r.signale.map((s) => [s.km, s.vorschlag])).toEqual([[12.15, false], [13.35, false]]);
    expect(r.erdungen).toEqual([{ km: 12.3, innerhalb: true }, { km: 13.5, innerhalb: false }]);
    expect(r.erdungsgarniturenAnzahl).toBe(2);
    expect(r.hinweise).toEqual(["arbeitsstelle_ausserhalb_schaltabschnitt", "erdung_ausserhalb_schaltabschnitt"]);
    expect(oberleitung(null, { ausgeschaltet: true })).toEqual({ fehler: "schaltabschnitt_fehlt" });
  });
});

describe("⑦ tunnels, plus de 200 km/h, petits groupes, traversée", () => {
  const gleise = [
    { art: "agl", kmVon: 12.4, kmBis: 13, vZulKmh: 160, vArbeitKmh: 0 },
    { art: "ngl", kmVon: 12.4, kmBis: 13, vZulKmh: 160, vArbeitKmh: 140 },
  ];

  it("tunnel sans niches : voie de travail fermée et 120 km/h au plus à côté", () => {
    const r = tunnelPruefung(gleise, { tunnel: { kmVon: 12.8, kmBis: 14, nischen: false }, aglGesperrt: false });
    expect(r).toMatchObject({ betroffen: true, schnellfahrstrecke: false, vNglKmh: 140 });
    expect(r.hinweise).toEqual(["tunnel_ohne_nischen_agl_sperren", "tunnel_ohne_nischen_ngl_ueber_120", "sh2_ausserhalb_tunnel"]);
    expect(tunnelPruefung(gleise, { tunnel: { kmVon: 12.8, kmBis: 14 }, aglGesperrt: true }).hinweise).toEqual(["tunnel_nischen_angabe_fehlt", "sh2_ausserhalb_tunnel"]);
  });

  it("tunnel hors du chantier : non concerné ; sans km : une erreur", () => {
    expect(tunnelPruefung(gleise, { tunnel: { kmVon: 20, kmBis: 21, nischen: true } })).toMatchObject({ betroffen: false, hinweise: [] });
    expect(tunnelPruefung(gleise, {})).toEqual({ fehler: "tunnel_km_fehlt" });
  });

  it("tunnel d'une ligne à plus de 200 km/h : 160 km/h au plus à côté, travail interrompu au-dessus de 120", () => {
    const sfs = [{ ...gleise[0], vZulKmh: 250 }, { ...gleise[1], vZulKmh: 250, vArbeitKmh: 200 }];
    const r = tunnelPruefung(sfs, { tunnel: { kmVon: 12, kmBis: 14, nischen: true }, aglGesperrt: true });
    expect(r).toMatchObject({ schnellfahrstrecke: true, arbeitsunterbrechung: true });
    expect(r.hinweise).toEqual(["tunnel_sfs_ngl_ueber_160", "sh2_ausserhalb_tunnel"]);
  });

  it("plus de 200 km/h hors tunnel : voie de travail fermée, Gleisbereich voisin balisé, travail interrompu", () => {
    expect(hochgeschwindigkeit(gleise)).toMatchObject({ betroffen: false, hinweise: [] });
    const sfs = [{ ...gleise[0], vZulKmh: 250 }, { ...gleise[1], vZulKmh: 250, vArbeitKmh: 230 }];
    expect(hochgeschwindigkeit(sfs, { aglGesperrt: false }).hinweise).toEqual(["agl_ueber_200_sperren", "ngl_gleisbereich_kennzeichnen", "ngl_ueber_160_arbeit_unterbrechen"]);
    expect(hochgeschwindigkeit([sfs[0], { ...sfs[1], vArbeitKmh: 160 }], { aglGesperrt: true })).toMatchObject({ vMaxKmh: 250, vNglKmh: 160, hinweise: ["ngl_gleisbereich_kennzeichnen"] });
  });

  it("jusqu'à 3 Versicherte : Frist de 20 s au moins, Räumzeit de 5 s au plus, 200 km/h au plus, vue jusqu'au Beginn der Annäherungsstrecke", () => {
    const r = selbstsicherung({ versicherte: 3, vKmh: 160, raeumzeitS: 5, sichtweiteM: 1500 });
    expect(r).toMatchObject({ fristS: 30, zuschlagS: 25, annaeherungsstreckeM: annaeherungsstrecke(160, 30).meter, gefahrenbereichM: 2.5, hinweise: [] });
    expect(selbstsicherung({ versicherte: 3, vKmh: 160, raeumzeitS: 5, sichtweiteM: 1500 }, { sicherheitszuschlagS: 10 }).fristS).toBe(20);
    expect(selbstsicherung({ versicherte: 4, vKmh: 210, raeumzeitS: 10 }).hinweise)
      .toEqual(["kleingruppe_mehr_als_drei", "kleingruppe_raeumzeit_ueber_5", "kleingruppe_ueber_200", "sichtweite_fehlt"]);
    expect(selbstsicherung({ versicherte: 2, vKmh: 40, raeumzeitS: 0, sichtweiteM: 100 })).toMatchObject({ gefahrenbereichM: 1.85, hinweise: ["sichtweite_reicht_nicht"] });
    expect(selbstsicherung({ vKmh: 100, raeumzeitS: 5 })).toEqual({ fehler: "versicherte_fehlen" });
  });

  it("traverser une voie : il faut voir sur l'Annäherungsstrecke de 20 s", () => {
    expect(gleisquerung({ vKmh: 160, sichtweiteM: 900 })).toMatchObject({ fristS: 20, sichtweiteErforderlichM: 890, abstandStehendeFahrzeugeM: 2, hinweise: [] });
    expect(gleisquerung({ vKmh: 160, sichtweiteM: 500 }).hinweise).toEqual(["sichtweite_reicht_nicht"]);
    expect(gleisquerung({ vKmh: 160 }).hinweise).toEqual(["sichtweite_fehlt"]);
    expect(gleisquerung({})).toEqual({ fehler: "geschwindigkeit_fehlt" });
  });

  it("le chemin de 2.11 : une traversée prévue rappelle la Frist de 20 s", () => {
    expect(wegZurArbeitsstelle({ texte: { "2.11": "Gleise sind zum Überqueren zu sperren." } })).toMatchObject({ querung: true, hinweise: ["weg_gleisquerung_frist_20"] });
    expect(wegZurArbeitsstelle({ texte: { "2.11": "Es sind die vorhandenen Randwege zu nutzen." } })).toMatchObject({ querung: false, hinweise: [] });
    expect(wegZurArbeitsstelle({ texte: { "2.11": "entfällt" } })).toEqual({ vorgabe: null, querung: false, hinweise: [] });
  });
});

describe("⑧ l'ensemble, sur un plan lu", () => {
  it("cas d'école (Handschalter à 110 km/h, deux voies fermées) : signaux des voies fermées, contrôle de la voie circulée", () => {
    const { weitere } = alles();
    expect(weitere.anwendbar).toEqual(["sperrsignale", "raum", "weg"]);
    expect(weitere.aglGesperrt).toBe(true);
    expect(weitere.versicherte).toBe(2);
    expect(weitere.sperrsignale.map((s) => [s.gleis, s.signale.map((x) => x.km)])).toEqual([["agl1", [12.35, 13.05]], ["ngl2", [12.35, 13.05]]]);
    expect(weitere.raum.map((r) => [r.gleis, r.gefahrenbereichM])).toEqual([["ngl1", 2.3]]);
    expect(weitere.postenplaene).toEqual([]);
    expect(weitere.hochgeschwindigkeit.betroffen).toBe(false);
  });

  it("Feste Absperrung cochée : la pose sort avec la longueur ; l'alerte déjà levée par planen() n'est pas doublée", () => {
    const { plan, weitere } = alles({ ngl1: { massnahme: 2 } }, { gleisWerte: { ngl1: { faMitReduzierung: true, seitlicherGleisbereichM: 2.1 } } });
    expect(weitere.anwendbar).toContain("feste_absperrung");
    expect(weitere.festeAbsperrungen[0]).toMatchObject({ gleis: "ngl1", laengeM: 600, einsatzfall: "regelfall", abstandRegelM: 2.1, felderMin: 188 });
    expect(plan.hinweise.map((h) => h.code)).toContain("fa_element_fehlt");
    expect(codes(weitere).filter((c) => c === "fa_element_fehlt")).toEqual([]);
    expect(weitere.raum[0].seitlich).toEqual({ istM: 2.1, sollM: 2.1, ok: true });
  });

  it("Absperrposten cochés : un poste par Versicherter lu dans l'Abschnitt 1", () => {
    const { weitere } = alles({ ngl1: { massnahme: 8 } });
    expect(weitere.absperrposten).toHaveLength(1);
    expect(weitere.absperrposten[0]).toMatchObject({ gleis: "ngl1", versicherte: 2, anzahl: 2, hinweise: [] });
    expect(weitere.raum[0].seitlich.sollM).toBe(2.5);
  });

  it("Sicherungsposten cochés (voie voisine) : le plan de postes sort de la feuille de planen()", () => {
    const { plan, weitere } = alles({ ngl1: { massnahme: 0, sicherungsposten: true } }, { posten: { sichtLinksM: 200, sichtRechtsM: 200 }, postenVerbindungM: 500 });
    expect(plan.blaetter.map((b) => b.blattArt)).toEqual(["postenplan"]);
    expect(weitere.anwendbar).toContain("postenplan");
    const pp = weitere.postenplaene[0];
    expect(pp.anzahl).toEqual({ aussenposten: 2, zwischenposten: 2, innenposten: 1, ueberwachungsposten: 0, gesamt: 5 });
    expect(pp.posten.filter((p) => p.funktion === "aussenposten").map((p) => p.km)).toEqual([plan.blaetter[0].links.beginnKm, plan.blaetter[0].rechts.beginnKm]);
    expect(pp.nichtGesperrtesAgl).toBe(false);
  });

  it("Sicherungsposten dans une voie de travail non fermée : deux Zwischenposten par sens sont signalés", () => {
    const { weitere } = alles({
      agl: { massnahme: 7 }, abschnitt1: { raeumzeit: "15 s" },
      tabellen: { v: { agl1: 100, ngl1: 110, ngl2: 0 }, fahrten: { agl1: "Ja, aus beiden", ngl1: "Ja, aus beiden", ngl2: "Nein" } },
    }, { posten: { sichtLinksM: 0, sichtRechtsM: 0 }, postenVerbindungM: 400 });
    expect(weitere.aglGesperrt).toBe(false);
    const pp = weitere.postenplaene.find((p) => p.blatt.schutzgleisArt === "agl");
    expect(pp.nichtGesperrtesAgl).toBe(true);
    expect(pp.hinweise).toContain("zwischenposten_mehr_als_einer");
    expect(codes(weitere)).toContain("zwischenposten_mehr_als_einer");
  });

  it("caténaire et tunnel saisis sur le dossier ; un réglage hors règle sort en alerte", () => {
    const { weitere } = alles({}, {
      oberleitung: { ausgeschaltet: true, schaltKmVon: 12, schaltKmBis: 13.5 }, tunnel: { kmVon: 12.9, kmBis: 13.6, nischen: true },
      faHolmMaxM: 5,
    });
    expect(weitere.anwendbar).toEqual(["sperrsignale", "oberleitung", "raum", "tunnel", "weg"]);
    expect(weitere.oberleitung.signale.map((s) => s.km)).toEqual([12, 13.5]);
    expect(weitere.sperrsignale[0].signale[1]).toMatchObject({ km: 13.6, vorPortal: true });
    expect(weitere.hinweise).toContainEqual({ code: "parameter_ausserhalb_regel", name: "faHolmMaxM", typ: "regelwerk" });
    expect(weitere.regelwerk.werte.faHolmMaxM).toBe(3.2);
  });

  it("chaque paramètre neuf porte sa source ; sans source publique, pas de valeur par défaut", () => {
    for (const p of Object.values(PARAMETER_WEITERE)) expect(typeof p.quelle === "string" && p.quelle.length > 10).toBe(true);
    expect(PARAMETER_WEITERE.postenVerbindungM.wert).toBeNull();
    expect(PARAMETER_WEITERE.erdungsgarniturenAnzahl.wert).toBeNull();
  });
});

describe("⑨ les feuilles", () => {
  const optionen = { gleisWerte: { ngl1: { faMitReduzierung: true } }, faElementLaengeM: 3, faUeberstandM: 6, faOeffnungen: [{ km: 12.7 }] };

  it("Feste Absperrung : longueur, km, quantités, distance à l'axe, exigences avec leur source", () => {
    const { modell, weitere } = alles({ ngl1: { massnahme: 2 } }, optionen);
    const plan = festeAbsperrungPlan(weitere.festeAbsperrungen[0], kopfVon(modell, "9999-2"), messen);
    const t = texte(plan);
    for (const attendu of [`${W.FA_TITEL} XX9-26-00001`, W.ENTWURF, "12,394", "13,006", "600 m", "6 m", "612 m", "204", "205", "110 km/h", "2,30 m", "0,20 m", "2,10 m",
      W.FA_EINSATZ_REGELFALL, "km 12,700", W.FA_OEFFNUNG, "09.03.2026  08:00", "20.03.2026  17:00", "9999-2"]) expect(t).toContain(attendu);
    expect(t.some((x) => x.startsWith("Höhe mindestens 0,75 m"))).toBe(true);
    expect(t.some((x) => x.includes("3,20 m"))).toBe(true);
  });

  it("plan de postes : chaque poste sur le schéma avec son sigle, et dans le tableau avec sa fonction et son km", () => {
    const { modell, weitere } = alles({ ngl1: { massnahme: 0, sicherungsposten: true } }, { posten: { sichtLinksM: 0, sichtRechtsM: 0, ueberwachungspostenAnzahl: 1 }, postenVerbindungM: 500 });
    const seiten = seitenVon(modell, weitere);
    expect(seiten.map((s) => s.art)).toEqual(["postenplan", "sperrsignale", "sperrsignale"]);
    const plan = weiterePlan(seiten[0], messen, { nr: 1, von: 3 });
    const t = texte(plan);
    expect(t[0]).toBe(`${W.POSTEN_TITEL} XX9-26-00001 · Blatt 1 von 3`);
    for (const attendu of [W.KUERZEL_AUSSEN, W.KUERZEL_ZWISCHEN, W.KUERZEL_INNEN, W.KUERZEL_UEBERWACHUNG, W.POSTEN_AUSSEN, W.POSTEN_ZWISCHEN, W.POSTEN_INNEN,
      W.POSTEN_UEBERWACHUNG, "11,560", "13,840", "12,700", "840 m", W.VORSCHLAG, "500 m"]) expect(t).toContain(attendu);
    expect(t.filter((x) => x === W.KUERZEL_AUSSEN)).toHaveLength(2);
    expect(plan.ueberlaeufe).toEqual([]);
  });

  it("signaux : Sh 2 aux deux bouts, El 6 et terres de la section coupée", () => {
    const { modell, weitere } = alles({}, { oberleitung: { ausgeschaltet: true, schaltKmVon: 12.2, schaltKmBis: 13.3, erdungen: [12.3, 13.2] } });
    const seite = seitenVon(modell, weitere)[0];
    const t = texte(sperrsignalPlan(seite.daten, seite.kopf, messen));
    for (const attendu of [W.SIGNAL_SH2, W.SIGNAL_EL6, W.KUERZEL_ERDUNG, "12,350", "13,050", "12,400", "13,000", "50 m", "12,200", "13,300", "12,300", W.SIGNAL_ENDE_KLEIN, W.SIGNAL_ENDE_GROSS]) expect(t).toContain(attendu);
    expect(t.filter((x) => x === W.SIGNAL_SH2)).toHaveLength(4);
  });

  it("dossier contrôlé : plus de mention ENTWURF ; les noms saisis sont écrits, la signature jamais", () => {
    const { modell, weitere } = alles();
    const seite = seitenVon(modell, weitere)[0];
    const plan = weiterePlan(seite, messen, { status: "geprueft", planer: { firma: "Banc GmbH", name: "A. Planer", datum: "05.03.2026" }, pruefer: { firma: "Banc GmbH", name: "B. Pruefer", datum: "06.03.2026" } });
    const t = texte(plan);
    expect(t).not.toContain(W.ENTWURF);
    expect(t).toEqual(expect.arrayContaining(["A. Planer", "B. Pruefer", "05.03.2026", "06.03.2026", W.ROLLE_SICHERUNGSAUFSICHT]));
    expect(t.filter((x) => x === W.SPALTE_UNTERSCHRIFT)).toHaveLength(1);
    expect(texte(weiterePlan(seite, messen))).toContain(W.ENTWURF);
  });

  it("un lieu trop long pour une ligne passe sur deux lignes, en entier, dans sa case — rien de coupé ni de signalé", () => {
    // 18.11.2026, test sur les plans du propriétaire : le lieu d'un plan sur deux lignes VzG (« Freie Strecke · <ligne 1>, <ligne 2> (*) »)
    // était coupé avec « … » sur la feuille des signaux, renvoi « (*) » compris ; la feuille principale le repliait déjà.
    const { modell, weitere } = alles();
    const ort = "Freie Strecke · 9999-1 / VzG-Strecke: Musterstadt-Beispielheim - Beispieldorf, 9999-2 / VzG-Strecke: Beispieldorf - Musterstadt-Beispielheim (*)";
    const seite = seitenVon(modell, weitere)[0];
    const plan = sperrsignalPlan(seite.daten, { ...seite.kopf, auftragsort: ort }, messen);
    expect(plan.ueberlaeufe.map((u) => u.feld)).not.toContain("auftragsort");
    const zeilen = plan.elemente.filter((e) => e.t === "text" && ort.includes(e.text) && e.text.length > 20);
    expect(zeilen).toHaveLength(2);
    expect(zeilen.map((e) => e.text).join(" ")).toBe(ort);
    expect(zeilen.some((e) => e.text.endsWith("…"))).toBe(false);
    // Les deux lignes restent dans la case (y 69 → 84), chacune dans sa largeur (282 − 5).
    for (const e of zeilen) { expect(e.y).toBeGreaterThan(69); expect(e.y).toBeLessThanOrEqual(84); expect(messen(e.text, e.size)).toBeLessThanOrEqual(277); }
    expect(zeilen[1].y).toBeGreaterThan(zeilen[0].y);
  });

  it("un nom de voie trop long est coupé et signalé ; trop de postes pour le tableau aussi", () => {
    const { modell, weitere } = alles();
    // 18.11.2026 : assez long pour ne tenir ni sur une ligne ni sur deux (deux lignes passent désormais en entier, voir le banc précédent).
    const lang = "9999-1 / VzG-Strecke: ".concat("Musterstadt - Beispielheim ".repeat(30));
    const seite = seitenVon(modell, weitere)[0];
    const plan = sperrsignalPlan(seite.daten, { ...seite.kopf, gleis: lang }, messen);
    expect(plan.ueberlaeufe.map((u) => u.feld)).toContain("gleis");
    expect(texte(plan).some((x) => x.startsWith("9999-1 / VzG") && x.endsWith("…"))).toBe(true);
    const viele = postenplan(BLATT, { sichtLinksM: 0, sichtRechtsM: 0, postenVerbindungM: 10 });
    const voll = postenPlan({ ...viele, blatt: BLATT }, {}, messen);
    expect(voll.ueberlaeufe.map((u) => u.feld)).toEqual(expect.arrayContaining(["posten", "schema_symbol"]));
  });

  it("plan à km décroissants : le grand km est à gauche du schéma", () => {
    const { modell, weitere } = alles();
    const seite = seitenVon(modell, weitere)[0];
    const x = (plan, wert) => plan.elemente.find((e) => e.t === "text" && e.text === wert).x;
    const auf = weiterePlan(seite, messen);
    const ab = weiterePlan(seite, messen, { planKmAbsteigend: true });
    expect(x(auf, "12,350")).toBeLessThan(x(auf, "13,050"));
    expect(x(ab, "12,350")).toBeGreaterThan(x(ab, "13,050"));
  });

  it("sans km, pas de schéma inventé ; type de feuille inconnu : une erreur", () => {
    const leer = postenPlan({ blatt: { links: {}, rechts: {} }, posten: [], anzahl: {} }, {}, messen);
    expect(texte(leer)).toContain(W.SCHEMA_FEHLT);
    expect(weiterePlan({ art: "anders" }, messen)).toEqual({ fehler: "blattart_unbekannt" });
  });

  it("le PDF relu par pdf.js : A4 paysage, une page par feuille, les valeurs du calcul, aucun débordement", async () => {
    const { modell, weitere } = alles({ ngl1: { massnahme: 2 } }, optionen);
    const posten = alles({ ngl1: { massnahme: 0, sicherungsposten: true } }, { posten: { sichtLinksM: 0, sichtRechtsM: 0 }, postenVerbindungM: 500 });
    const seiten = [...seitenVon(modell, weitere), ...seitenVon(posten.modell, posten.weitere).filter((s) => s.art === "postenplan")];
    expect(seiten.map((s) => s.art)).toEqual(["feste_absperrung", "sperrsignale", "sperrsignale", "postenplan"]);
    const { bytes, ueberlaeufe } = await weiterePdf(pdfLib, seiten, { status: "entwurf" });
    expect(ueberlaeufe).toEqual([]);
    const gelesen = await pdfText(bytes);
    expect(gelesen).toHaveLength(4);
    for (const s of gelesen) expect([s.breite, s.hoehe]).toEqual([SEITE.breite, SEITE.hoehe]);
    for (const attendu of ["612 m", "204", "2,10 m", "12,394", "13,006", W.FA_ANFORDERUNGEN_TITEL, W.ENTWURF, W.ROLLE_PRUEFER]) expect(gelesen[0].texte).toContain(attendu);
    for (const attendu of [W.SIGNAL_SH2, "12,350", "13,050", "50 m"]) expect(gelesen[1].texte).toContain(attendu);
    for (const attendu of [W.KUERZEL_AUSSEN, W.KUERZEL_ZWISCHEN, W.KUERZEL_INNEN, "11,560", "13,840", "840 m"]) expect(gelesen[3].texte).toContain(attendu);
  }, 30000);
});
