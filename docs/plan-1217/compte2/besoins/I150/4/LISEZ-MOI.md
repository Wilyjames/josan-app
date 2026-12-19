# 4 — ergebnis-1218 ① (4/5 → 5/5, UTC = Berlin) — zone interdite : patch seulement

**Cause.** Le parcours « aucun fichier hors de ergebnis/ n'importe l'écran » descend aussi dans les `__tests__`. Trois **bancs** importent l'écran pour le rendre :
- `src/__tests__/c2-aus-octet-global-1219/…` (8d00abc3d1, I132) ;
- `src/modules/v2/__tests__/rechte-v2-weitere-1219.test.jsx` (602376c893, C2-RECHTE E7) ;
- `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` (d5ad28b54b, C2-ZUGANG F12).

Le seul importeur de l'**app** reste `ansicht/zwilling/V2Zwilling.jsx`.

**Correctif `01`.** Le parcours exclut `__tests__` et `*.test.*`, comme la garde « AUS = l'app identique » de zeit.test. La liste attendue reste la même : un seul hôte.

**Contre-épreuve.** Un vrai fichier d'app, `src/modules/zz_gegenprobe.js`, qui importe `ergebnisHost.jsx`, fait rougir le banc (4/5, le fichier est nommé dans la différence).
