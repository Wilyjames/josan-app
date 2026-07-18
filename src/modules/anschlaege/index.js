// ============================================================
//  Module anschlaege — Schwarzes Brett (annonces + accusés de lecture).
//  Surface publique : composants, hooks, repository, logique pure, seed démo.
// ============================================================
export { default as SchwarzesBrett } from "./components/SchwarzesBrett.jsx";
export { default as MaAnschlaege } from "./components/MaAnschlaege.jsx";
export { useAnschlaege } from "./hooks.js";
export {
  anschlaegeRepository, seedeDemoAnschlaege,
  ANSCHLAEGE_KEY, LESUNGEN_KEY, ANSCHLAEGE_QK, LESUNGEN_QK, ANSCHLAEGE_TOPIC,
} from "./repository.js";
export {
  baueAnschlag, migriereBrett, anschlaegeFuer, alleAnschlaege,
  sichtbarFuer, istGueltig, leserTokens, leserId,
  hatGelesen, lesungenBilanz, ungeleseneAnzahl,
  ZIELGRUPPEN, ZIELGRUPPE_ALLE,
} from "./logic.js";
