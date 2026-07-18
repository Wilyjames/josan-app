// ============================================================
//  Logic Materialwirtschaft — fonctions PURES (testées).
//  P5 (Wortlaut 17.07/18.07 : « le suivi du matériel doit être amélioré …
//   Bestand & radar doivent être mieux programmés … le Verlauf par jour,
//   semaine et mois »  ·  correction 18.07 : « le bestant radar ds materiel
//   doit etre rempli ds l application … ca doit etre l inventaire de tout
//   les materiel du laga … il doit pouvoir suivre tt ces materiel en temps
//   reel »).
//
//  Le Materialwirtschaft NE CRÉE PAS le matériel de chantier — c'est
//  l'Einsatzleiter qui le programme dans l'Einsatz-Tabelle (mosaïque, jour
//  par jour). Ce module dérive de la planification le VERLAUF des mouvements ;
//  et il tient un VRAI INVENTAIRE du Lager (articles + quantités, saisi/édité
//  dans l'app), suivi en TEMPS RÉEL : chaque sortie vers un chantier / retour
//  (Verlauf) recalcule le stock disponible → Nachbestell-Radar (verfügbar
//  sous le seuil min) et Rückgabe-Radar (sorti trop longtemps).
//
//  NB — Les Kraftstoffkosten N'ONT PLUS RIEN À FAIRE ici (correction N1,
//  Wortlaut 18.07 : « le krafstoßkosten n a rien a faire ds material ca doit
//  etre uniquement au krafstoß ») : le suivi des coûts carburant vit dans le
//  profil Kraftstoff. Et la Bestellung/gestion des PSA/Kleidung/Warnwesten
//  relève de la VERWALTUNG, pas d'ici. Material = matériel de chantier + Lager.
// ============================================================
import { revDate, dayDate, isoDay } from "../../lib/dates.js";
import { MAT_STATUS } from "../../lib/woche.js";
import { statusWirkung } from "../../lib/lohn.js";
import { periodenKey, periodenLabel } from "../kraftstoff/logic.js";
export { periodenKey, periodenLabel };
export { MAT_STATUS };

// Statuts où le matériel est « draußen » (pas rentré) → radar de retour.
export const DRAUSSEN_STATUS = ["auf Baustelle", "bei Mitarbeiter"];
export const RADAR_TAGE = 7;

