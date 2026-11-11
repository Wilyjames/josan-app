# REV-DATEIEN 11.11.2026 — rapport de la revue (branche a/rev-dateien-1111)

Fusionné : a/mod-dateien-1111 @ 0f7db94ca8.

## Mes corrections (banc : rev-1111-revue-dateien.test.jsx)
| id | gravité | fichier:ligne | entrée → obtenu → attendu |
|---|---|---|---|
| REV 1 | moyenne | BaustellenPostfach.jsx:963 + logic.js `fotoKorbMischen` | A puis B vite, réponse de A en dernier → corbeille de B VIDE (après MOD 5) → corbeille de B entière |
| REV 2 (D7 TRANCHÉ) | haute | BaustellenPostfach.jsx:312 + logic.js `ablageZiele` | « von » vidé → toutes les semaines antérieures ciblées → aucune cible, « Einsatzzeitraum unvollständig » |
| REV 3 (D8 TRANCHÉ) | moyenne | BaustellenPostfach.jsx:229, :847 + logic.js `dateiLaden` | hors ligne → « Datei nicht gefunden (evtl. gelöscht) » / promesse rejetée sans catch → « Offline — … » / « lässt sich gerade nicht laden » |
| REV 4 | haute | repository.js:480-483 | corbeille en panne après retrait → photo absente du dossier ET de la corbeille → la photo reste au dossier, erreur à l'écran |
| REV 5 (D6 TRANCHÉ) | moyenne | BaustellenPostfach.jsx:180-192 | « -5 » → −5,00 € ; « 1234.567 » → 1 234 567 € ; « 1,234 » → 1,23 € → refusés |
| REV 6 | basse | BaustellenPostfach.jsx:1391 | Kasten sans Rechnung, profil écrivant → « 0 » affiché → rien |

## Verdict sur l'audit
- MOD 1 (inventaire nomme le photographe) : BON.
- MOD 2 (point mal placé refusé) : BON, complété par REV 5 (« 1,234 » passait encore).
- MOD 3 (rotation/OCR illisibles) : BON.
- MOD 4 (entrées vides ne blanchissent pas) : BON.
- MOD 5 (corbeille du Kasten ouvert) : CORRIGÉ par REV 1 — le filtre au rendu changeait « mauvaises pièces » en « corbeille vide ».

## Hors périmètre (pour routage)
- src/lib/storage.js:487 (`sGet`, branche `catch` hors ligne) : rend le repli (`null` pour `file:<id>` non mis en miroir) sans dire qu'il est hors ligne ; `getFile` (src/lib/files.js:195) ne peut donc pas distinguer « absent » de « injoignable ». Proposition : une lecture sœur `sGetStand(key, fb)` → `{ wert, offline }` (ou un drapeau `leseOhneVersion.has(key)` exporté) et `getFile` qui rejette hors ligne au lieu de rendre `null`. Côté dateien, `dateiLaden` gère déjà le rejet.
