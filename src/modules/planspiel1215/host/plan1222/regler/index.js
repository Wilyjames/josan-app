// PLAN 1222 · REGLER — la seule porte d'entrée pour les autres fenêtres (contrat : ./_vertrag.js).
export { GRUPPEN, ARTEN, STUFEN_TEXT, HERKUNFT_TEXT, TEXT, reglerPruefen } from "./_vertrag.js";
export { reglerLesen, reglerRechte } from "./lesen.js";
export { reglerKatalog, reglerNach, reglerNurFuer, reglerFuer, reglerSuchen } from "./katalog.js";
export { reglerUebernehmen, reglerZurueck, wertPruefen } from "./schreiben.js";
export { reglerWirkung } from "./wirkung.js";
export { querSaetze } from "./quer1226.js";
export { zieleListe, wegeZumZiel } from "./wege.js";
export { kundenListe, reglerFuerKunde, kundeUebernehmen, kundeZurueck } from "./kunde.js";
export { reglerVerlauf } from "./verlauf.js";
