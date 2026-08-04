// Unterkunft (cahier §9, Bloc 3.1) — façade du module.
export { unterkunftRepository, UNTERKUNFT_KEY, UNTERKUNFT_QK } from "./repository.js";
export {
  belegungAm, auslastungAm, maUnterkunftAm, kostenJeKopf,
  verschwendung, doppelBelegungen, unterkunftFehler, deckt,
  unterkunftFuerBaustelle, tagVorher, aktivAb, monateVon, zahlungsStand,
} from "./logic.js";
export { default as UnterkunftBereich } from "./components/UnterkunftBereich.jsx";
