// JOSAN HANDELN 12 — porte de l'aller → { porte du retour, phrase } : les ordres du Mitarbeiter. Pur, lu par auftragLauf.js. Un Tankbeleg envoyé ne se reprend pas : la carte le dit avant le « Ja ».
export const MA_WIDERRUF = Object.freeze({
  maSchichtBestaetigen: { porte: "maSchichtUnsicher", text: "Deine Zusage zurücknehmen: die Schicht steht dann auf „unsicher“" },
  maSchichtNochUnsicher: { porte: "maSchichtBestaetigen", text: "Diese Schicht jetzt bestätigen" },
  maSchichtAblehnen: { porte: "maDochKommen", text: "Der Einsatzleitung melden, dass du doch kommst" },
  maAbsage: { porte: "maDochKommen", text: "Der Einsatzleitung melden, dass du doch kommst" },
  maMitfahrtJa: { porte: "maMitfahrtJaZurueck", text: "Deine Zusage zur Mitfahrt zurücknehmen" },
  maIstZeit: { porte: "maIstZeitZurueck", text: "Deine Ist-Zeit wieder auf den alten Stand setzen" },
  maAntragSenden: { porte: "maAntragZurueck", text: "Den Antrag zurückziehen, solange niemand entschieden hat" },
  maMaterialFehlt: { porte: "maMaterialFehltZurueck", text: "Die Meldung zum Material zurückziehen" },
  maTausch: { porte: "maTauschZurueck", text: "Die Tauschanfrage zurückziehen, solange niemand entschieden hat" },
  maAnliegen: { porte: "maAntragZurueck", text: "Dein Anliegen zurückziehen, solange niemand entschieden hat" },
  maAbweichung: { porte: "maAbweichungZurueck", text: "Zur Meldung nachtragen, dass sie zurückgenommen ist" },
});
