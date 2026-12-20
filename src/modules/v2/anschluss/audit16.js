// ============================================================
//  V2 · AUDIT PROFOND §16 (18.12.2026, docs/plan-1217/audit/AUDIT-16.md) — les écarts simples, sous UNE clé :
//  concept:v2_audit16_1218, livrée AUS. AUS : chaque fonction rend EXACTEMENT ce que rend la fonction d'origine de
//  zeit/vertraege.js (même objet, aucun champ ajouté). PUR (lecture de la carte des clés seulement ; `an` injectable).
//   · B1 (16.3 l. 1231-1238) : les « champs indispensables » du concept que les contrats de vertraege.js ne demandaient
//     pas — qualité et visibilité du fait, multiplicité et preuve de la relation, projet, poste et échéance de
//     l'engagement, temps de remise en service du créneau, hypothèses et variante parente du scénario, contraintes,
//     coûts par poste, réserves et incertitudes du résultat, réponse et reprise de l'opération, données absentes,
//     événements concurrents et référence économique de la mesure. Une valeur « nicht gemessen » / « nicht gelesen »
//     est une valeur présente (elle dit l'absence) : seul un champ manquant est une erreur.
//   · B2 (16.3 l. 1234 + 16.2 l. 1219 « disponibilité après restitution ») : le créneau ne compte plus libre dès la fin
//     d'une réservation, mais après son temps de remise en service (`nachlauf`, minutes, porté par la réservation ou,
//     à défaut, par le créneau). Inconnu → la réservation garde sa fin et le résultat le dit (`nachlaufUnbekannt`).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { istSegment } from "../kern/zeit.js";
import {
  pruefeFakt, pruefeRelation, pruefeEngagement, pruefeSlot, pruefeSzenario, pruefeResultat, pruefeOperation, pruefeMessung,
  slotUeberbucht,
} from "../zeit/vertraege.js";

export const V2_AUDIT16 = "concept:v2_audit16_1218";
export const audit16An = () => { try { return schalterAn(V2_AUDIT16) === true; } catch { return false; } };

const ORIGINAL = Object.freeze({
  fakt: pruefeFakt, relation: pruefeRelation, engagement: pruefeEngagement, slot: pruefeSlot,
  szenario: pruefeSzenario, resultat: pruefeResultat, operation: pruefeOperation, messung: pruefeMessung,
});
const WO = Object.freeze({
  fakt: "Fakt", relation: "Relation", engagement: "Engagement", slot: "Slot",
  szenario: "Szenario", resultat: "Resultat", operation: "Operation", messung: "Messung",
});

/** B1 — les champs du concept (16.3) que le contrat d'origine ne demandait pas, par ensemble (nom du champ en code). */
export const FELDER_16_3 = Object.freeze({
  fakt: Object.freeze(["qualitaet", "sichtbarkeit"]),
  relation: Object.freeze(["multiplizitaet", "beleg"]),
  engagement: Object.freeze(["projekt", "posten", "frist"]),
  slot: Object.freeze(["nachlauf"]),
  szenario: Object.freeze(["annahmen", "eltern"]),
  resultat: Object.freeze(["bedingungen", "kostenJePosten", "reserven", "unsicherheiten"]),
  operation: Object.freeze(["antwort", "wiederaufnahme"]),
  messung: Object.freeze(["fehlend", "konkurrierend", "wirtschaftReferenz"]),
});
/** Un champ « liste » : présent s'il est une liste (vide permise : « aucune hypothèse » est une réponse). */
const LISTEN = new Set(["annahmen", "bedingungen", "reserven", "unsicherheiten", "fehlend", "konkurrierend"]);
/** Un champ qui peut valoir « aucun » : null est une réponse (une variante sans parente, une opération sans reprise). */
const NULL_ERLAUBT = new Set(["eltern", "wiederaufnahme", "antwort"]);

const fehltFeld = (o, k) => {
  if (o == null || !Object.prototype.hasOwnProperty.call(o, k)) return true;
  const v = o[k];
  if (LISTEN.has(k)) return !Array.isArray(v);
  if (v === null) return !NULL_ERLAUBT.has(k);
  return v === undefined || v === "";
};

