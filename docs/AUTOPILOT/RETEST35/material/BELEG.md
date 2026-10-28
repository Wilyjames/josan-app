# RETEST 3.5 · Kreislauf 6 Material · Ziel-SHA 6553202c3

Staging: https://josan-app-staging.josan-cockpit.workers.dev · 28.10.2026 · helles Thema · Desktop 1280 / Telefon 390 · Rollen material, master.
Nur gelesen: kein „übernehmen“, kein „alle übernehmen“, keine Daten angelegt oder geändert.

## Version
Die Cloudflare-Versions-ID (491b1039) ist von außen nicht ablesbar (kein Versionsstempel in der App, `/version.json` liefert die Startseite).
Inhaltsprüfung des ausgelieferten Bundles: „Artikelcode nicht eindeutig“, `mat.inventar.code-doppelt`, „kein Bestand“, `hm-auto` sind enthalten (Stand 6553202c3).

## Schritt 1 · „kein Bestand“ ohne Vorschlag (Material → Woche (bearbeiten) → 📋 Bedarf aus der Historie)
Alle Baustellen KW 37–KW 49 geöffnet (material 1280 vor+zurück, material 390, master 1280, master 390).
Einzige Vorschläge: VT2609-B04 Saarbrücken (KW 43, KW 48), Artikel „VT2609 BE · Probe 20260917T060623“, ohne Marke, „alle übernehmen“ vorhanden.
Ein Vorschlag mit verfügbarem Bestand 0 kommt in den Staging-Daten nicht vor → die Marke „kein Bestand“ und das Überspringen durch „alle übernehmen“ sind auf Staging NICHT beobachtbar.
KW 45 ohne Vorschlag ist folgerichtig: keine Baustelle mit Material in KW 44 kommt in KW 45 wieder vor (`kw-abgleich.mjs`).
Belege: `11-vorschlag-mit-bestand-{material-1280,material-390,master-1280,master-390}.png`

## Schritt 2 · Doppelte Codes im Inventar (Material → Bestand & Radar)
Warnung sichtbar, alle vier Läufe gleich: „⚠ Artikelcode nicht eindeutig — Etikett und Scan treffen mehrere Artikel: M-SIGNAL (EL6 Signal / VT2609 Signalmittel) · M-MAGNET (FA Magnet / Gleismagnet bis 1000 Hz)“.
Belege: `20-inventar-code-doppelt-{material-1280,material-390,master-1280,master-390}.png`

Skripte: `scripts/retest35/material/` (`pruefen.mjs <rolle> <breite> [vor|zurueck] [wochen]`, `kw-abgleich.mjs`, `wochen.mjs`).
