// « FRAG WILY » IM TEAM DES BÜROS · LES QUATRE PREMIÈRES QUESTIONS, par métier. Chacune est mot pour mot une phrase que Wily connaît pour ce profil
//  (lib/ki/beispiele1224.js) : le banc le vérifie. Elle part telle quelle, comme tapée ; rien n'est répondu ici. `icon` : LinienIcon.
const F = (id, icon, satz) => Object.freeze({ id, icon, satz });
const WICHTIG = F("wichtig", "stern", "Was ist heute wichtig?"), OFFEN = F("offen", "plan", "Welche Schichten sind noch offen?"), BESTAETIGT = F("bestaetigt", "check", "Wer hat seine Schicht noch nicht bestätigt?"),
  EINSPRINGEN = F("einspringen", "users", "Wer kann morgen einspringen?"), FEHLT = F("fehlt", "users", "Wer fehlt morgen?"), LN = F("ln", "unterschrift", "Welche Leistungsnachweise fehlen?"), RECHNUNG = F("rechnung", "euro", "Welche Rechnungen sind offen?"),
  ANTRAG = F("antrag", "inbox", "Welche Anträge sind offen?"), NACHWEIS = F("nachweis", "schild", "Welche Nachweise laufen demnächst ab?"), IST = F("ist", "clock", "Welche Ist-Zeiten fehlen noch?"), AUTO = F("auto", "auto", "Welche Fahrzeuge sind morgen frei?"),
  TUEV = F("tuev", "scan", "Welcher TÜV läuft demnächst ab?"), BELEG = F("beleg", "beleg", "Welche Tankbelege fehlen?"), BETT = F("bett", "bett", "Welche Betten sind frei?"), BRAUCHT = F("braucht", "haus", "Wer braucht in der nächsten Woche ein Bett?"),
  FAHRT = F("fahrt", "auto", "Wer hat noch keine Fahrt für morgen?"), MATERIAL = F("material", "box", "Welches Material fehlt?"), ZURUECK = F("zurueck", "verlauf", "Was ist überfällig zurück?"), ABWEICHUNG = F("abweichung", "alert", "Welche Abweichungen sind offen?"),
  WOCHE = F("woche", "chart", "Wie stehen die Wochenziele?"), BAUSTELLEN = F("baustellen", "baustelle", "Welche Baustellen laufen gerade?"), MASSNAHME = F("massnahme", "ziel", "Welche Maßnahmen sind überfällig?"), STUNDEN = F("stunden", "clock", "Wer hat die meisten Stunden im Plan?"), NACHTRAG = F("nachtrag", "vertrag", "Welche Nachträge sind fällig?"), SYSTEM = F("system", "einstellungen", "Wie geht es dem System?");
const JE = Object.freeze({
  chefin: [WICHTIG, OFFEN, RECHNUNG, WOCHE], einsatzleiter: [OFFEN, EINSPRINGEN, BESTAETIGT, WICHTIG], teamleiter: [FEHLT, BESTAETIGT, EINSPRINGEN, WICHTIG], master: [SYSTEM, WICHTIG, OFFEN, LN],
  lohn: [IST, ANTRAG, WICHTIG, FEHLT], verwaltung: [NACHWEIS, ANTRAG, FEHLT, WICHTIG], material: [MATERIAL, ZURUECK, FEHLT, WICHTIG], fuhrpark: [AUTO, TUEV, FAHRT, WICHTIG], kraftstoff: [BELEG, AUTO, TUEV, WICHTIG],
  unterkunft: [BETT, BRAUCHT, FEHLT, WICHTIG], fahrgemeinschaft: [FAHRT, AUTO, FEHLT, WICHTIG], statistiker: [STUNDEN, BAUSTELLEN, FEHLT, WICHTIG], lnb: [LN, BAUSTELLEN, FEHLT, WICHTIG],
  projektmanager: [BAUSTELLEN, NACHTRAG, FEHLT, WICHTIG], qm: [ABWEICHUNG, MASSNAHME, NACHWEIS, WICHTIG],
});
export const BUERO_PROFILE = Object.freeze(Object.keys(JE));
export const bueroFragen = (drole) => JE[drole] || [WICHTIG, FEHLT, BAUSTELLEN, WOCHE];
