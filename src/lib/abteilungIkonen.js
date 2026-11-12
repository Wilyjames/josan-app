// ============================================================
//  09.11.2026 · FIX-TEAM — ORDRE DE LE PROPRIÉTAIRE (relayé par A 00:12Z) : « chaque Abteilung a son émoticône ».
//  Fini les initiales (LN, DI, KR, EI) : un avatar ROND, une COULEUR par service, un PICTOGRAMME blanc —
//  comme les avatars BS-014 / Alle Mitarbeiter de la maquette (maquettes/kommunikation/p/team-app.html#ma).
//
//  UNE SEULE TABLE, partagée : le Team du Mitarbeiter (maTeamB1) ET la Dispo (KOMM-11) la lisent ; aucun
//  écran ne recopie une couleur ou un pictogramme. Module NEUTRE (src/lib, aucune dépendance d'écran).
//
//  Clés = les ids de CHAT_ABTEILUNGEN (modules/chat/logic.js) + les interlocuteurs qui ne sont pas des
//  Abteilungen mais s'affichent comme elles (disposition, qualitaet, brett, sakra, alle).
//  `farbe` : couleur pleine du disque (le pictogramme est blanc dessus : contraste ≥ 4,5:1, banc) ;
//  `pfad` : chemin SVG 24×24 (viewBox 0 0 24 24), une seule forme pleine.
// ============================================================

export const ABTEILUNG_IKONEN = Object.freeze({
  einsatzleitung: { label: "Einsatzleitung", farbe: "#C2410C", motiv: "Helm",
    pfad: "M12 4c-3.87 0-7 3.13-7 7v2H3v2h18v-2h-2v-2c0-3.87-3.13-7-7-7zm-1 2.07V10h2V6.07c2.84.48 5 2.94 5 5.93v1H6v-1c0-2.99 2.16-5.45 5-5.93zM4 17h16v2H4z" },
  disposition: { label: "Disposition", farbe: "#0F766E", motiv: "Kalender",
    pfad: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11zM7 11h5v5H7z" },
  kraftstoff: { label: "Kraftstoff", farbe: "#B91C1C", motiv: "Zapfsäule",
    pfad: "M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5zm6 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" },
  ln: { label: "LN-Management", farbe: "#1D4ED8", motiv: "Dokument",
    pfad: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" },
  material: { label: "Materialwirtschaft", farbe: "#92400E", motiv: "Kiste",
    pfad: "M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-5 12H9v-2h6v2zm5-7H4V4l16-.02V7z" },
  verwaltung: { label: "Verwaltung", farbe: "#475569", motiv: "Gebäude",
    pfad: "M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z" },
  lohn: { label: "Lohnbuchhaltung", farbe: "#6D28D9", motiv: "Euro",
    pfad: "M15 18.5c-2.51 0-4.68-1.42-5.76-3.5H15l1-2H8.58c-.05-.33-.08-.66-.08-1s.03-.67.08-1H15l1-2H9.24C10.32 6.92 12.5 5.5 15 5.5c1.61 0 3.09.59 4.23 1.57L21 5.3C19.41 3.87 17.3 3 15 3c-3.92 0-7.24 2.51-8.48 6H3l-1 2h4.06c-.04.33-.06.66-.06 1s.02.67.06 1H3l-1 2h4.52c1.24 3.49 4.56 6 8.48 6 2.31 0 4.41-.87 6-2.3l-1.78-1.77c-1.13.98-2.6 1.57-4.22 1.57z" },
  fuhrpark: { label: "Fuhrpark", farbe: "#0E7490", motiv: "Lkw",
    pfad: "M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" },
  unterkunft: { label: "Unterkunft", farbe: "#BE185D", motiv: "Bett",
    pfad: "M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z" },
  fahrgemeinschaft: { label: "Fahrgemeinschaft", farbe: "#0369A1", motiv: "Auto",
    pfad: "M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" },
  chefin: { label: "Geschäftsführung", farbe: "#1E293B", motiv: "Aktentasche",
    pfad: "M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" },
  qualitaet: { label: "Qualitätsstelle", farbe: "#15803D", motiv: "Schild",
    pfad: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" },
  brett: { label: "Schwarzes Brett", farbe: "#4338CA", motiv: "Pinnnadel",
    pfad: "M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z" },
  sakra: { label: "Sakra-Kanal", farbe: "#7E22CE", motiv: "Schild mit Haken",
    pfad: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z" },
  alle: { label: "Alle Mitarbeiter", farbe: "#047857", motiv: "Gruppe",
    pfad: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" },
});

/** Pas de nom : un rond neutre et la silhouette « Gruppe » — jamais d'initiales. */
export const ABTEILUNG_IKONE_LEER = Object.freeze({ label: "", farbe: "#64748B", motiv: "Gruppe", pfad: ABTEILUNG_IKONEN.alle.pfad });

const NACH_LABEL = new Map(Object.entries(ABTEILUNG_IKONEN).map(([id, v]) => [v.label.toLowerCase(), id]));

/** L'icône d'un interlocuteur, par id (« kraftstoff ») ou par libellé (« Kraftstoff », « Qualitätsstelle »). */
export function abteilungIkone(idOderLabel) {
  const k = String(idOderLabel || "").trim();
  if (ABTEILUNG_IKONEN[k]) return ABTEILUNG_IKONEN[k];
  const id = NACH_LABEL.get(k.toLowerCase());
  return id ? ABTEILUNG_IKONEN[id] : ABTEILUNG_IKONE_LEER;
}
