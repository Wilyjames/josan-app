// ============================================================
//  PROJEKTIERUNG · FABRIQUE DE PLANS INVENTÉS (bancs de scénarios)
//
//  Rien ici ne vient d'un plan réel : lieux, numéros et km sont inventés.
//  `planMit(…)` rend un `modell` de la forme exacte de siplaModell.js (voir
//  siplaFixture.js, dont le cas d'école sert de patron), sans passer par le
//  lecteur de PDF : chaque voie, vitesse, km et mesure se règle d'un mot.
//
//  `rechnen(…)` fait le chemin entier d'un dossier : dossierAnlegen →
//  optionSetzen → planVon. Les bancs ne calculent jamais autrement.
// ============================================================
import { dossierAnlegen, optionSetzen, planVon } from "../dossier.js";

export const PLANER = Object.freeze({ id: "u-planer", name: "Planerin Banc" });
export const ZEIT = "2026-03-02T08:00:00.000Z";

/** Une voie de travail. Par défaut fermée (mesure 1), sans circulation. */
export function agl({ nr = 1, name, km = [12.4, 13], massnahme = 1, unter = {}, v = 0, vZul = 120, fahrten, raeumzeitS, mehr = {} } = {}) {
  const g = {
    art: "agl", nr, name: name === undefined ? `9999-${nr}, von Musterstadt nach Beispielheim` : name,
    kmVon: km ? km[0] : null, kmBis: km ? km[1] : null,
    kmText: km ? `von km ${km[0]} bis km ${km[1]}` : "",
    massnahme, angekreuzt: massnahme == null ? [] : [massnahme], unter,
    vZulKmh: vZul, vArbeitKmh: v, fahrten: fahrten === undefined ? Boolean(v) : fahrten,
    ...mehr,
  };
  if (raeumzeitS != null) g.raeumzeitS = raeumzeitS;
  return g;
}

/** Une voie voisine. Par défaut : mesure 5 (Sicherungsposten mit Handschalter), 110 km/h. */
export function ngl({ nr = 1, name, km = [12.4, 13], massnahme = 5, unter = {}, v = 110, vZul, fahrten, raeumzeitS, lage = "im_gesperrten_agl", mehr = {} } = {}) {
  const g = {
    art: "ngl", nr, name: name === undefined ? `9998-${nr}, von Beispielheim nach Musterstadt` : name,
    kmVon: km ? km[0] : null, kmBis: km ? km[1] : null,
    kmText: km ? `von km ${km[0]} bis km ${km[1]}` : "",
    massnahme, angekreuzt: massnahme == null ? [] : [massnahme], unter,
    vZulKmh: vZul === undefined ? (typeof v === "number" ? v : null) : vZul, vArbeitKmh: v,
    fahrten: fahrten === undefined ? Boolean(v) : fahrten, lage,
    gelegentlich: { uvSperrung: massnahme === 1, benachrichtigung: false, erhoehungSicherheitsfrist: false },
    zusatzIn214: false,
    ...mehr,
  };
  if (raeumzeitS != null) g.raeumzeitS = raeumzeitS;
  return g;
}

/**
 * Un plan inventé.
 * @param {object} p
 *   gleise      : liste de voies (agl(…)/ngl(…)) ; sans liste : une voie de
 *                 travail fermée et UNE voie voisine réglée par v / km / massnahme / unter
 *   v, vZul     : vitesse 2.9 et 2.8 de la voie voisine par défaut
 *   km          : [von, bis] ; `absteigend` les retourne (le plan compte à rebours)
 *   laengeM     : longueur de l'Arbeitsstelle (Abschnitt 1) ; null = non donnée
 *   art         : "wandernd" | "fest" | "punktuell"
 *   bahnhof     : gare (Betriebsstelle) au lieu de la pleine voie
 *   raeumzeitS  : Räumzeit lue dans l'Abschnitt 1 (null = « gesperrt »)
 *   maschinen   : [{ anzahl, maschine, dbA }]
 */
