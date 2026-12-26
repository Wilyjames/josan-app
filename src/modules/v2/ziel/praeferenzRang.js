// ============================================================
//  V2 · ZIEL · praeferenzRang.js (compte 2, fenêtre C2-SOLVEUR, lot F1, 19.12.2026) — LES PRÉFÉRENCES F4 DANS LE SOLVEUR UNIQUE.
//  Concept 7.3 (« Aucune préférence ne lève une contrainte obligatoire » : continuité, réserve de compétences rares, nuits
//  vides, km, charge), 7.2 ⑥, 8.2 ; étude V2·1 E1-261 ; LISTE-RESTE §F « un seul solveur ».
//  Le solveur commun (ziel/loeser.js) et son classement 8.2 (`rang`, varianten.js) restent inchangés. Ce fichier rend un
//  comparateur qui garde `rang` pour TOUT ce qui le départage (obligations, volume, réserve, coûts, changements), et ne
//  remplace que son dernier départage arbitraire (l'ordre alphabétique `voll`), entre solutions qui couvrent les MÊMES
//  engagements, par les préférences de modell/ressourcen.js
//  (`praeferenzen`, ordre PRAEFERENZ_REIHE ; non mesuré → en dernier), puis `voll`.
//  Branchement : `mandat.praeferenz` (objet) — posé seulement clé concept:v2_modell_1218 AN ; absent → `rang` seul,
//  sortie identique à l'octet (banc ziel/__tests__/praeferenz-rang-1219.test.js).
//  PUR : importe seulement ../modell/ressourcen.js et ../kern (purs).
// ============================================================
import { praeferenzen, ungenutzteNaechte, PRAEFERENZ_REIHE } from "../modell/ressourcen.js";
import { tagVon } from "../kern/zeit.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const eig = (r) => (r && r.eigenschaften) || {};

/** Les fonctions de chaque personne (forme ziel : tableau ; forme R-B : objet { fonction: … }). */
function funktionenVon(ressourcen = []) {
  const out = {};
  for (const r of Array.isArray(ressourcen) ? ressourcen : []) {
    if (!r || r.typ !== "person" || !txt(r.id)) continue;
    const f = eig(r).funktionen;
    out[txt(r.id)] = Array.isArray(f) ? f.map(txt) : f && typeof f === "object" ? Object.keys(f) : [];
  }
  return out;
}

/** Les nuits réservées restées vides si l'on garde cette solution (lits affectés = nuits occupées). null si non lu. */
function leereNaechteVon(zuteilungen, reservierungen) {
  if (!Array.isArray(reservierungen)) return null;
  const belegung = zuteilungen.filter((z) => txt(z.rolle) === "bett" && z.segment && Number.isInteger(z.segment.von))
    .map((z) => ({ bettId: txt(z.ressourceId), nacht: tagVon(z.segment.von) }));
  return ungenutzteNaechte(reservierungen, belegung).anzahl;
}

/**
 * @param p        mandat.praeferenz : { seltenGrenze?: n, reservierungen?: [{ id, bettId, anreise, abreise }] (null = nicht gelesen) }
 * @param zustand  { ressourcen, bestehend } — `bestehend` = le plan précédent (continuité)
 * @param rang     le comparateur 8.2 de varianten.js (passé par lui : pas d'import circulaire)
 * @returns comparateur (a, b) sur les solutions évaluées de varianten.js ; même signe que `rang` dès que `rang` départage.
 */
export function praeferenzRang(p = {}, zustand = {}, rang) {
  const kontext = {
    vorher: (Array.isArray(zustand.bestehend) ? zustand.bestehend : []).map((z) => ({ ressourceId: z.ressourceId, engagementId: z.engagementId, rolle: z.rolle })),
    funktionen: funktionenVon(zustand.ressourcen),
    seltenGrenze: Number.isInteger(p && p.seltenGrenze) ? p.seltenGrenze : 1,
  };
  const reservierungen = p && Array.isArray(p.reservierungen) ? p.reservierungen : null;
  const cache = new WeakMap();
  const pref = (bw) => {
    if (cache.has(bw)) return cache.get(bw);
    const z = bw.loesung.zuteilungen.filter((x) => x && txt(x.ressourceId));
    const personen = z.filter((x) => txt(x.rolle) !== "bett" && txt(x.rolle) !== "fahrzeug" && kontext.funktionen[txt(x.ressourceId)]);
    const v = praeferenzen({ zuteilungen: personen, leereNaechte: leereNaechteVon(z, reservierungen) }, kontext);
    cache.set(bw, v);
    return v;
  };
  return (a, b) => {
    const r = rang(a, b);
    if (r === 0 || rang(a, Object.create(b, { voll: { value: a.voll } })) !== 0) return r;      // `rang` départage avant `voll` : il décide
    if (a.abgedeckt.join("|") !== b.abgedeckt.join("|")) return r;     // quel engagement couvrir reste une décision (8.2), jamais une préférence
    const pa = pref(a), pb = pref(b);
    for (const k of PRAEFERENZ_REIHE) {
      const va = typeof pa[k] === "number" ? pa[k] : Infinity, vb = typeof pb[k] === "number" ? pb[k] : Infinity;
      if (va !== vb) return va === Infinity ? 1 : vb === Infinity ? -1 : va - vb;
    }
    return r;
  };
}

/** Le texte de la règle appliquée (8.2 : « Le système garde la règle de classement »). */
export const PRAEFERENZ_REGEL = "Bei gleichen Pflichten, gleichem Umfang, gleicher Reserve und gleichen Kosten: weniger Wechsel, seltene Funktionen geschont, weniger leere Nächte, weniger km, gleichmäßigere Last; nicht Gemessenes zuletzt.";
