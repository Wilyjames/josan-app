// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · identitaet.js — IDENTITÉ ET CONTINUITÉ (concept 5.4, 12.2, recette R11).
//  · On garde les identifiants NATIFS : la Schicht par sa chaîne canonique « schicht:<semaine>|<bloc>|<jour> », le
//    véhicule « fahrzeug-id:<id> », le projet « projekt:<id> » — les MÊMES chaînes que le Verlauf et le Zwilling
//    (src/modules/zwillingZustand/objektSchluessel1213.js:23, :44, :50), réutilisées, pas réécrites.
//  · Une copie reçoit une identité DISTINCTE et une référence à son origine (duplication de bloc, variante).
//  · Un homonyme ou une adresse proche ne suffisent JAMAIS à fusionner : un rapprochement par le seul nom reste
//    « zu bestätigen » ; plusieurs candidats → « nicht zugeordnet » avec les candidats, la pièce manquante et la
//    fonction chargée de lever le doute. Les quantités restent dans la catégorie « nicht zugeordnet ».
//  PUR : importe objektSchluessel1213.js (pur, vérifié par le banc de pureté) et le kern.
// ============================================================
import { schichtKette, fahrzeugKette, projektKette } from "../../zwillingZustand/objektSchluessel1213.js";
import { fnv64 } from "../kern/verdikt.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");

/** L'identité native d'une Schicht du Wochenplan : son `sid` s'il existe, sinon la chaîne canonique (semaine|bloc|jour). */
export function schichtIdentitaet({ sid = null, weekTag = null, bi = null, tag = null } = {}) {
  if (txt(sid)) return { art: "schicht", id: txt(sid), kette: schichtKette(weekTag, bi, tag) || null };
  const k = schichtKette(weekTag, bi, tag);
  return k ? { art: "schicht", id: k.slice("schicht:".length), kette: k } : null;
}
export const fahrzeugIdentitaet = (id) => (fahrzeugKette(id) ? { art: "fahrzeug", id: txt(id), kette: fahrzeugKette(id) } : null);
export const projektIdentitaet = (id) => (projektKette(id) ? { art: "projekt", id: txt(id), kette: projektKette(id) } : null);

/**
 * Une copie : identité distincte, origine conservée. `neueId` absent → dérivée de façon stable de l'origine et du motif.
 * Lève si la copie prétend porter l'identité de l'original.
 */
export function kopieVon(original, { neueId = null, grund = "kopie" } = {}) {
  if (!original || !txt(original.art) || !txt(original.id)) throw new TypeError("Kopie: Original braucht art und id");
  const id = txt(neueId) || `${txt(original.id)}~${fnv64(`${original.art}|${original.id}|${grund}`).slice(0, 8)}`;
  if (id === txt(original.id)) throw new Error("Kopie: eine Kopie bekommt eine eigene Identität");
  return Object.freeze({ art: original.art, id, ursprung: { art: original.art, id: txt(original.id) }, grund: txt(grund) });
}

/**
 * Rapprocher un signal (id natif et/ou nom) d'un objet connu.
 * @param merkmal    { id?, name? }
 * @param kandidaten [{ art, id, name }]
 * @param o.zustaendig la fonction chargée de lever le doute (texte)
 * @returns
 *   { art: "eindeutig", ziel }                       l'id natif désigne exactement un objet ;
 *   { art: "vorschlag", ziel, zustand: "zu_bestaetigen", grund }   un seul nom concorde, sans id : à confirmer ;
 *   { art: "nicht_zugeordnet", kandidaten, fehlt, zustaendig }     ambigu (homonymes, id inconnu en double…) ;
 *   { art: "unbekannt" }                             rien ne concorde.
 */
export function zuordnen(merkmal = {}, kandidaten = [], { zustaendig = "Disposition" } = {}) {
  const l = (Array.isArray(kandidaten) ? kandidaten : []).filter((k) => k && txt(k.id));
  const id = txt(merkmal.id), name = norm(merkmal.name);
  if (id) {
    const t = l.filter((k) => txt(k.id) === id);
    if (t.length === 1) return { art: "eindeutig", ziel: t[0] };
    if (t.length > 1) return { art: "nicht_zugeordnet", kandidaten: t, fehlt: "eindeutige Kennung", zustaendig };
  }
  if (name) {
    const t = l.filter((k) => norm(k.name) === name);
    if (t.length === 1) return { art: "vorschlag", ziel: t[0], zustand: "zu_bestaetigen", grund: "Nur der Name stimmt überein. Bitte bestätige die Zuordnung." };
    if (t.length > 1) return { art: "nicht_zugeordnet", kandidaten: t, fehlt: "Personalnummer oder Kennung", zustaendig };
  }
  return { art: "unbekannt" };
}

/** Additionne des quantités par objet SANS jamais rattacher l'ambigu : ce qui n'est pas « eindeutig » va dans
 *  « nicht_zugeordnet ». eintraege: [{ merkmal, menge }] → { jeZiel: {knoten: menge}, nichtZugeordnet: { menge, faelle } } */
export function mengenZuordnen(eintraege = [], kandidaten = [], o = {}) {
  const jeZiel = {}, offen = { menge: 0, faelle: [] };
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    const z = zuordnen(e.merkmal, kandidaten, o);
    const m = Number(e.menge) || 0;
    if (z.art === "eindeutig") { const k = `${z.ziel.art}:${z.ziel.id}`; jeZiel[k] = (jeZiel[k] || 0) + m; }
    else { offen.menge += m; offen.faelle.push({ merkmal: e.merkmal, menge: m, zuordnung: z }); }
  }
  return { jeZiel, nichtZugeordnet: offen };
}