/**
 * B1 — le contrat 16.3 d'un ensemble. AUS : le résultat de la fonction d'origine, tel quel.
 * AN : les mêmes erreurs, plus « <Ensemble>: <champ> fehlt (16.3) » pour chaque champ du concept absent.
 * @param art  fakt | relation | engagement | slot | szenario | resultat | operation | messung
 */
export function vertragPruefen(art, o, { an = audit16An } = {}) {
  const f = ORIGINAL[art];
  if (!f) throw new TypeError(`Vertrag unbekannt: ${art}`);
  const basis = f(o);
  if (!an()) return basis;
  const mehr = FELDER_16_3[art].filter((k) => fehltFeld(o, k)).map((k) => `${WO[art]}: ${k} fehlt (16.3)`);
  if (art === "slot" && o && o.nachlauf != null && !(Number.isFinite(o.nachlauf) && o.nachlauf >= 0)) mehr.push("Slot: nachlauf ≥ 0 nötig (16.3)");
  const fehler = [...basis.fehler, ...mehr];
  return { ok: fehler.length === 0, fehler };
}

/**
 * B2 — surréservation d'un créneau, remise en service comprise. AUS : slotUeberbucht(slot, reservierungen) tel quel.
 * AN : chaque réservation occupe le créneau jusqu'à `bis + nachlauf` (le sien, sinon celui du créneau) ;
 * → { spitze, ueber, nachlaufUnbekannt } (nombre de réservations dont la remise en service n'est pas connue).
 */
export function slotBelegung(slot, reservierungen = [], { an = audit16An } = {}) {
  if (!an()) return slotUeberbucht(slot, reservierungen);
  const n = (v) => (Number.isFinite(v) && v >= 0 ? v : null);
  let unbekannt = 0;
  const verlaengert = (reservierungen || []).map((r) => {
    if (!r || !istSegment(r.segment)) return r;
    const nach = n(r.nachlauf) ?? n(slot && slot.nachlauf);
    if (nach == null) { unbekannt += 1; return r; }
    return { ...r, segment: { ...r.segment, bis: r.segment.bis + nach } };
  });
  return { ...slotUeberbucht(slot, verlaengert), nachlaufUnbekannt: unbekannt };
}

// ------------------------------------------------------------
//  LOT 10 (compte 3, 20.12.2026) — concept:v2_vertrag_alle_1220, livrée AUS (§16.3 : le contrat pour TOUS les objets).
//  AUS : `vertragMarke` rend null et n'est lu par personne ; vertragPruefen et slotBelegung ci-dessus sont inchangés.
//  AN : un objet (relation, créneau, scénario, décision/opération, mesure — et engagement, fait) est marqué
//  « vollständig » ou « unvollständig » avec la liste des champs qui lui manquent (le contrat 16.3 complet). PUR.
// ------------------------------------------------------------
export const V2_VERTRAG_ALLE = "concept:v2_vertrag_alle_1220";
export const vertragAlleAn = () => { try { return schalterAn(V2_VERTRAG_ALLE) === true; } catch { return false; } };

export const MARKE = Object.freeze({ voll: "vollständig", unvoll: "unvollständig" });
const FELD_AUS_FEHLER = /^[A-Za-zÄÖÜäöüß]+: ([A-Za-zÄÖÜäöüß]+)/;
/** Les erreurs d'un contrat → les champs en cause (triés, sans doublon) : « Slot: kapazitaet ≥ 0 nötig » → kapazitaet. */
export function felderAusFehlern(fehler = []) {
  const s = new Set((fehler || []).map((t) => { const m = FELD_AUS_FEHLER.exec(String(t)); return m ? m[1].toLowerCase() : "sonstiges"; }));
  return [...s].sort();
}

/**
 * La marque d'un objet. AUS → null. AN → { status: "vollständig" | "unvollständig", fehlt: [champs] }.
 * @param art  fakt | relation | engagement | slot | szenario | resultat | operation | messung
 */
export function vertragMarke(art, o, { an = vertragAlleAn } = {}) {
  if (!an()) return null;
  const r = vertragPruefen(art, o, { an: () => true });
  return r.ok ? { status: MARKE.voll, fehlt: [] } : { status: MARKE.unvoll, fehlt: felderAusFehlern(r.fehler) };
}
