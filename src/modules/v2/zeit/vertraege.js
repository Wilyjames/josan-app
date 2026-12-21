// ============================================================
//  V2 · ZEIT · vertraege.js (R-A, vague 2) — CONTRATS DE DONNÉES CONCEPTUELS (concept 16.3) ET RÈGLE DE RECALCUL (16.8),
//  plus les relations datées et les trois états de travail (5.3, 5.5).
//  Ce sont des formes en mémoire : AUCUNE migration. Les attributs natifs des modules restent la vérité.
//   16.3 pruefeFakt, pruefeRelation, pruefeEngagement, pruefeSlot (+ slotUeberbucht), pruefeSzenario (+ gleicheBasis),
//        pruefeResultat (synthèse = détail), pruefeOperation (+ operationEinmal : reçue deux fois → un seul effet),
//        pruefeMessung (une observation complète la trace, ne la réécrit pas).
//   16.8 neuBewerten : changement reçu → invalidation minimale → « neu_rechnen » | « neue_zustimmung » | « beibehalten ».
//   5.3  relationGiltAm : une relation périmée ne justifie aucune affectation.
//   5.5  ARBEITSSTAENDE : réel constaté / hypothèse sur copie / décision à appliquer ; une copie n'écrit jamais.
//  PUR : importe seulement le kern.
// ============================================================
import { istSegment, ueberlappt } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const e = (f) => ({ ok: f.length === 0, fehler: f });
const brauche = (o, felder, wo) => felder.filter((k) => o == null || o[k] == null || o[k] === "").map((k) => `${wo}: ${k} fehlt`);

export const RELATION_ARTEN = Object.freeze(["pflicht", "alternative", "optional", "vorlaeufig"]);
export const ARBEITSSTAENDE = Object.freeze({
  real: { wort: "Real festgestellt", schreibt: true },
  kopie: { wort: "Annahme auf Kopie", schreibt: false },
  entscheidung: { wort: "Entscheidung zur Anwendung", schreibt: false },   // écrit seulement par la porte du module, après relecture
});

export function pruefeFakt(f) {
  const x = brauche(f, ["id", "quelle", "objekt", "zustand", "version", "gelesenAm"], "Fakt");
  if (f && !istSegment(f.wirkung)) x.push("Fakt: wirkung muss ein Zeitfenster sein");
  if (f && f.korrigiert != null && !txt(f.korrigiert)) x.push("Fakt: korrigiert muss auf den ersetzten Wert zeigen");
  return e(x);
}

export function pruefeRelation(r) {
  const x = brauche(r, ["von", "nach", "art", "quelle", "version"], "Relation");
  if (r && !RELATION_ARTEN.includes(r.art)) x.push("Relation: art unbekannt");
  if (r && (!Number.isInteger(r.beginn) || (r.ende != null && !(Number.isInteger(r.ende) && r.ende > r.beginn)))) x.push("Relation: beginn/ende ungültig");
  return e(x);
}

/** 5.3 · une relation ne vaut que dans sa période ; périmée → ne justifie aucune nouvelle affectation. */
export const relationGiltAm = (r, minute) => !!r && minute >= r.beginn && (r.ende == null || minute < r.ende) && r.zustand !== "veraltet";

export function pruefeEngagement(g) {
  const x = brauche(g, ["id", "nachfrage", "baustelle", "einheit", "prioritaet", "kommerziell"], "Engagement");
  if (g && !istSegment(g.segment)) x.push("Engagement: segment ungültig");
  if (g && (g.volumenFest == null) === (g.volumenErkundung == null) && g.volumenFest == null) x.push("Engagement: Volumen fehlt");
  if (g && g.volumenFest != null && g.volumenErkundung != null && g.kommerziell === "fest") x.push("Engagement: feste und erkundende Volumen getrennt halten");
  return e(x);
}

export function pruefeSlot(s) {
  const x = brauche(s, ["id", "kapazitaet", "ort", "reservierung"], "Slot");
  if (s && !istSegment(s.segment)) x.push("Slot: segment ungültig");
  if (s && !(Number.isFinite(s.kapazitaet) && s.kapazitaet >= 0)) x.push("Slot: kapazitaet ≥ 0 nötig");
  return e(x);
}

/** Créneau : la somme des réservations au même instant ne dépasse pas la capacité admissible. */
export function slotUeberbucht(slot, reservierungen = []) {
  const ev = reservierungen.filter((r) => istSegment(r.segment) && ueberlappt(r.segment, slot.segment))
    .flatMap((r) => [[Math.max(r.segment.von, slot.segment.von), Number(r.menge)], [Math.min(r.segment.bis, slot.segment.bis), -Number(r.menge)]])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0, max = 0;
  for (const [, d] of ev) { cur += d; max = Math.max(max, cur); }
  return { spitze: max, ueber: Math.max(0, max - slot.kapazitaet) };
}

