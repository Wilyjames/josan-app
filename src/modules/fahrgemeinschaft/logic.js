// ============================================================
//  FAHRGEMEINSCHAFT — cahier §9 (Bloc 3.2), logique PURE.
//
//  « Conducteurs, passagers, véhicules, capacité, départs, destinations.
//    Géré à deux mains — Einsatzplanung et Fuhrpark — pour arrêter les
//    trajets en double et les voitures qui roulent à vide. »
//
//  Forme d'une Fahrt :
//    { id, datum, baustelle, abfahrtOrt, abfahrtZeit,
//      fahrzeugId, fahrerId, fahrerName, plaetze,      — places PASSAGERS
//      mitfahrer: [{ maId, name }] }
// ============================================================
import { clean } from "../../lib/format.js";

const norm = (s) => clean(s).toLowerCase();

export const freiePlaetze = (f) =>
  Math.max(0, (+(f && f.plaetze) || 0) - ((f && f.mitfahrer) || []).length);

export const ueberbelegt = (f) =>
  ((f && f.mitfahrer) || []).length > (+(f && f.plaetze) || 0);

/** Toutes les Fahrten d'un jour vers un chantier. */
export function fahrtenNach(fahrten, datum, baustelle) {
  return (fahrten || []).filter((f) =>
    f.datum === datum && norm(f.baustelle) === norm(baustelle));
}

/** Où voyage ce Mitarbeiter ce jour-là — conducteur ou passager. */
export function maFahrtAm(fahrten, maIdOderName, datum) {
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    if (f.fahrerId === maIdOderName || clean(f.fahrerName) === clean(maIdOderName))
      return { fahrt: f, rolle: "fahrer" };
    if ((f.mitfahrer || []).some((m) => m.maId === maIdOderName || clean(m.name) === clean(maIdOderName)))
      return { fahrt: f, rolle: "mitfahrer" };
  }
  return null;
}

/** Un Mitarbeiter dans DEUX voitures le même jour — l'erreur qui fait
 *  partir un chantier à un homme de moins. */
export function doppelFahrer(fahrten, datum) {
  const je = new Map();
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    const alle = [
      ...(f.fahrerId || f.fahrerName ? [{ k: f.fahrerId || norm(f.fahrerName), name: f.fahrerName }] : []),
      ...(f.mitfahrer || []).map((m) => ({ k: m.maId || norm(m.name), name: m.name })),
    ];
    for (const a of alle) {
      if (!a.k) continue;
      if (!je.has(a.k)) je.set(a.k, []);
      je.get(a.k).push({ fahrtId: f.id, baustelle: f.baustelle, name: a.name });
    }
  }
  return [...je.values()].filter((l) => l.length > 1)
    .map((l) => ({ name: l[0].name, fahrten: l.map((x) => x.fahrtId), baustellen: l.map((x) => x.baustelle) }));
}

// ============================================================
//  LE VORSCHLAG DE REGROUPEMENT (Wortlaut 34 : la machine PROPOSE,
//  l'homme libère — rien ne se regroupe tout seul).
// ============================================================
/** Deux voitures (ou plus) vers le MÊME chantier le MÊME jour, alors que
 *  les passagers tiendraient dans moins de véhicules : proposition chiffrée. */
export function zusammenlegungsVorschlaege(fahrten, datum) {
  const jeZiel = new Map();
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    const k = norm(f.baustelle);
    if (!k) continue;
    if (!jeZiel.has(k)) jeZiel.set(k, []);
    jeZiel.get(k).push(f);
  }
  const out = [];
  for (const gruppe of jeZiel.values()) {
    if (gruppe.length < 2) continue;
    // Combien de personnes voyagent, combien de sièges chaque voiture offre
    // (conducteur inclus : 1 + plaetze) ?
    const personen = gruppe.reduce((s, f) => s + 1 + (f.mitfahrer || []).length, 0);
    const sortiert = [...gruppe].sort((a, b) => (+b.plaetze || 0) - (+a.plaetze || 0));
    let kapazitaet = 0, noetig = 0;
    for (const f of sortiert) {
      if (kapazitaet >= personen) break;
      kapazitaet += 1 + (+f.plaetze || 0);
      noetig++;
    }
    if (noetig < gruppe.length && kapazitaet >= personen)
      out.push({
        baustelle: gruppe[0].baustelle, datum,
        fahrten: gruppe.map((f) => f.id), personen,
        noetig, einsparung: gruppe.length - noetig,
        text: `${gruppe[0].baustelle}: ${personen} Personen in ${gruppe.length} Autos — ${noetig} würde(n) reichen`,
      });
  }
  return out;
}

/** Les voitures qui roulent à VIDE : aucun passager, alors qu'une autre
 *  voiture du même trajet a encore des places. */
export function leerfahrten(fahrten, datum) {
  const out = [];
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    if ((f.mitfahrer || []).length > 0) continue;
    const andere = fahrtenNach(fahrten, datum, f.baustelle).filter((x) => x.id !== f.id);
    const platzWoanders = andere.reduce((s, x) => s + freiePlaetze(x), 0);
    if (andere.length && platzWoanders >= 1)
      out.push({ fahrtId: f.id, baustelle: f.baustelle, fahrer: f.fahrerName,
        text: `${f.fahrerName || "?"} fährt allein nach ${f.baustelle} — ${platzWoanders} freie(r) Platz/Plätze in anderen Autos` });
  }
  return out;
}

export function fahrtFehler(f) {
  if (!clean(f && f.datum)) return "Datum ist Pflicht";
  if (!clean(f && f.baustelle)) return "Ziel (Baustelle) ist Pflicht";
  if (!clean(f && f.fahrerName) && !(f && f.fahrerId)) return "Fahrer ist Pflicht";
  if (f.plaetze != null && String(f.plaetze) !== "" && !(+f.plaetze >= 0)) return "Plätze: Zahl ≥ 0";
  return null;
}
