// JOSAN HANDELN 12 — porte de l'aller → { porte du retour, phrase } : Plan, Unterkunft, Fahrgemeinschaft, Fahrzeuge. Pur, lu par auftragLauf.js.
export const HAUS_WIDERRUF = Object.freeze({
  unterkunftBelegen: { porte: "unterkunftBelegenZurueck", text: "Die neuen Einträge in der Unterkunft wieder entfernen" },
  unterkunftAuszug: { porte: "unterkunftAuszugZurueck", text: "Den Auszug zurücknehmen" },
  unterkunftAnlegen: { porte: "unterkunftAnlegenZurueck", text: "Die neue Unterkunft wieder entfernen" },
  unterkunftVerlaengern: { porte: "unterkunftVerlaengernZurueck", text: "Den Aufenthalt wieder auf das alte Ende setzen" },
  fahrtMitfahrerSetzen: { porte: "fahrtMitfahrerSetzenZurueck", text: "Das Auto wieder so besetzen wie vorher" },
  fahrtAngabenSetzen: { porte: "fahrtAngabenSetzenZurueck", text: "Abfahrt und Treffpunkt wieder so eintragen wie vorher" },
  unterkunftBettSetzen: { porte: "unterkunftBettSetzenZurueck", text: "Das frühere Bett wieder eintragen" },
  unterkunftAufenthaltStornieren: { porte: "unterkunftAufenthaltStornierenZurueck", text: "Den Aufenthalt wieder eintragen" },
  unterkunftVertragBis: { porte: "unterkunftVertragBisZurueck", text: "Den Vertrag wieder auf das alte Ende setzen" },
  unterkunftVertragBeenden: { porte: "unterkunftVertragBeendenZurueck", text: "Den Vertrag wieder öffnen" },
  fahrtFahrerSetzen: { porte: "fahrtFahrerSetzenZurueck", text: "Den früheren Fahrer wieder eintragen" },
  fahrtenPlanen: { porte: "fahrtenPlanenZurueck", text: "Die neuen Fahrten und Vorschläge zurücknehmen" },
  fahrtenAnpassen: { porte: "fahrtenAnpassenZurueck", text: "Die Fahrten wieder so eintragen wie vorher" },
  planSchichtAnlegen: { porte: "planSchichtAnlegenZurueck", text: "Die neue Schicht wieder entfernen" },
  zielPlanUebernehmen: { porte: "zielPlanUebernehmenZurueck", text: "Die neue Baustelle mit ihrem Team wieder aus dem Plan nehmen" },   // ZWILLING-SMART-4 24.12 (zielPlan1224/uebernehmen.js)
  versicherungsmeldungVorbereiten: { porte: "versicherungsmeldungZurueck", text: "Die vorbereitete Meldung wieder entfernen" },
});
