// ============================================================
//  Module CLÔTURE DU MOIS (P8) — fermer le mois, et le tenir fermé.
// ============================================================
export { abschlussRepository, ABSCHLUSS_KEY } from "./repository.js";
export {
  ABSCHLUSS_STATUS, abschlussPruefung, schnappschuss,
  abweichungZumSchnappschuss, abschlussFehler,
  // n°238 : la porte DATEV du Büro écrit le MÊME vermerk que les quatre autres.
  abschlussVermerk, VERMERK_SPALTEN, vermerkFelder,
  // S99 (06.09) : « quels mois sont fermés ? » — une question que rien ne
  // posait au registre entier, et sans laquelle un mois clos ne se sent
  // nulle part ailleurs que sur le mois affiché.
  geschlosseneMonate,
} from "./logic.js";
export { default as MonatsAbschluss } from "./components/MonatsAbschluss.jsx";
