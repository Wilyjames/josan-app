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

## Complément — parcours 083 (chef de groupe 7)
| id | gravité | fichier:ligne | entrée → obtenu → attendu |
|---|---|---|---|
| REV 8 (F7) | mineure | BaustellenPostfach.jsx:710 + postfachOrdnung.js `postfachStartKey` | ouverture le 11.11.26 → Kasten KW 29 (le plus ancien) → Kasten de la semaine en cours (à défaut le plus récent commencé) |
| REV 9 (F4) | mineure | BaustellenPostfach.jsx:1401 | « 9.6 L » → « 9,6 L » |
Bancs repris : src/__tests__/parcours-083-1111/p083-4-postfach-liter-dezimalkomma.test.jsx, p083-7-postfach-oeffnet-aelteste-woche.test.jsx (verts).

## Relance au premier plan (tête ca405315ac)
`npx vitest run --maxWorkers=4 src/modules/dateien` + 99 bancs extérieurs lisant le domaine → exit 0 (142 fichiers, 2709 passés, 2 ignorés) ; `npx eslint src/modules/dateien/` → exit 0. Aucun rouge.

## Complément — parcours 016 (chef de groupe 5)
| id | gravité | fichier:ligne | entrée → obtenu → attendu |
|---|---|---|---|
| P016-F5 | majeure | BaustellenPostfach.jsx:360-363 + logic.js `lnPlanMarkeSetzen` | Teamleiter dépose un LN → dépôt réussi mais toast « Keine Berechtigung … Einsatztabelle » → aucune erreur ; la marque `ln = "X"` du plan n'est posée que si la porte `plan` l'accepte (aucun droit changé) |
| P016-F3 | majeure | BaustellenPostfach.jsx:710 | déjà corrigé par REV 8 (`postfachStartKey`, ca405315ac) ; banc du parcours repris, vert |
Bancs repris : src/__tests__/parcours-016-1111/postfach-ln-depot-fehler.test.js, postfach-start-kw.test.js.
Reste vu, même famille que F5, NON corrigé faute de temps avant la passation : `addRechnung` (l.~390-396), `delLn` et `delRechnung` appellent aussi `updateWeek` sans la garde `plan` — un Teamleiter y reçoit le même faux « Keine Berechtigung » après une écriture réussie au registre. Correction : même garde (`schreibWacheFehler("plan", …)`) avant chaque `updateWeek`.
