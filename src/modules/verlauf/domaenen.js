// ============================================================
//  verlauf/domaenen.js — la porte pure du NOM d'un domaine du Verlauf.
//
//  11.11.2026 · rev-verlauf (P100-05, rouverte par M2.v18) : le rapport du
//  parcours 100 nomme cette porte (`verlaufDomaeneLabel`,
//  `verlaufDomaeneIcon`). Les tables vivent dans `./bereiche.js` (rev-verlauf
//  V1, celles que l'écran lit) ; cette porte n'en recopie aucune ligne, elle
//  rend le même nom allemand que la liste, le filtre et le CSV — « plan » et
//  « planung » sous le même Bereich (« Einsatzplanung »).
//  Pure : aucun import d'écran, aucun stockage.
// ============================================================
import { bereichName, bereichIcon, bereichKanon } from "./bereiche.js";

/** Nom allemand d'un domaine (`uebersetzen` facultatif, ex. `tt`). */
export const verlaufDomaeneLabel = (d, uebersetzen) => bereichName(d, uebersetzen);
/** Icône d'un domaine (« • » pour un code inconnu). */
export const verlaufDomaeneIcon = (d) => bereichIcon(d);
/** Le Bereich canonique d'un code (plan → planung). */
export const verlaufDomaeneKanon = (d) => bereichKanon(d);
