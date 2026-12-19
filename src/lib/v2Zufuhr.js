// ============================================================
//  A61 (C, 19.12.2026) — LA ZUFUHR DE LA V2, HORS V2. Ce que anschluss/QuellenBand.jsx chargeait lui-même par import() à la
//  demande (règles des métiers, réponse V1 « Machbarkeit », storage, catalogue du Regler, urteil médical) est chargé ICI,
//  hors de src/modules/v2 : ces modules atteignent la paie par leur graphe (wochePruefen → machbarkeit → verwaltung/logic →
//  lohn/*, fahrgemeinschaft/logic → woche.js), et un écran V2 qui les importe, même en différé, l'atteint aussi (keine-paie).
//  Déposé dans kern/appTor.js par src/supabase.js (« v2Zufuhr », ligne A61 complétée) ; QuellenBand le lit par la porte.
//  Même chargement, mêmes dépôts, mêmes noms qu'avant (werkzeugTor.js, zusatz.js) : l'app rend ce qu'elle rendait.
//  Vers la V2, ce fichier dépose les RÉSULTATS de l'app (le catalogue lu, l'urteil médical) et les outils des métiers par les
//  portes existantes ; la V2 n'importe jamais ce fichier.
// ============================================================
import { v2WerkzeugeSetzen } from "../modules/v2/anschluss/werkzeugTor.js";
import { v2ZusatzMelden } from "../modules/v2/anschluss/zusatz.js";

/** Le corps d'hier de `zusatzAnstossen`, après le test de la clé (fait par QuellenBand). → Promise. */
export function v2ZusatzLaden({ an, sofort = false } = {}) {
  // LOT 4f : les règles des métiers (véhicule, places, stock, plan matériel, recherche de logement) et la réponse V1
  // (Machbarkeit) — chargées ici, à la demande, déposées dans werkzeugTor.js ; un échec laisse l'outil absent (« nicht gelesen »).
  const werkzeuge = Promise.all([import("../modules/fuhrpark/logic.js"), import("../modules/fahrgemeinschaft/logic.js"), import("../modules/material/logic.js"),
    import("../modules/unterkunft/entscheidung.js"), import("../modules/einsatzsteuerung/wochePruefen.js")])
    .then(([fp, fg, mat, uk, wp]) => v2WerkzeugeSetzen({ fahrzeugNutzungssperre: fp.fahrzeugNutzungssperre, fuehrerscheinStatus: fp.fuehrerscheinStatus,
      sitzplaetze: fg.sitzplaetze, artikelStand: mat.artikelStand, materialVerlauf: mat.materialVerlauf, suchLinks: uk.suchLinks, suchFiche: uk.suchFiche,
      wochePruefen: wp.wochePruefen }))
    .catch(() => null);
  return Promise.all([import("./storage.js"), import("../modules/zwillingRegler/stand.js"), import("../modules/verwaltung/medizinUrteil.js"), werkzeuge])
    .then(([st, ks, mz]) => v2ZusatzMelden(st.sGet, { an, sofort, katalog: () => { const k = ks.verteilungStand(); return k ? [...k.zeilen].map(([id, profile]) => ({ id, profile })) : null; },
      dossierSichtbar: () => !mz.medizinVerdeckt() }))   // LOT 4c : pièces médicales masquées → dossier non passé
    .catch(() => null);
}
