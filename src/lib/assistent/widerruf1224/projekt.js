// JOSAN HANDELN 12 — porte de l'aller → { porte du retour, phrase } : Projekte, Leistungsnachweise, Qualität, Dokumente, Berichte. Pur, lu par auftragLauf.js.
export const PROJEKT_WIDERRUF = Object.freeze({
  projektAnlegen: { porte: "projektAnlegenWeg", text: "Das neue Projekt wieder löschen" },
  projektAbschliessen: { porte: "projektWiederOeffnen", text: "Das Projekt wieder aus dem Archiv holen" },
  nachtragErfassen: { porte: "nachtragStornieren", text: "Den Nachtrag stornieren" },
  kundenterminAnlegen: { porte: "kundenterminWeg", text: "Den Termin wieder aus deinen Aufgaben nehmen" },
  lnVorbereiten: { porte: "lnVorbereitetWeg", text: "Die neuen Leistungsnachweise ins Archiv legen" },
  scanZuordnen: { porte: "scanZuordnungWeg", text: "Die Zuordnung des Scans wieder lösen" },
  auditProbeFesthalten: { porte: "auditProbeWeg", text: "Die Audit-Probe wieder aus deinen Aufgaben nehmen" },
  lehreFesthalten: { porte: "lehreWeg", text: "Die Lektion wieder schließen" },
  meldungEntwerfen: { porte: "meldungEntwurfWeg", text: "Den Entwurf wieder aus deinen Aufgaben nehmen" },
  monatsberichtSenden: { porte: "monatsberichtWeg", text: "Den Monatsbericht wieder löschen" },
  projektFeldAendern: { porte: "projektFeldZurueck", text: "Die Angabe am Projekt wieder zurücksetzen" },
  nachtragSchritt: { porte: "nachtragSchrittZurueck", text: "Den Nachtrag wieder einen Schritt zurücksetzen" },
  nachtragAngabe: { porte: "nachtragAngabeZurueck", text: "Den Nachtrag wieder wie vorher eintragen" },
  varianteAnnehmen: { porte: "varianteAnnahmeWeg", text: "Die Variante wieder verwerfen" },
  varianteFesthalten: { porte: "varianteWeg", text: "Die Variante wieder verwerfen" },
});
