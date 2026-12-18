// ============================================================
//  V2 · ZIEL · loeser.js (fenêtre V2, Lot F2, 18.12.2026) — LE SOLVEUR COMMUN : UNE SEULE RECHERCHE AVEC RETOUR ARRIÈRE.
//  Concept 7.2 ⑥ (postes aux moins d'alternatives d'abord, retour sur un choix temporaire), 7.5 (recherche interrompue :
//  jamais une fausse impossibilité), 7.6. Étude V2·1 §16 Lot F : « unifier les solveurs ».
//
//  Avant ce lot, trois copies du même parcours vivaient côte à côte : `personal/motor.js` (suchen), `ziel/suche.js`
//  (alleLoesungen) et `resilienz/ersatz.js` (besteZuteilung, « interface locale … à remplacer »). Elles sont désormais
//  trois ADAPTATEURS de ce parcours unique : chacune garde son juge (qui convient à quel poste), sa règle de conflit
//  (chevauchement, repos, retour/contrôle du véhicule) et son critère (8.2) ; le parcours, la borne et l'arrêt sont ici.
//  `ressourcen/zuteilung.js` (chemins augmentants, polynomial) n'est pas une recherche exhaustive : il reste la brique de
//  couplage des ressources.
//  Banc d'équivalence : ziel/__tests__/loeser-1218.test.js (ancien code ↔ nouveau, résultats et nœuds identiques).
//  PUR : aucun import.
// ============================================================

/**
 * Parcourt en profondeur les postes 0 … tiefe−1 (dans l'ordre que l'appelant a choisi) et, pour chacun, ses candidats
 * dans l'ordre donné, puis — si `leer` — la branche « poste laissé vide ».
 * @param o.tiefe       nombre de postes à décider
 * @param o.kandidaten  (k) → candidats du k-ième poste (liste, ordre = ordre d'essai)
 * @param o.frei        (k, c) → le candidat peut-il prendre ce poste maintenant ? (conflits, symétries)
 * @param o.setzen      (k, c) → poser le choix ;  o.loesen (k, c) → l'enlever
 * @param o.blatt       () → appelé quand tous les postes sont décidés
 * @param o.schranke    (k) → true : couper cette branche (borne : elle ne peut plus faire mieux)
 * @param o.leer        { rein(k), raus(k) } : autorise le poste vide (sinon chaque poste doit être pris)
 * @param o.grenze      nombre maximal de nœuds visités ; au-delà, `abgebrochen`
 * @param o.stopp       () → true : arrêter tout de suite (ex. assez de solutions), `abgebrochen` aussi
 * @returns { knoten, abgebrochen }
 */
export function durchsuchen({ tiefe, kandidaten, frei, setzen, loesen, blatt, schranke = null, leer = null, grenze = Infinity, stopp = null }) {
  let knoten = 0, abgebrochen = false;
  const lauf = (k) => {
    if (abgebrochen) return;
    if (stopp && stopp()) { abgebrochen = true; return; }
    if (++knoten > grenze) { abgebrochen = true; return; }
    if (k === tiefe) { blatt(); return; }
    if (schranke && schranke(k)) return;
    for (const c of kandidaten(k)) {
      if (!frei(k, c)) continue;
      setzen(k, c);
      lauf(k + 1);
      loesen(k, c);
      if (abgebrochen) return;
      if (stopp && stopp()) { abgebrochen = true; return; }
    }
    if (leer) { leer.rein(k); lauf(k + 1); leer.raus(k); }
  };
  lauf(0);
  return { knoten, abgebrochen };
}
