# `statistik:quartal_sprung` — ENTFÄLLT, siehe `gf:cockpit_periode`

GF-06 (train 41). Diese Fiche beschrieb einen eigenen Schalter der Statistik für den Quartals-Hinweis
der Monatsansicht (« Gesamt — alle geladenen Wochen · Q4/2026 »).

Entscheidung M4 (…6nak, 14.11.2026) : EIN Träger (C1a, GF-Cockpit), EIN Schlüssel :
`read_from["gf:cockpit_periode"]`, gelesen von `src/modules/koordination/gfPeriode.js` (`gfCockpitPeriodeAn`).
`statistik/MonatView.jsx` liest diesen Leser ; `statistik:quartal_sprung` wird nirgends mehr gelesen
und darf nie gesetzt werden.

Umlegen / Zurück : siehe die Fiche von `gf:cockpit_periode` (C1a).
