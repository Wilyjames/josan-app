// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L5 — LA SOURCE DE RECHERCHE DES ENTSCHEIDUNGEN.
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elle lit la file que
//  l'écran montre déjà (`entscheidungenFuer(profil, welt)`) : rien de neuf
//  n'est lu, rien n'est écrit. Cible : la carte du fait (l'écran lève son
//  filtre, ou passe sur « nicht gemessen » pour un fait muet).
// ============================================================

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

export const entSchluessel = (e) => "ent:" + s(e && e.id);

/**
 * @param faelle   entscheidungenFuer(profil, welt)
 * @param label    { text(t), besitzer(r), schwere(e) } — les libellés de l'écran
 * @param oeffnen  (schluessel, fakt) => void
 */
export function entscheidungSuchQuellen({ faelle, label = {}, oeffnen } = {}) {
  const L = { text: (t) => s(t), besitzer: (r) => s(r), schwere: () => "", ...label };
  return [{
    id: "fakt", titel: "Entscheidungen",
    lesen: () => liste(faelle).filter((e) => e && s(e.id)),
    felder: (e) => [L.text(e.text), e.text, ...liste(e.objekte), e.baustelle, L.besitzer(e.besitzer), L.schwere(e)],
    zeile: (e) => ({ titel: L.text(e.text), art: L.besitzer(e.besitzer), bezug: liste(e.objekte).slice(0, 3).join(" · ") || s(e.baustelle) }),
    schluessel: entSchluessel,
    oeffnen: (e) => { if (oeffnen) oeffnen(entSchluessel(e), e); },
  }];
}
