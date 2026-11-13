// ============================================================
//  gfKontrolle — « Kontrolle je Abteilung » du profil Geschäftsführung.
//
//  13.11.2026 · M3.gf38, L1-L2 (PLAN travail/M3.gf38/PLAN.md, bus coord/bus-1111).
//  Ordre du propriétaire : « pour toutes les autres Abteilungen, un point de
//  résumé qui lui permet de prendre des décisions ».
//
//  Logique PURE, sans écran. Elle part des tuiles qui existent déjà
//  (`abteilungsKacheln`, logic.js) et y ajoute, par Abteilung :
//    · une Ampel (gruen / gelb / rot ; "" = nicht gemessen),
//    · le nombre de décisions ouvertes dont l'Abteilung est propriétaire
//      (`besitzer` des entrées de la file `entscheidungen`),
//    · la vue de détail (lecture) — la même que la tuile actuelle.
//  Quatre Abteilungen n'avaient pas de tuile (QM, Unterkunft & Fahrten,
//  Koordination ; Projektmanagement seulement si les LV-Lose sont lus) :
//  elles en reçoivent une ici, « nicht gemessen » tant que leurs chiffres
//  ne sont pas fournis.
//
//  Écran derrière read_from["gf:profil_v2"] (AUS par défaut) : sans
//  l'interrupteur, rien de ce fichier n'est rendu.
// ============================================================
import { abteilungsKacheln, abteilungIc, ABTEILUNG_VIEW } from "./logic.js";

export const GF_PROFIL_SCHALTER = "gf:profil_v2";
export const NICHT_GEMESSEN = "nicht gemessen";

/** Vues de détail des tuiles neuves (lecture ; toutes déjà dans l'allow GF). */
export const GF_KONTROLLE_VIEW = Object.freeze({
  ...ABTEILUNG_VIEW,
  qm: "qmcockpit",
  unterkunft: "unterkunft",
  teamleiter: "todosall",
  projektmanager: "projekte",
});

const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);
const summe = (...xs) => xs.reduce((s, x) => s + (zahl(x) || 0), 0);

/** Une tuile neuve : `werte` absent → nicht gemessen, Ampel "". */
function neueKachel(rolle, titel, werte, felder) {
  const gemessen = !!werte && felder.some(([k]) => zahl(werte[k]) != null);
  const metriken = felder.map(([k, label]) => {
    const w = gemessen ? zahl(werte[k]) : null;
    return { label, wert: w == null ? NICHT_GEMESSEN : w, alarm: (w || 0) > 0 };
  });
  const alarme = gemessen ? summe(...felder.map(([k]) => werte[k])) : 0;
  return {
    rolle, ic: abteilungIc(rolle), titel,
    haupt: gemessen ? (alarme > 0 ? `${alarme} offen` : "im Plan") : NICHT_GEMESSEN,
    metriken,
    farbe: gemessen ? (alarme > 0 ? "rot" : "gruen") : "",
  };
}

/** Les tuiles des Abteilungen qui n'en avaient pas. */
export function zusatzKacheln(d = {}) {
  return [
    neueKachel("qm", "Qualitätsmanagement", d.qm,
      [["abweichungenOffen", "Abweichungen offen"], ["massnahmenUeberfaellig", "Maßnahmen überfällig"]]),
    neueKachel("unterkunft", "Unterkunft & Fahrten", d.unterkunft,
      [["ohneUnterkunft", "ohne Unterkunft"], ["ohneFahrt", "ohne Fahrgemeinschaft"]]),
    neueKachel("teamleiter", "Koordination", d.koordination,
      [["aufgabenUeberfaellig", "Aufgaben überfällig"], ["eskalationen", "Eskalationen"]]),
  ];
}

/** Décisions ouvertes par Abteilung propriétaire. `file` = sortie de
 *  `entscheidungen(welt)` (ou null si non lue). */
export function entscheidungenJeAbteilung(file) {
  const m = new Map();
  if (!Array.isArray(file)) return m;
  for (const e of file) {
    if (!e || !e.besitzer) continue;
    const r = m.get(e.besitzer) || { offen: 0, rot: 0, orange: 0 };
    r.offen += 1;
    if (e.schwere === "rot") r.rot += 1;
    else if (e.schwere === "orange") r.orange += 1;
    m.set(e.besitzer, r);
  }
  return m;
}

/** L'Ampel d'une Abteilung.
 *  rot   : une décision rouge l'attend ;
 *  gelb  : la tuile porte une alarme, ou une décision orange l'attend ;
 *  gruen : mesuré, rien d'ouvert ;
 *  ""    : rien de mesuré (on ne colore pas ce qu'on n'a pas lu). */
export function abteilungsAmpel(kachel, ent) {
  const e = ent || { offen: 0, rot: 0, orange: 0 };
  if (e.rot > 0) return "rot";
  if (kachel && kachel.farbe === "rot") return "gelb";
  if (e.orange > 0) return "gelb";
  if (kachel && kachel.farbe === "gruen") return "gruen";
  if (e.offen > 0) return "gelb";
  return "";
}

const AMPEL_RANG = { rot: 3, gelb: 2, gruen: 1, "": 0 };
export const AMPEL_TEXT = Object.freeze({ rot: "handeln", gelb: "beobachten", gruen: "im Plan", "": NICHT_GEMESSEN });

/** Le tableau complet « Kontrolle je Abteilung ».
 *  `daten` = l'objet passé aujourd'hui à `abteilungsKacheln` (+ qm,
 *  unterkunft, koordination) ; `file` = la file des décisions.
 *  Rend { kacheln, gesamt } : les tuiles triées (rot d'abord) et l'Ampel
 *  globale (la pire mesurée). */
export function gfAbteilungsKontrolle(daten = {}, file = null) {
  const basis = abteilungsKacheln(daten || {});
  const alle = [...basis, ...zusatzKacheln(daten || {})];
  const je = entscheidungenJeAbteilung(file);
  const kacheln = alle.map((k, i) => {
    const ent = je.get(k.rolle) || { offen: 0, rot: 0, orange: 0 };
    const ampel = abteilungsAmpel(k, ent);
    return {
      ...k,
      ampel, ampelText: AMPEL_TEXT[ampel],
      entscheidungenOffen: ent.offen,
      entscheidungenGelesen: Array.isArray(file),
      view: GF_KONTROLLE_VIEW[k.rolle] || k.view || null,
      reihe: i,
    };
  }).sort((a, b) => (AMPEL_RANG[b.ampel] - AMPEL_RANG[a.ampel]) || (a.reihe - b.reihe));
  const gesamt = kacheln.reduce((g, k) => (AMPEL_RANG[k.ampel] > AMPEL_RANG[g] ? k.ampel : g), "");
  return { kacheln, gesamt, gesamtText: AMPEL_TEXT[gesamt] };
}
