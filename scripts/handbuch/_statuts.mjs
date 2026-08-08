// Sonde jetable : ce que l'application affiche en francais pour les statuts et
// les mots qui subsistent dans le contenu des notices.
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");
const mots = ["durchgeführt", "Durchgeführt", "geprüft", "Geprüft", "bestätigt", "Bestätigt",
  "überfällig", "Überfällig", "prüfen", "fällig", "bestätigen", "zurück", "zurückgebracht",
  "verfügbar", "Verfügbar", "demnächst", "TÜV", "TÜV & Wartung", "Türk", "grün", "gültig",
  "gelöscht", "hinzufügen", "zurücknehmen", "Rückmeldungen", "läuft", "Läuft", "offen", "erledigt",
  "abgeschlossen", "geplant", "eingereicht", "genehmigt", "abgelehnt"];
for (const m of mots) {
  const t = ttFor("fr", m);
  console.log((t === m ? " =  " : " >  ") + m.padEnd(20) + (t === m ? "(aucune traduction)" : t));
}
