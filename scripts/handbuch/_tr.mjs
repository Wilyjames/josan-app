// Sonde jetable : que devient chaque terme d'ecran une fois l'app en francais ?
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");
const mots = ["Schicht", "Schichten", "Bestätigung", "Bestätigungen", "Leistungsnachweis", "Wochenplan",
  "Antrag", "Anträge", "Tankbeleg", "Baustelle", "Baustellen", "Mitarbeiter", "Kasten", "Krankmeldung",
  "Urlaub", "Lohn", "Fahrzeug", "Material", "Verwaltung", "Einsatzleitung", "Kraftstoff", "Datencenter",
  "Verlauf", "Zuordnung", "Kostenmodell", "Rentabilität", "Fuhrpark", "Teamleiter", "Geschäftsführung",
  "Administrator", "Sakra", "Projektmanagement", "Lohnbuchhaltung", "Statistiker", "Wochen-Übersicht",
  "Durchführung", "Abwesenheiten", "Unterkunft", "Fahrgemeinschaft", "Bericht", "Bereitlegen",
  "Meine Aufgaben", "Mein Arbeitstag", "Anmelden", "Abmelden", "Willkommen zurück"];
let inchanges = 0;
for (const m of mots) {
  const t = ttFor("fr", m);
  if (t === m) inchanges++;
  console.log((t === m ? " =  " : " >  ") + m.padEnd(20) + (t === m ? "(inchangé)" : t));
}
console.log(`\n${inchanges} termes sur ${mots.length} restent en allemand en mode français`);