/** Nombre en tête d'une quantité libre (« 2 Rollen » → 2 ; « » → null). */
export function mengeZahl(menge) {
  if (menge == null || menge === "") return null;
  const m = String(menge).replace(",", ".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

/** Clé de rapprochement d'un nom d'article (Verlauf ↔ inventaire) :
 *  minuscules, trim, espaces compactés. */
export function normName(s) {
  return String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");
}

// Catégories d'articles du Lager (matériel de CHANTIER — pas de PSA/Kleidung,
// qui relèvent de la Verwaltung ; pas de carburant, qui relève de Kraftstoff).
export const MAT_KATEGORIEN = ["atws", "absperrung", "signalmittel", "werkzeug", "verbrauch", "sonstiges"];
export function matKategorieLabel(k) {
  switch (k) {
    case "atws":        return "ATWS / Warnsysteme";
    case "absperrung":  return "Absperrung";
    case "signalmittel": return "Signalmittel";
    case "werkzeug":    return "Werkzeug & Geräte";
    case "verbrauch":   return "Verbrauchsmaterial";
    case "sonstiges":
    default:            return "Sonstiges";
  }
}

// ---------- Verlauf : tous les mouvements de matériel (toutes les semaines) ----------
/** Aplati le matériel programmé dans la mosaïque en lignes de mouvement,
 *  enrichies (Baustelle, date du jour, statut du jour). Plus récentes d'abord. */
export function materialVerlauf(weeks) {
  const out = [];
  (weeks || []).forEach((w, wi) => {
    (w.blocks || []).forEach((b, bi) => {
      const title = (b.titles || []).find(Boolean) || ("Baustelle " + (bi + 1));
      (b.mat || []).forEach((m) => {
        const dtag = m.tag ?? 0;
        const date = dayDate(w.monday, dtag);
        out.push({
          wi, tag: w.tag, monday: revDate(w.monday), baustelle: title,
          dtag, date, dateIso: date ? isoDay(date) : null,
          name: m.name || "", menge: m.menge, status: m.status || "", standort: m.standort || "",
          dayStatus: (b.days && b.days[dtag] && b.days[dtag].status) || "",
        });
      });
    });
  });
  return out.sort((a, b) => (b.monday || 0) - (a.monday || 0) || String(a.baustelle).localeCompare(String(b.baustelle)));
}

/** Filtre le Verlauf par période (tag/woche/monat/jahr) + recherche + statut. */
export function verlaufFiltern(verlauf, { periode, ankerIso, suche, status } = {}) {
  const key = periode && periode !== "alle" && ankerIso ? periodenKey(ankerIso, periode) : null;
  const q = (suche || "").toLowerCase();
  return (verlauf || []).filter((v) =>
    (key == null || (v.dateIso && periodenKey(v.dateIso, periode) === key)) &&
    (!q || `${v.name} ${v.baustelle} ${v.standort}`.toLowerCase().includes(q)) &&
    (!status || v.status === status));
}

// ---------- Bestand : dernier état connu par matériel ----------
/** Chronologique (plus ancien → plus récent), on garde la dernière buchung
 *  par nom de matériel ; retour trié par nom. */
export function materialBestand(verlauf) {
  const m = {};
  [...(verlauf || [])]
    .sort((a, b) => (a.monday || 0) - (b.monday || 0) || a.dtag - b.dtag)
    .forEach((v) => { if (v.name) m[v.name] = v; });
  return Object.values(m).sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- Rückgabe-Radar : sorti depuis plus de N jours, jamais rentré ----------
export function rueckgabeRadar(bestand, now = new Date(), tage = RADAR_TAGE) {
  const grenze = new Date(now.getTime() - tage * 86400000);
  return (bestand || []).filter((v) =>
    DRAUSSEN_STATUS.includes(v.status) && v.monday && v.monday < grenze);
}

export function radarWert(radar, matpreise = {}) {
  return (radar || []).reduce((s, v) => s + (+((matpreise || {})[v.name]) || 0), 0);
}

// ---------- Nachbestell-Radar : quantité connue sous le seuil minimum ----------
/** Compare la dernière quantité connue au Mindestbestand (matmin[name]).
 *  Ne remonte que les matériels avec un seuil défini ET une quantité
 *  numérique en dessous. */
export function nachbestellRadar(bestand, matmin = {}) {
  return (bestand || [])
    .map((v) => {
      const min = mengeZahl((matmin || {})[v.name]);
      const ist = mengeZahl(v.menge);
      if (min == null || ist == null) return null;
      if (ist >= min) return null;
      return { name: v.name, menge: ist, min, fehlt: Math.round((min - ist) * 100) / 100,
        baustelle: v.baustelle, status: v.status, standort: v.standort };
    })
    .filter(Boolean)
    .sort((a, b) => b.fehlt - a.fehlt);
}

// ============================================================
//  INVENTAIRE DU LAGER — vrai stock, suivi en TEMPS RÉEL
//  (Wortlaut 18.07 : « ca doit etre l inventaire de tout les materiel du
//   laga … il doit pouvoir suivre tt ces materiel en temps reel »).
//
//  Modèle : chaque article porte son Gesamtbestand (bestand, physiquement
//  possédé), son Mindestbestand (mindest, seuil de réappro) et son prix
//  unitaire (preis). Le stock DISPONIBLE au Lager (verfügbar) se recalcule
//  en continu = bestand − (quantités actuellement DRAUSSEN, dérivées du
//  Verlauf). Ainsi chaque mouvement de la planification (sortie/retour)
//  met à jour le disponible et déclenche le Nachbestell-Radar.
// ============================================================

/** Dernier état connu du matériel PAR (Baustelle + nom) — garde la
 *  granularité chantier (contrairement à materialBestand, global par nom).
 *  Sert à sommer les quantités « draußen » par article. */
export function bestandJeBaustelle(verlauf) {
  const m = {};
  [...(verlauf || [])]
    .sort((a, b) => (a.monday || 0) - (b.monday || 0) || a.dtag - b.dtag)
    .forEach((v) => { if (v.name) m[v.baustelle + "|" + normName(v.name)] = v; });
  return Object.values(m);
}

/** Quantité actuellement DRAUSSEN par article (clé normName) — somme, sur
 *  toutes les Baustellen, de la dernière buchung en statut draußen. */
export function mengeDraussen(verlauf) {
  const out = {};
  bestandJeBaustelle(verlauf).forEach((v) => {
    if (!DRAUSSEN_STATUS.includes(v.status)) return;
    const key = normName(v.name);
    out[key] = (out[key] || 0) + (mengeZahl(v.menge) || 0);
  });
  return out;
}

/** Inventaire enrichi en TEMPS RÉEL : pour chaque article, quantité draußen
 *  (dérivée du Verlauf), disponible au Lager (bestand − draußen), passage
 *  sous le seuil et valeur. Trié : sous-seuil d'abord, puis par nom. */
export function lagerInventar(inventar, verlauf, { now: _now } = {}) {
  const draussen = mengeDraussen(verlauf);
  return (inventar || [])
    .map((a) => {
      const bestand = +a.bestand || 0;
      const d = draussen[normName(a.name)] || 0;
      const verfuegbar = Math.round((bestand - d) * 100) / 100;
      const mindest = a.mindest == null || a.mindest === "" ? null : +a.mindest;
      const preis = +a.preis || 0;
      const unterMindest = mindest != null && verfuegbar < mindest;
      return {
        ...a, bestand, mindest, preis, draussen: d, verfuegbar, unterMindest,
        wertBestand: Math.round(bestand * preis * 100) / 100,
        wertVerfuegbar: Math.round(Math.max(0, verfuegbar) * preis * 100) / 100,
      };
    })
    .sort((a, b) => (b.unterMindest ? 1 : 0) - (a.unterMindest ? 1 : 0)
      || String(a.name).localeCompare(String(b.name), "de"));
}

/** Nachbestell-Radar SUR L'INVENTAIRE réel : articles dont le disponible
 *  est passé sous le Mindestbestand — avec la quantité manquante. */
export function inventarRadar(inventarAngereichert) {
  return (inventarAngereichert || [])
    .filter((a) => a.unterMindest)
    .map((a) => ({ ...a, fehlt: Math.round((a.mindest - a.verfuegbar) * 100) / 100 }))
    .sort((a, b) => b.fehlt - a.fehlt);
}

/** Kennzahlen d'inventaire (cockpit / badge) : nb d'articles, total draußen,
 *  nb sous seuil, valeur totale du stock. */
export function inventarKennzahlen(inventarAngereichert) {
  const list = inventarAngereichert || [];
  return {
    artikel: list.length,
    draussen: Math.round(list.reduce((s, a) => s + (a.draussen || 0), 0) * 100) / 100,
    unterMindest: list.filter((a) => a.unterMindest).length,
    wert: Math.round(list.reduce((s, a) => s + (a.wertBestand || 0), 0) * 100) / 100,
  };
}

/** Validation d'un article d'inventaire (miroir des règles du repository). */
export function inventarArtikelFehler(a) {
  const x = a || {};
  if (!String(x.name || "").trim()) return "Name ist Pflicht";
  if (x.bestand != null && String(x.bestand) !== "" && !(+x.bestand >= 0)) return "Bestand darf nicht negativ sein";
  if (x.mindest != null && String(x.mindest) !== "" && !(+x.mindest >= 0)) return "Mindestbestand darf nicht negativ sein";
  if (x.preis != null && String(x.preis) !== "" && !(+x.preis >= 0)) return "Preis darf nicht negativ sein";
  return null;
}

// ---------- Material sur jours stornierten/ausgefallenen ----------
export function stornoMaterial(verlauf) {
  return (verlauf || []).filter((v) => v.dayStatus && statusWirkung(v.dayStatus).zaehlt === false);
}

// ---------- Kachel de synthèse (cockpit GF & badge Material) ----------
//  Le Nachbestell provient de l'INVENTAIRE réel du Lager dès qu'il est fourni
//  (source unique du stock, Wortlaut 18.07) ; sans inventaire, repli sur
//  l'ancienne dérivation Verlauf+matmin (rétro-compat).
export function materialKachel(weeks, { matmin = {}, inventar = null, now = new Date() } = {}) {
  const verlauf = materialVerlauf(weeks);
  const bestand = materialBestand(verlauf);
  const hatInventar = Array.isArray(inventar) && inventar.length > 0;
  const inv = hatInventar ? lagerInventar(inventar, verlauf, { now }) : [];
  return {
    positionen: (weeks || []).reduce((s, w) => s + (w.blocks || []).reduce((x, b) => x + (b.mat || []).length, 0), 0),
    materialien: hatInventar ? inv.length : bestand.length,
    radar: rueckgabeRadar(bestand, now).length,
    nachbestellen: hatInventar ? inventarRadar(inv).length : nachbestellRadar(bestand, matmin).length,
  };
}