export function planMit({
  gleise, v = 110, vZul, km = [12.4, 13], absteigend = false, massnahme = 5, unter = {}, laengeM = 60, art = "wandernd",
  bahnhof = false, raeumzeitS = null, maschinen = [{ anzahl: 1, maschine: "Messwagen", dbA: 0 }], texte = {}, nummer = "XX9-26-00001",
  ausgabe = "2.0", beschaeftigte = "2",
} = {}) {
  const bereich = km && absteigend ? [km[1], km[0]] : km;
  const drehen = (g) => (absteigend && g.kmVon != null && g.kmBis != null && g.kmVon < g.kmBis ? { ...g, kmVon: g.kmBis, kmBis: g.kmVon } : g);
  const liste = (gleise || [agl({ km: bereich }), ngl({ km: bereich, v, vZul, massnahme, unter })]).map(drehen);
  return {
    kopf: {
      nummer, betra: null,
      inKraft: { datum: "09.03.2026", uhrzeit: "08:00" }, ausserKraft: { datum: "20.03.2026", uhrzeit: "17:00" },
      eingang: "02.03.2026", ausgabe,
    },
    abschnitte1: [{
      arbeiten: "Gleismessung (Banc)",
      ort: bahnhof ? "bahnhof" : "freie_strecke",
      nebenDemGleis: false,
      betriebsstelle: bahnhof ? "Musterstadt Hbf" : null,
      strecke: bahnhof ? null : "9999-1 / VzG-Strecke: Musterstadt - Beispielheim",
      gleis: bahnhof ? "Gleis 7 von A-Sig 7P bis A-Sig 7N" : "Richtungsgleis zwischen den Signalen 11A und 22B",
      kmVon: bereich ? bereich[0] : null, kmBis: bereich ? bereich[1] : null,
      art, laengeM, fortschrittMProStd: art === "wandernd" ? 300 : null, punkte: [],
      dauer: "09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:00 Uhr",
      beschaeftigte,
      raeumzeitText: raeumzeitS == null ? "gesperrt" : `${raeumzeitS} s`, raeumzeitS,
      maschinen,
    }],
    gleise: liste,
    keinArbeitsgleis: !liste.some((g) => g.art === "agl"),
    keinNachbargleis: !liste.some((g) => g.art === "ngl"),
    sicherungsunternehmen: "Banc Sicherung GmbH, Teststraße 1, 00000 Musterstadt",
    texte: {
      "2.10": "Feldseitig, außerhalb des Gefahrenbereichs.", "2.11": "Gleise sind zum Überqueren zu sperren.",
      "2.12": "entfällt", "2.13": "entfällt", "2.14": "entfällt", "2.15": "entfällt", "2.16": "entfällt", ...texte,
    },
    tabelle31: null, abschnitt3: null,
    anlagen: [{ seite: 5, zu: "Abschnitt 1", bilder: 1, pfade: 0, drehung: 0 }],
    hinweise: [],
  };
}

/**
 * Les options du dossier pour un scénario.
 *   absteigend  → planKmAbsteigend ; einschaltung → einschaltungWahl ;
 *   system      → systemProfil ; fa : { elementM, pfostenM, ueberstandM } ;
 *   optionen    → tout autre champ d'option, tel quel.
 */
export function optionenVon({ absteigend, einschaltung, system, fa, optionen = {} } = {}) {
  const o = { ...optionen };
  if (absteigend) o.planKmAbsteigend = true;
  if (einschaltung) o.einschaltungWahl = einschaltung;
  if (system) o.systemProfil = system;
  if (fa) {
    if (fa.elementM != null) o.faElementLaengeM = fa.elementM;
    if (fa.pfostenM != null) o.faPfostenAbstandM = fa.pfostenM;
    if (fa.ueberstandM != null) o.faUeberstandM = fa.ueberstandM;
  }
  return o;
}

/** Le dossier d'un scénario, options posées une à une par la porte du dossier. */
export function dossierMit(spec = {}) {
  const modell = spec.modell || planMit(spec);
  const r = dossierAnlegen({ id: "d-szenario", modell, datei: { name: "szenario.pdf", sha256: "" }, akteur: PLANER, zeit: ZEIT });
  if (r.fehler) return { fehler: r.fehler, modell };
  let dossier = r.dossier;
  const abgelehnt = [];
  for (const [feld, wert] of Object.entries(optionenVon(spec))) {
    const s = optionSetzen(dossier, { feld, wert, akteur: PLANER, zeit: ZEIT });
    if (s.fehler) abgelehnt.push({ feld, wert, fehler: s.fehler }); else dossier = s.dossier;
  }
  return { dossier, modell, abgelehnt };
}

/** De bout en bout : dossierAnlegen → optionSetzen → planVon. */
export function rechnen(spec = {}) {
  const d = dossierMit(spec);
  if (d.fehler) return d;
  return { ...d, plan: planVon(d.dossier, { haus: spec.haus || {} }) };
}

/** Les codes des Hinweise d'un plan. */
export const codes = (plan) => plan.hinweise.map((h) => h.code);

/** La colonne 3.1 d'une voie (« ngl1 », « agl1 »). */
export const spalte = (plan, gleis) => plan.tabelle31.find((s) => s.gleis === gleis);

/** Les vitesses de la matrice : celles du brief, puis la limite haute du tableau. */
export const MATRIX_V = Object.freeze([20, 40, 60, 80, 100, 120, 140, 160, 200, 280]);
