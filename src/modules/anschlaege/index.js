// ============================================================
//  Module anschlaege — Schwarzes Brett (annonces + accusés de lecture).
//  Surface publique : composants, hooks, repository, logique pure, seed démo.
// ============================================================
export { default as SchwarzesBrett } from "./components/SchwarzesBrett.jsx";
export { default as MaAnschlaege } from "./components/MaAnschlaege.jsx";
// 05.09.2026 — S62 : le bandeau du Wochenplan. Il AVERTIT que l'homme n'a pas
// signé l'avis en vigueur ; il ne bloque jamais la planification.
export { default as AushangWarnung } from "./components/AushangWarnung.jsx";
export { useAnschlaege } from "./hooks.js";
export {
  anschlaegeRepository, seedeDemoAnschlaege,
  ANSCHLAEGE_KEY, LESUNGEN_KEY, ANSCHLAEGE_QK, LESUNGEN_QK, ANSCHLAEGE_TOPIC,
} from "./repository.js";
export {
  baueAnschlag, migriereBrett, anschlaegeFuer, alleAnschlaege,
  sichtbarFuer, istGueltig, leserTokens, leserId,
  hatGelesen, lesungenBilanz, ungeleseneAnzahl,
  // 05.09.2026 — S62 : qui, parmi les gens planifiés, doit encore signer.
  offeneLesebestaetigungen,
  ZIELGRUPPEN, ZIELGRUPPE_ALLE,
} from "./logic.js";
