// ============================================================
//  L INDICATEUR PAR SCHICHT DE LA FAHRGEMEINSCHAFT.
//  Lot G du 455 (concept FAHRGEMEINSCHAFT §20 : « Mitarbeiter 12 · vehicules
//  prevus 7 · recommandes 3 · potentiel 184 km. N affecte pas les quatre
//  statuts de la Schicht »).
//
//  CE FICHIER EST PUR. Il LIT l analyse (les Vorschlaege) et les trajets
//  confirmes ; il n en calcule pas une seconde, et il ne dit jamais « 0 » a la
//  place de « pas encore analyse ».
//
//  LES QUATRE NOMBRES, ET CE QU ILS VEULENT DIRE
//   . mitarbeiter : les personnes de la Schicht ce jour-la (donne par l appelant).
//   . geplant     : les voitures que le Wochenplan prevoit (colonne « mit Auto »).
//   . empfohlen   : geplant moins les voitures que les groupes proposes OU
//                   confirmes liberent. Une voiture est liberee quand un
//                   passager qui avait sa propre voiture monte chez un autre.
//                   Un passager sans « mit Auto » ne libere rien : il n y avait
//                   pas de voiture a economiser. `null` tant qu aucun groupe
//                   n existe : « pas encore analyse » n est pas « 0 ».
//   . potenzialKm : la somme des kilometres economises des Vorschlaege qui
//                   n ont pas encore ete confirmes. `null` des qu UN d eux ne
//                   sait pas sa distance (adresse manquante) : une somme
//                   partielle ferait passer un trou pour un petit nombre.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";

const norm = (s) => clean(s).toLowerCase();
const R1 = (x) => Math.round(x * 10) / 10;

const memeSchicht = (f, datumIso, baustelle) =>
  !!f && f.datum === datumIso && norm(f.baustelle) === norm(baustelle);

/** Les noms d un groupe : le conducteur d abord, puis les passagers. */
const passagiere = (g) => (g.mitfahrer || []).map((m) => m && m.name).filter(Boolean);

export const INDIKATOR_ZUSTAND = Object.freeze({
  KEIN_PLAN: "kein_plan",          // la Schicht n a personne
  NICHT_GELESEN: "nicht_gelesen",  // les listes du module ne sont pas lues
  KEINE_ANALYSE: "keine_analyse",  // lues, mais aucun groupe pour ce jour
  ANALYSIERT: "analysiert",
});

/**
 * @param p.fahrgemeinschaften  trajets confirmes (liste), ou `null` si non lue
 * @param p.vorschlaege         propositions (liste), ou `null` si non lue
 * @param p.autoNamen           les noms de la Schicht marques « mit Auto »
 * @param p.mitarbeiterZahl     le nombre de personnes de la Schicht
 */
export function schichtFgIndikator({ datumIso = "", baustelle = "", mitarbeiterZahl = 0,
  autoNamen = [], fahrgemeinschaften = null, vorschlaege = null } = {}) {
  const geplant = (autoNamen || []).length;
  const basis = { mitarbeiter: mitarbeiterZahl, geplant, empfohlen: null, freigesetzt: 0,
    potenzialKm: null, potenzialGrund: null, bestaetigt: 0, vorschlaege: 0, bereitsKm: null };
  if (!(mitarbeiterZahl > 0)) return { ...basis, zustand: INDIKATOR_ZUSTAND.KEIN_PLAN };
  if (!Array.isArray(fahrgemeinschaften) || !Array.isArray(vorschlaege) || !datumIso || !clean(baustelle))
    return { ...basis, zustand: INDIKATOR_ZUSTAND.NICHT_GELESEN };

  const fgs = fahrgemeinschaften.filter((f) => memeSchicht(f, datumIso, baustelle) && f.status === "Bestätigt");
  const vs = vorschlaege.filter((v) => memeSchicht(v, datumIso, baustelle));
  if (!fgs.length && !vs.length)
    return { ...basis, zustand: INDIKATOR_ZUSTAND.KEINE_ANALYSE };

  // BUGS-947 S132-6 — UN VORSCHLAG DEJA TRANCHE N EST PLUS UN POTENTIEL.
  // `vs` n etait filtre que par le JOUR et le CHANTIER : un Vorschlag dont
  // l equipage roule deja dans une Fahrgemeinschaft confirmee de la meme
  // Schicht continuait donc de verser ses kilometres dans `potenzialKm`,
  // a cote des memes kilometres comptes dans `bereitsKm`. Le panneau
  // annoncait un potentiel qui n existait plus. (`empfohlen`, lui, etait
  // juste : les noms liberes passent par un Set.)
  //
  // Deux marques suffisent : un Vorschlag qui porte un STATUT a ete
  // tranche, et un Vorschlag dont quelqu un figure dans une FG confirmee de
  // cette Schicht est le MEME trajet, vu d avant.
  const bestaetigteNamen = new Set();
  for (const f of fgs)
    for (const n of [(f.fahrer && f.fahrer.name) || "", ...passagiere(f)])
      if (clean(n)) bestaetigteNamen.add(norm(n));
  const schonEntschieden = (v) => (!!clean(v && v.status) && clean(v.status) !== "Vorschlag") // 27.10.2026 · audit FG n°8 : le magasin écrit TOUJOURS « Vorschlag »
    || [(v.fahrer && v.fahrer.name) || "", ...passagiere(v)]
      .some((n) => clean(n) && bestaetigteNamen.has(norm(n)));
  const offeneVs = vs.filter((v) => !schonEntschieden(v));

  // Les voitures liberees : un passager qui avait SA voiture monte chez un autre.
  // Un nom compte une seule fois, meme s il figure dans deux groupes.
  const frei = new Set();
  for (const g of [...fgs, ...offeneVs])
    for (const n of passagiere(g))
      if ((autoNamen || []).some((a) => gleicherName(a, n))) frei.add(norm(n));
  const freigesetzt = frei.size;

  // Le potentiel : seulement ce qui reste a decider (les Vorschlaege). Le
  // reste est deja acquis et se dit a part.
  let potenzialKm = 0, potenzialGrund = null;
  for (const v of offeneVs) {
    const km = v.kmErsparnis;
    if (km == null || !Number.isFinite(+km)) { potenzialKm = null; potenzialGrund = "distanz"; break; }
    potenzialKm += +km;
  }
  if (!offeneVs.length) potenzialKm = null;
  let bereits = 0, bereitsBekannt = fgs.length > 0;
  for (const f of fgs) {
    if (f.kmErsparnis == null || !Number.isFinite(+f.kmErsparnis)) { bereitsBekannt = false; break; }
    bereits += +f.kmErsparnis;
  }
  return { ...basis, zustand: INDIKATOR_ZUSTAND.ANALYSIERT,
    empfohlen: Math.max(0, geplant - freigesetzt), freigesetzt,
    potenzialKm: potenzialKm == null ? null : R1(potenzialKm), potenzialGrund,
    bestaetigt: fgs.length, vorschlaege: offeneVs.length,
    bereitsKm: bereitsBekannt ? R1(bereits) : null };
}
