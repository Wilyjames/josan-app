// ============================================================
//  V2 · R-C — LES OUTILS DE L'APP QUE LES LECTEURS ATTENDENT (injectés, jamais importés).
//  Les règles des métiers vivent dans leurs modules : fuhrpark/logic.js, fahrgemeinschaft/logic.js, material/logic.js,
//  unterkunft/entscheidung.js. Ces modules atteignent, en suivant leurs imports, src/supabase.js et des fichiers de
//  src/modules/lohn/** (vérifié). Le lot R-C ne doit atteindre ni l'un ni l'autre (CONTRAT §1 et §3, banc de pureté
//  `__tests__/r-c-reinheit.test.js`) : AUCUN import, même dynamique. L'appelant (l'écran, quand la maquette sera validée)
//  passe les fonctions qu'il a déjà chargées, sous ces noms. Un outil absent : la donnée correspondante reste
//  « nicht gemessen » (places, Sperre TÜV) ou « unbekannt » (permis), jamais un faux oui. Aucune fonction d'écriture.
// ============================================================

/** Le nom de chaque outil et le module de l'app qui le porte. */
export const WERKZEUGE = Object.freeze({
  fahrzeugNutzungssperre: "src/modules/fuhrpark/logic.js",
  fuehrerscheinStatus: "src/modules/fuhrpark/logic.js",
  sitzplaetze: "src/modules/fahrgemeinschaft/logic.js",
  artikelStand: "src/modules/material/logic.js",
  materialVerlauf: "src/modules/material/logic.js",
  suchLinks: "src/modules/unterkunft/entscheidung.js",
  suchFiche: "src/modules/unterkunft/entscheidung.js",
  planProjizieren: "src/modules/tagesbericht/vertretungQuelle.js",
});

/** Les outils réellement fournis (fonctions seulement, noms connus seulement). */
export function werkzeugeNehmen(w) {
  const out = {};
  for (const k of Object.keys(WERKZEUGE)) if (w && typeof w[k] === "function") out[k] = w[k];
  return out;
}
