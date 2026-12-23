/* ---------- Fassung: steht auf jedem Bild ---------- */
{ const f = document.createElement('div'); f.id = 'fassung'; f.textContent = 'Fassung ' + VERSION + ' · Kopie vom ' + DATUM + ', ' + UM + ' Uhr'; document.body.appendChild(f); window.VERSION = VERSION; }
/* Die Wege jedes Falls kommen ab jetzt aus der Rechnung (Ausgangsstand: beim Bauen mit demselben Rechner gerechnet). */
fallGleich();
