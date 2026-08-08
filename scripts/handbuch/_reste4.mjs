// Sonde jetable : mots composes allemands restants — ce que l'app en dit.
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");
const mots = ["Kleidung", "PSA & Kleidung", "Entscheidungscenter", "Echtdaten", "Auswertung",
  "Bearbeitung", "Sammelrechnung", "Sammelrechnungen", "Krankmeldungen", "Pauschalisierung",
  "Einstellungen", "Wirkung", "Testumgebung", "Eintragung", "Ablaufdaten", "Abwesenheit",
  "Sicherheit", "Bescheinigung", "Wartung", "Verfolgung", "Tauglichkeit", "Wochen"];
for (const m of mots) {
  const t = ttFor("fr", m);
  console.log((t === m ? " =  " : " >  ") + m.padEnd(22) + (t === m ? "(aucune traduction)" : t));
}
