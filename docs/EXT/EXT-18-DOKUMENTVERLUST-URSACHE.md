# EXT-18 · Root-Cause Dokumentverlust (state:dokumente 578 → 451)

Bank: `src/__tests__/w4/ext18-dokumentverlust-pglite.test.js` (PGlite, supabase.js + storage.js real, synthetische Daten).
Ergebnis: ROT auf 2168e92e2 (3.4) und ROT auf 7b6f59890 (3.5): 578 → 451, Spiegel `ausgangsdokumente` −127.

## Ablauf (Datei:Zeile auf 2168e92e2 · in Klammern 7b6f59890; storage.js-Zeilen in beiden gleich)
1. `src/lib/storage.js:741` `MEM[key]=val` — der Tab-Speicher hält die Liste seines LETZTEN Schreibens; erfolgreiche Lesungen aktualisieren MEM nicht.
2. `src/lib/storage.js:433/437` — eine Lesung fällt (Netz, Lesefrist 30 s bei 3,4 MB): `sGet` liefert MEM (alt) und parkt die gelesene (frische) Version (`storage.js:253` `zuletztBekannt`). → alte Liste + frische Version.
3. `src/lib/storage.js:754` holt die geparkte Version zurück; `src/supabase.js:803 (3.5: 814)` `dokument_setzen` setzt das eine Dokument in die SERVER-Liste (hier noch kein Verlust).
4. `src/supabase.js:894-901 (3.5: 905-912)` (P5a-Lesepuffer, Schleife `for (const name of ["set","setTeil"])`): nach `setTeil` wird die Liste DES TABS unter der neuen Serverversion gepuffert („dont la relecture normalisée est celle du serveur“ — hier falsch). Puffer vergiftet: jede Relektüre (`supabase.js:879 (3.5: 890)`, `version=neq.<v>`) liefert 0 Zeilen und die alte Liste, solange niemand sonst schreibt.
5. Erstes Schreiben der GANZEN Liste mit der richtigen Version: Replay der Warteschlange (`storage.js:1403`, `window.storage.set` ohne `teil`) nach einem vorübergehenden Fehler von `dokument_setzen`, oder Rückfall setTeil→set (`supabase.js:809 (3.5: 820)`). Der CAS passt, die alte Liste wird geschrieben; `kvs_dokumente` löscht die fehlenden Zeilen hart.

Verstärker: Schritt 4 macht aus einer einmaligen veralteten Lesung einen dauerhaften Zustand. Quelle der veralteten Liste in der Bank: Schritt 2 (Offline-Rückfall auf MEM). Weitere Quellen mit gleicher Wirkung (nicht separat gebankt): `storage.js:424` (Wert aus der Warteschlange + frische Version), `storage.js:400` (Echo: alter Wert, neuere Version).

Ausgeschlossen: Köpfe (`koepfe.js` schreibt nicht), Tabellen-Lesetür (`kvLeseQuellen.js:45` dokumente gesperrt), Kaskade (`baustelleCascade.js:1363` hinterließe `baustelle_geloescht`-Spur; nicht im Vorfall).
