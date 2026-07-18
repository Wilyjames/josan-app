// ============================================================
//  Logic Materialwirtschaft — fonctions PURES (testées).
//  P5 (Wortlaut 17.07 : « le suivi du matériel doit être amélioré …
//   Bestand & radar doivent être mieux programmés … le Verlauf par jour,
//   semaine et mois … dans son suivi il y a aussi par jour des Kosten
//   besonders du carburant qu'il doit pouvoir suivre »).
//
//  Le Materialwirtschaft NE CRÉE PAS le matériel — c'est l'Einsatzleiter
//  qui le programme dans l'Einsatz-Tabelle (mosaïque, jour par jour). Ce
//  module DÉRIVE de la planification : Verlauf des mouvements, Bestand
//  (dernier état connu par matériel), Rückgabe-Radar (sorti trop longtemps),
//  Nachbestell-Radar (sous le seuil min) et la carte « Kosten besonders
//  Kraftstoff / Tag » (anfragen Besonderheit genehmigt, par période).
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

// ---------- Material sur jours stornierten/ausgefallenen ----------
export function stornoMaterial(verlauf) {
  return (verlauf || []).filter((v) => v.dayStatus && statusWirkung(v.dayStatus).zaehlt === false);
}

// ---------- Kachel de synthèse (cockpit GF & badge Material) ----------
export function materialKachel(weeks, { matmin = {}, now = new Date() } = {}) {
  const verlauf = materialVerlauf(weeks);
  const bestand = materialBestand(verlauf);
  return {
    positionen: (weeks || []).reduce((s, w) => s + (w.blocks || []).reduce((x, b) => x + (b.mat || []).length, 0), 0),
    materialien: bestand.length,
    radar: rueckgabeRadar(bestand, now).length,
    nachbestellen: nachbestellRadar(bestand, matmin).length,
  };
}

// NB — La carte « Kosten besonders Kraftstoff » N'EST PLUS chez la
// Materialwirtschaft : Wortlaut 18.07 (correction N1, commit 563064e :
// « le krafstoßkosten n a rien a faire ds material ca doit etre uniquement
// au krafstoß »). Le suivi des coûts carburant reste dans le profil
// Kraftstoff (module kraftstoff, berichtAggregat).
