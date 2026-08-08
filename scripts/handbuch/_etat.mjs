// Sonde jetable : etat francais courant des termes metier a harmoniser.
import { setActiveLang, ttFor } from "../../src/i18n.js";
setActiveLang("fr");
const groupes = {
  "Mission (Schicht)": ["Schicht", "Schichten", "Ausfallschicht", "Einsatz", "Einsätze", "Meine Schichten"],
  "Justificatif de prestation": ["Leistungsnachweis", "Leistungsnachweise", "Leistungszeitraum", "LN", "Nachweis"],
  "Carburant": ["Tankbeleg", "Tankbelege", "Kraftstoff", "Belege & Konten"],
  "Prevu / Realise": ["Soll", "Ist", "Soll-Ist", "Plan"],
  "Collaborateur": ["Mitarbeiter", "bei Mitarbeiter", "Auto ↔ Mitarbeiter", "Mitarbeiter-Ansicht", "Mitarbeiter-Dokumente"],
  "Manquants": ["Bestätigung", "Kasten", "Abwesenheiten", "Fahrgemeinschaft", "Bereitlegen",
    "Projektmanagement", "Willkommen zurück"],
  "Divers a verifier": ["Fahrten", "Bestand", "Klärung", "Klärungen", "Disposition", "Erlöse",
    "Prüfung", "Rückgabe", "Ereignis", "Ereignisse", "Konditionen", "Stammdaten"],
};
for (const [titre, mots] of Object.entries(groupes)) {
  console.log("\n" + titre.toUpperCase());
  for (const m of mots) {
    const t = ttFor("fr", m);
    console.log("   " + m.padEnd(24) + (t === m ? "— aucune traduction —" : t));
  }
}
