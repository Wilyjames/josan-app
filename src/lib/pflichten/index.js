// ============================================================
//  S1 — LA SURFACE PUBLIQUE DU REGISTRE DES OBLIGATIONS ET DE LA COUVERTURE.
//
//  Concept « Josan, une entreprise vivante », VERSION 1 (Wortlaut 274), §4, §5,
//  §14 étape 2, §15 critères 4, 6 et 8.
//
//  C'EST PAR ICI QUE LES AUTRES ENTRENT. L'Audit-Probe (mission S5), l'écran de
//  l'AKTE, le Nachweis-Paket et le Compliance-Radar lisent ces noms-là, et pas
//  les fichiers derrière : le jour où la découpe interne change, cette surface
//  ne bouge pas. Les deux fichiers sont PURS (aucune I/O, aucun React, aucun
//  `Date.now()` implicite) et se lisent depuis un banc sans DOM ni serveur.
//
//  CE QU'UN LECTEUR DOIT SAVOIR AVANT D'APPELER :
//    · `pflichtenFuer` rend `pflichten: null` quand aucune source interrogée
//      n'a répondu. Ce n'est PAS « aucune obligation » : `gemessen` vaut
//      `false`. `pflichten: []` veut dire « les sources ont parlé, rien ne
//      s'applique ». Les deux se montrent autrement.
//    · `deckungVon` rend TOUJOURS un des sept résultats du §5, jamais un
//      huitième, jamais `undefined`. Une source inaccessible rend
//      « Non évalué », jamais « Manquant ».
//    · `deckungsScore` porte les exigences bloquantes SÉPARÉMENT, et son
//      `anteil` ne mêle aucun inconnu à un fait.
//    · Les champs que le §16 laisse à le propriétaire (`freigabeAutoritaet`, `frist`,
//      `blockierend`) sortent `null` AVEC leur motif. `offeneEntscheidungen`
//      les compte pour qu'un écran les montre comme des décisions attendues et
//      non comme des manquements.
// ============================================================
export {
  // Le vocabulaire fermé.
  PFLICHT_ART, PFLICHT_ARTEN, GRUNDLAGE_PLAN, GRUNDLAGE_BEFUND,
  FAELLIG_VORHER, FAELLIG_NACHHER,
  QUELLE_STAND, QUELLEN_NAMEN, GRENZE,
  // La porte.
  pflichtenFuer, pflichtId, quelleStand, offeneEntscheidungen,
  NICHT_GEMESSEN,
} from "./registre.js";

export {
  // Les sept résultats du §5 : les codes, leur Wortlaut, leur phrase d'écran.
  DECKUNG, DECKUNG_ERGEBNISSE, DECKUNG_WORTLAUT, DECKUNG_SATZ,
  NICHT_ZULAESSIG,
  // La couverture, une par une et en bloc.
  deckungVon, deckungenVon, ausnahmeLesen,
  // Le score du §5.
  deckungsScore,
  // La file unique de décision (§9) — aucune seconde file.
  OEFFNET_ENTSCHEIDUNG, pflichtenQuellen, abschlussBedingung, betroffenePflichten,
} from "./deckung.js";
