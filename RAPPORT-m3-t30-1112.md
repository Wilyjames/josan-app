# RAPPORT — M3.t30 · T30 « Plan MA vide : Erneut laden »

Branche : `m3/t30-1112`, depuis la prod `@bcf6e6d236` (`coord/train-ecrans-5`).
Garde navigateur : `git merge-base --is-ancestor 6dfaaf9adb HEAD` → GARDE-OK. Aucun navigateur lancé (tout en vitest/node).

## Le besoin, relu sur la prod
`App.jsx:3089-3095` — un compte connecté SANS données (`account&&!data`) qui n'est pas `disposition` lit
« Dein Plan ist noch nicht verfügbar. Bitte später erneut versuchen. » (l. 3092) et n'a qu'un seul bouton :
« Abmelden » (l. 3093). Celui qui veut attendre et réessayer n'a aucune porte.

## Ce qui est livré
- `src/components/planLeerTuer.js` (neuf) — les règles sans JSX : le Schalter, l'état du réseau, les deux phrases, la porte.
- `src/components/PlanLeerNeuLaden.jsx` (neuf) — le bouton « Erneut laden » + la phrase d'aide, sans hook.
- `src/__tests__/t30/plan-leer-erneut-laden.test.jsx` (neuf) — 7 bancs, verts.
- `docs/m3/t30-1112/FAUTE-T30-1.patch` + `FAUTE-T30-1.banc.txt` — le raccord dans `App.jsx` (fichier du compte A).

## Pourquoi recharger la page, et non relire la donnée
`data` n'est construit QUE par le démarrage : `App.jsx:1527` (`setData({weeks,stammdaten})`) dans un
`useEffect(…,[])`. La relecture (`frischLesen` → `refresh`) écrit partout `setData(d=>d?{…}:d)`
(`App.jsx:1754-1756`) : `data` à `null` reste `null`. Depuis cet écran, aucune porte de l'app ne
reconstruit le plan — recharger la page rejoue le démarrage. C'est donc la seule porte, pas un
`location.reload()` aveugle par facilité. La porte est isolée (`planLeerTuer`) et le banc la prouve.

## L'aide hors ligne
Cet écran RETOURNE avant `OfflineLeiste` (montée l. 3150) et `NetzBand` ne vit que dans la coquille
avant `App` (`AuthGate.jsx:1050`) : aucun bandeau ne parle ici. La phrase sous le bouton le dit donc
elle-même, en allemand simple, et seulement quand `navigator.onLine === false`. La règle n°117
(« un seul bandeau dit l'état du réseau ») n'est pas entamée : il n'y a pas de bandeau ici.
Le bouton n'est jamais grisé (le réseau peut être revenu entre-temps).

## Interrupteur
`read_from["ui:plan_leer_neu_laden"] = "an"` (app_config). Absent = AUS = l'écran d'aujourd'hui à
l'identique (le composant rend `null`). Lu par `schalterAn` (`src/data/backendFlag.js`), jamais écrit ici.
A l'allume après la preuve.

## Bancs joués
| banc | sans le correctif | avec |
|---|---|---|
| `src/__tests__/t30/plan-leer-erneut-laden.test.jsx` | — (fichier neuf) | 7/7 verts |
| `docs/m3/t30-1112/FAUTE-T30-1.banc.txt` (sur `App.jsx`) | 2 rouges / 3 | 3/3 verts |

Lecteurs rejoués (bancs qui balaient `src/components/`) : `styles-zitate-verankert`, `k4/k4-plus-inventar`,
`design.klassen-existieren`, `vt10f/g8/vt10f-client-update-und-kein-jetzt-senden`,
`wortlaut-249-keine-eingabe-schreit-buchstabenweise`, `lauf4/ecran-befehle`,
`sim5-abw-notif-fz-tuev-doppelt-pglite`, `zeile-b/lies-zeile-pglite` → 8 fichiers, 104/104 verts.
`App.jsx` avec le patch : analyse JSX OK (oxc, 1 962 635 octets). eslint sur les fichiers neufs : 0.
Aucun skip, aucun `.todo`, aucune assertion retirée, aucune borne montée.

## wc -l des trois gros fichiers (inchangés sur la branche)
`src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901.
Avec le patch de la FAUTE appliqué hors commit : App.jsx reste à 22520 (deux lignes REMPLACÉES, 316 et 3092).

## FAUTE envoyée à A
`FAUTE T30-1` — `src/legacy/App.jsx` l. 316 et l. 3092 (remplacements seuls).

## POINT D'ARRÊT
Livré. En attente du verdict de A sur la FAUTE T30-1 et de l'allumage de l'interrupteur.
Rien d'autre en cours.
