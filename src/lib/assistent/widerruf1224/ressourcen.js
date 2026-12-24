// JOSAN HANDELN 15 (A4, N3) — porte de l'aller → { porte du retour, phrase } : Fuhrpark, Kraftstoff, Material. Pur, lu par auftragLauf.js.
export const RESSOURCEN_WIDERRUF = Object.freeze({
  fahrzeugWegnehmen: { porte: "fahrzeugWegnehmenZurueck", text: "Das Fahrzeug der Person wieder zuordnen" },
  panneEintragen: { porte: "panneEintragenZurueck", text: "Die Panne wieder entfernen" },
  fahrzeugWiederDa: { porte: "fahrzeugWiederDaZurueck", text: "Panne und Status wieder wie vorher setzen" },
  tankanfrageFreigeben: { porte: "tankanfrageFreigebenZurueck", text: "Die Freigabe auf 0 € setzen" },
  tankanfrageAblehnen: { porte: "tankanfrageAblehnenZurueck", text: "Die Tankanfrage wieder öffnen" },
  rueckgabeAnnehmen: { porte: "rueckgabeAnnehmenZurueck", text: "Die Annahme aufheben; die Rückgabe gilt dann als abgelehnt" },
  rueckgabeBuchen: { porte: "rueckgabeBuchenZurueck", text: "Die gebuchte Rückgabe wieder entfernen" },
  artikelPreisSetzen: { porte: "artikelPreisSetzenZurueck", text: "Den alten Preis wieder eintragen" },
  fahrzeugKostenEintragen: { porte: "fahrzeugKostenEintragenZurueck", text: "Die eingetragenen Kosten wieder entfernen" },
  versicherungEintragen: { porte: "versicherungEintragenZurueck", text: "Den Vertrag wieder wie vorher setzen" },
  papierkorbHolen: { porte: "papierkorbHolenZurueck", text: "Wieder in den Papierkorb legen" },
  schadenBuchen: { porte: "schadenBuchenZurueck", text: "Den gebuchten Schaden oder Verlust wieder entfernen" },
});
