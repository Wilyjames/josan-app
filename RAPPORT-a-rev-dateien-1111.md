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
REV 12 (même famille que F5) : `addRechnung` (l.400), `delLn` (l.1051), `delRechnung` (l.1090) passent par `planSchreiben` — la marque du plan seulement pour qui peut l'écrire. Banc REV 12.

## Reprise M1.r30b (11.11, 04:45Z → 09:00Z)
- Tête 188a4bbf69 REJOUÉE (sans fusion du train) : `npx vitest run --maxWorkers=4 src/modules/dateien` → exit 0 (43 fichiers, 427 passés) ; 103 bancs extérieurs lisant le domaine → exit 0 (2542 passés, 2 ignorés) ; `npx eslint src/modules/dateien/` → exit 0. WAGON n°1 rendu @188a4bbf69 (merge-tree propre sur train-ecrans-5 @ac82d59cc9, 14 devant / 4 derrière), relu et poussé à A par le chef.

| id | gravité | fichier:ligne | entrée → obtenu → attendu |
|---|---|---|---|
| REV 13 (P023-F4, de M1.r15a) | mineure | BaustellenPostfach.jsx:516 + logic.js `hinzufuegenSatz` | Einsatzleitung (seul « 📷 Foto » offert) → « Leistungsnachweis, Rechnung, Tankbeleg oder Foto … mit Einsatzzeitraum » → « Foto zu dieser Baustelle hinzufügen. » ; la phrase nomme les seules pièces offertes ; les quatre → phrase d'avant, mot pour mot. Aucun droit changé. |
| REV 14 (lenteur) | moyenne | BaustellenPostfach.jsx `FotoThumb` + logic.js `fotoBeiSichtLaden`, `fotoOeffnen` | Kasten de 40 photos + 12 à la corbeille (repliée) → 52 lectures `file:<id>` (images entières) à l'ouverture → 0 à l'ouverture, une lecture par vignette à son entrée en vue (`lib/sichtBeobachten`, 300 px) ; sans IntersectionObserver : comme avant. Clic sur une vignette pas encore chargée ou illisible : ne faisait RIEN → lit et ouvre, sinon dit le motif (toast). |

Bancs neufs (rouges avant, verts après) : src/modules/dateien/__tests__/rev-1111-13-hinzufuegen-satz-nennt-nur-das-angebotene.test.jsx (7 ; 5 rouges avant), rev-1111-14-vorschaubilder-laden-erst-bei-sicht.test.js (10 ; 10 rouges avant).
Relance avec REV 13 + 14 : `npx vitest run --maxWorkers=3 src/modules/dateien` + 103 extérieurs → exit 0 (148 fichiers, 2986 passés, 2 ignorés) ; eslint → exit 0.
Chiffre REV 14 : mesuré au banc (compte des lectures) ; PAS encore mesuré au navigateur (Playwright).
Migrations : aucune.
Note §7 : des commits déjà poussés de cette branche (avant la reprise) peuvent porter une ligne Co-Authored-By ; laissés tels quels (aucune réécriture).

## POINT D'ARRÊT (SAUVEGARDE §8, 09:00Z)
Fait et poussé : REV 1-14. Branche NON fusionnée avec le train (4 derrière @ac82d59cc9 au dernier relevé).
RESTE, dans l'ordre :
1. `git merge origin/coord/train-ecrans-5` (merge, jamais rebase), rejouer les bancs ci-dessus, WAGON n°2 (REV 13-14).
2. Envoyer à A le RENDU « FAUTE » src/lib/storage.js:487 (`sGet` hors ligne ne dit pas « offline » ; texte et correction plus haut, « Hors périmètre ») — demandé par le chef, PAS encore envoyé ; banc .rouge à écrire.
3. Fautes reçues sur le bus, NON traitées, NON acquittées : 20261111T041501Z PR-verw-c-03 (photo supprimée pendant un déplacement = fantôme en corbeille puis doublon), 20261111T041505Z PR-verw-c-04 (restauration en collision = erreur pour un geste réussi, corbeille bloquée), 20261111T040124Z INFO M2.v04 (P016-F3/F5 corrigées hors du hash vert — à relire).
4. Revue en profondeur non commencée : DokumentAnsicht.jsx (1824 l.), lohnexport.js, qualitaet.js ; CSS 390/820/1440 au navigateur ; mesure Playwright de REV 14. Lu sans défaut trouvé : repository.js (écritures sérialisées, corbeille d'abord).
