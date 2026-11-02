// ============================================================
//  Module anschlaege — Schwarzes Brett (annonces + accusés de lecture).
//  Surface publique : composants, hooks, repository, logique pure, seed démo.
// ============================================================
// 26.10.2026 · P20 : SchwarzesBrett non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 26.10.2026 · P20 : MaAnschlaege non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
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
  brettMigrationErlaubt,
  // R3.3 — Signatur je Person : la clé de lecture du bureau.
  dispoLeser,
} from "./logic.js";