export function pruefeSzenario(s) {
  const x = brauche(s, ["id", "autor", "basis", "ablauf"], "Szenario");
  if (s && !Array.isArray(s.aenderungen)) x.push("Szenario: aenderungen muss eine Liste sein");
  return e(x);
}

/** Chaque comparaison utilise la même base ou signale la différence. */
export function gleicheBasis(a, b) {
  const diff = Object.keys({ ...(a.basis || {}), ...(b.basis || {}) }).filter((k) => (a.basis || {})[k] !== (b.basis || {})[k]).sort();
  return { gleich: diff.length === 0, unterschiede: diff };
}

/** La synthèse se réconcilie avec le détail. */
export function pruefeResultat(r) {
  const x = brauche(r, ["id", "rechenzeitMs"], "Resultat");
  const detail = (r && r.zuteilungen ? r.zuteilungen : []).reduce((s, z) => s + (z.segment.bis - z.segment.von), 0);
  if (r && r.summeMinuten !== detail) x.push(`Resultat: Summe ${r.summeMinuten} ≠ Detail ${detail}`);
  return e(x);
}

export function pruefeOperation(o) {
  const x = brauche(o, ["id", "entscheidungId", "verantwortlich", "freigabe", "version", "anfrageSchluessel", "status"], "Operation");
  return e(x);
}

/** Une opération reçue deux fois (même clé de requête) ne produit qu'un effet. */
export function operationEinmal(operationen = []) {
  const m = new Map();
  for (const o of operationen) if (!m.has(o.anfrageSchluessel)) m.set(o.anfrageSchluessel, o);
  return { wirkungen: [...m.values()], doppelt: operationen.length - m.size };
}

/** Mesure : les nouvelles observations complètent la trace, la prévision d'origine reste. */
export function messungErgaenzen(spur, neu) {
  if (!spur || !Array.isArray(spur.beobachtungen)) throw new TypeError("Messung: Spur fehlt");
  return Object.freeze({ ...spur, beobachtungen: [...spur.beobachtungen, neu], prognose: spur.prognose });
}

export function pruefeMessung(m) {
  return e(brauche(m, ["population", "referenzzeit", "ergebnis"], "Messung"));
}

// ------------------------------------------------------------
//  16.8 · quand recalculer, quand demander un nouvel accord
// ------------------------------------------------------------
export const AENDERUNGEN = Object.freeze(["zeit_oder_quali", "bett_oder_bestand", "nachweis_korrigiert", "recht_oder_mandat", "nur_bezeichnung"]);

/**
 * @param aenderung { art, objektId }
 * @param dossier   { abhaengig: { objektId: [verdiktIds] }, folgenGeaendert?: bool, operationenOffen: [opIds] }
 * @returns { ungueltig: [ids], entscheidung, text }
 */
export function neuBewerten(aenderung, dossier = {}) {
  if (!AENDERUNGEN.includes(aenderung.art)) throw new TypeError(`Änderung unbekannt: ${aenderung.art}`);
  const betroffen = [...((dossier.abhaengig || {})[aenderung.objektId] || [])].sort();
  switch (aenderung.art) {
    case "zeit_oder_quali":
      return { ungueltig: betroffen, entscheidung: dossier.folgenGeaendert ? "neue_zustimmung" : "neu_rechnen",
        text: "Zuteilung der Gruppe neu rechnen; Zustimmung neu einholen, wenn sich die Folgen ändern." };
    case "bett_oder_bestand":
      return { ungueltig: betroffen, entscheidung: "neu_rechnen", text: "Lücken wiederherstellen, verschiedene Stunden neu rechnen; unabhängige Reservierungen bleiben." };
    case "nachweis_korrigiert":
      return { ungueltig: betroffen, entscheidung: "neu_rechnen", text: "Datierte Revision veröffentlichen; der Stand zur Entscheidung bleibt sichtbar." };
    case "recht_oder_mandat":
      return { ungueltig: [...(dossier.operationenOffen || [])].sort(), entscheidung: "neue_zustimmung", text: "Rechte neu prüfen, betroffene Schritte anhalten, ggf. neu zuweisen." };
    default:
      return { ungueltig: [], entscheidung: "beibehalten", text: "Nachweise und Zustimmungen bleiben: Identität, Entscheidung und Wirkung unverändert." };
  }
}
