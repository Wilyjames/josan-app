# Schalter `projekte:nachtrag_modell_1203` — Nachtrag-Modell (nur das Modell der Eigentümerin)

03.12.2026, M11. Branche `m11/nachtrag-modell-1203`. Client-Schalter (`read_from`), Standard AUS.
Spezifikation: Bus `coord/bus-1111`, `travail/M3/NACHTRAG-MODELL-1203.md` (§1–§6 Arbeitsmappe, §7 Entscheidungen M3).

## Wirkung (AN **und** Projekt mit `nachtragModell: true`)
- Ein Rechenkern: `src/modules/projekte/nachtragModell.js` (rein, Cent-Ganzzahlen, `heute` als Parameter).
- Projekte & Nachträge zeigt für dieses Projekt nur die Ansichten des Modells (zweite Zeile `.seg2`): Cockpit ·
  Alarm-Zentrale · Nachträge · NT-Antrag · Los … · LV · Parameter (`components/NachtragModellPanel.jsx`).
- Nicht mehr angezeigt für dieses Projekt: Nachtrags-Kandidaten, Forecast, `nachtragErkennen`, T51-Register, Karten der
  Nachträge (deren Gesten PDF, Bearbeiten, Zahlung, Nachweis, abgerechnet im Menü « … » je Nachtrag). Keine Daten gelöscht.
- Der Haken « Nachtrag-Modell für dieses Projekt » (Parameter): nur die Leitung; Server-Garde im Feldschutz `trg_18d` (M9).

## AUS
Das Werk von gestern, byte-gleich (Bank `nachtrag-modell-1203-aus-md5`: 36 md5-Paare Prod ↔ Branche).

## Bänke
`src/modules/projekte/__tests__/nachtrag-modell-1203-{moteur,ecrans,gesten,preisfix,aus-md5}.test.*`
