// JOSAN HANDELN 12 — porte de l'aller → { porte du retour, phrase } : Plan, Unterkunft, Fahrgemeinschaft, Fahrzeuge. Pur, lu par auftragLauf.js.
export const HAUS_WIDERRUF = Object.freeze({
  unterkunftBelegen: { porte: "unterkunftBelegenZurueck", text: "Die neuen Einträge in der Unterkunft wieder entfernen" },
  unterkunftAuszug: { porte: "unterkunftAuszugZurueck", text: "Den Auszug zurücknehmen" },
  fahrtenPlanen: { porte: "fahrtenPlanenZurueck", text: "Die neuen Fahrten und Vorschläge zurücknehmen" },
  fahrtenAnpassen: { porte: "fahrtenAnpassenZurueck", text: "Die Fahrten wieder so eintragen wie vorher" },
 zielPlanUebernehmen: { porte: "zielPlanUebernehmenZurueck", text: "Die neue Baustelle mit ihrem Team wieder aus dem Plan nehmen" },   // ZWILLING-SMART-4 24.12 (zielPlan1224/uebernehmen.js)
  versicherungsmeldungVorbereiten: { porte: "versicherungsmeldungZurueck", text: "Die vorbereitete Meldung wieder entfernen" },
});
