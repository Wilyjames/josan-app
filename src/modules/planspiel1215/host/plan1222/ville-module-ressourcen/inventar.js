// PLANSPIEL 1222 · ville-module-ressourcen/ — la part de K3 dans l'inventaire commun (ville-module/inventar.js). Les gestes sont ceux de
//  hand/katalog.js pour le même objet ; [] = aucune geste dans la ville, on ouvre le module.
const q = (konzept, objekt, etappe, gesten = [], simulation = []) => Object.freeze({ konzept, objekt, etappe, gesten, simulation });
export const ANGABEN_K3 = Object.freeze({
  fuhrpark: q(["fuhrpark"], "Fahrer und Fahrzeug einer Schicht", "g4", ["fahrzeug.zuordnen"], ["tuevAb", "fuehrerscheinAb", "panne"]),
  fahrgemeinschaft: q(["fahrgemeinschaft"], "Fahrgemeinschaft", "g4", ["fahrt.mitfahren", "fahrt.aussteigen", "fahrt.fahrer"]),
  material: q(["material"], "Artikel oder Rückgabe", "g4", ["material.ausgeben"], ["materialFehlt"]),
  unterkunft: q(["unterkunft"], "Buchung", "g4", ["unterkunft.belegen", "unterkunft.aendern", "unterkunft.ausziehen"], ["unterkunftWeg"]),
  stammdaten: q(["verwaltung", "stammdaten", "pflichten"], "Nachweis oder Unterweisung einer Person", "g4", [], ["nachweisAb", "aufnahme"]),
  datencenter: q(["dateien", "datencenter"], "Dokument", "quer"),
  dokumentation: q(["dokumentation"], "Archivierte Dokumentation", "quer"),
  audit: q(["audit"], "Abweichung", "quer"),
  notation: q(["notation"], "Vorgeschlagener Punkt", "quer"),
  rechte_konto: q(["rechte", "konto"], "Konto oder Zuständigkeit", "quer"),
  verlauf: q(["papierkorb", "rueckgaengig", "verlauf"], "Eintrag im Verlauf", "quer"),
  notifications: q(["notifications"], "Mitteilung", "quer"),
  chat: q(["chat"], "Nachricht oder Aufgabe", "quer"),
  assistent: q(["assistent"], "Vorbereitung", "quer"),
  erfahrung: q(["smart", "erfahrung"], "Lehre", "quer"),
  diagnose: q(["diagnose"], "Messung oder Fehler", "quer"),
});
