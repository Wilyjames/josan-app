// Fahrgemeinschaft (cahier §9, Bloc 3.2) — façade du module.
export { fahrgemeinschaftRepository, FAHRG_KEY, FAHRG_QK } from "./repository.js";
export {
  freiePlaetze, ueberbelegt, fahrtenNach, maFahrtAm, doppelFahrer,
  zusammenlegungsVorschlaege, leerfahrten, fahrtFehler,
} from "./logic.js";
export { default as FahrgemeinschaftBereich } from "./components/FahrgemeinschaftBereich.jsx";
