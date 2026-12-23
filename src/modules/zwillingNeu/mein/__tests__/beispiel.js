// Exemple INVENTÉ, de la forme de kern/liste.js (Z0) : aucun vrai nom, aucune vraie Baustelle.
const E = (id, was, wo, wann, warumDu, folge, bis, text, dringend = false) => ({ id, art: "fall", was, wo, wann, warumDu, folge, bis, dringend, ziel: { text, view: "plan", id }, quelle: "beispiel" });
export const BUERO = {
  eintraege: [
    E("f1", "Tom Beispiel fehlt, kein Ersatz", "Baustelle Nordhafen", "Do 24.12.2026, 07:00", "Du planst diese Baustelle.", "Ohne Ersatz fehlen 8 Stunden.", "heute 14:00", "Ersatz auswählen", true),
    E("f2", "Fahrer für 3 Personen fehlt", "Baustelle Lindenweg", "Do 24.12.2026, 06:15", "Du teilst die Fahrten ein.", "Ohne Fahrer kommt das Team nicht an.", "heute 16:00", "Fahrer einteilen", true),
    E("f3", "Leistungsnachweis ohne Unterschrift", "Baustelle Schulstraße", "Mo 21.12.2026", "Du betreust den Kunden.", "Ohne Unterschrift geht keine Rechnung raus.", "24.12.2026", "Unterschrift anfordern"),
    E("f4", "Urlaubsantrag von Mia Muster", "3 Tage", "ab Mo 04.01.2027", "Du entscheidest über Urlaub.", "Ohne Antwort bleibt der Plan offen.", "28.12.2026", "Antrag entscheiden"),
    E("f5", "Bett für Jan Probe fehlt", "Unterkunft Ost", "ab Mo 04.01.2027", "Du verteilst die Betten.", "Ohne Bett kann Jan Probe nicht anreisen.", "30.12.2026", "Bett zuteilen"),
    E("f6", "Hebebühne zurückgeben", "Baustelle Nordhafen", "Mi 30.12.2026", "Du hast sie bestellt.", "Danach kostet sie weiter Miete.", "30.12.2026", "Rückgabe planen"),
  ],
  gruppen: [{ thema: "Angaben bei Mitarbeitern ergänzen", anzahl: 24, geste: "Prüfen", ziel: { view: "stamm" } }, { thema: "Dokument anfordern", anzahl: 9, geste: "Prüfen", ziel: { view: "dokumente" } }],
  danach: [{ id: "d1", wann: "24.12.", was: "Wochenplan KW 53 freigeben", wo: "12 Baustellen" }, { id: "d2", wann: "28.12.", was: "TÜV für den Transporter", wo: "Fuhrpark" }],
  nichtGelesen: [],
};
export const MITARBEITER = {
  eintraege: [
    E("m1", "Schicht bestätigen", "Baustelle Nordhafen", "Do 24.12.2026, 07:00", "Du bist eingeteilt.", "Ohne deine Antwort sucht das Büro Ersatz.", "heute 15:00", "Schicht bestätigen", true),
    E("m2", "Leistungsnachweis abgeben", "Baustelle Schulstraße", "Mo 21.12.2026", "Du hast dort gearbeitet.", "Ohne Nachweis fehlen dem Büro deine Stunden.", "24.12.2026", "Nachweis abgeben"),
  ],
  gruppen: [], danach: [{ id: "d1", wann: "28.12.", was: "Nächste Schicht, 07:00", wo: "Baustelle Lindenweg" }], nichtGelesen: [],
};
export const GETAN = [
  { id: "g1", um: "07:10", was: "Team über neue Startzeit informiert", wo: "Baustelle Lindenweg", rueck: false },
  { id: "g2", um: "08:35", was: "Aufgabe für Materialbestellung angelegt", wo: "Baustelle Nordhafen", rueck: true },
];
export const GETAN_MA = [{ id: "g1", um: "07:05", was: "An deine Schicht erinnert", wo: "Baustelle Nordhafen", rueck: false }];
