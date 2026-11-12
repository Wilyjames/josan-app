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

## POINT D'ARRÊT (à jour 12.11 07:55Z)

FAIT (tout poussé) : `m3/t30-1112` @4ef62f59d6 — un seul commit, T30 complet.
  Fichiers neufs : `src/components/planLeerTuer.js`, `src/components/PlanLeerNeuLaden.jsx`,
  `src/__tests__/t30/plan-leer-erneut-laden.test.jsx`, `docs/m3/t30-1112/FAUTE-T30-1.patch`,
  `docs/m3/t30-1112/FAUTE-T30-1.banc.txt`, ce rapport.
  Aucun fichier partagé écrit. App.jsx 22520 · styles.js 21440 · roles.js 1901 — inchangés.
  Sur la prod : devant 1, derrière 0. merge-tree propre (193aa5f8df26293fb7c8a056869b1f449c6f5606).

EN COURS : rien. T30 est livré, la branche est à 0 rouge.

BANCS, CODES NUS
  `src/__tests__/t30/plan-leer-erneut-laden.test.jsx` → 7/7 verts.
  `docs/m3/t30-1112/FAUTE-T30-1.banc.txt` → 2 rouges / 3 sans le patch, 3/3 verts avec.
  Lecteurs (8 fichiers qui balaient `src/components/`) → 104/104 verts.
  Aucun rouge, aucun skip, aucune borne montée.

COMMANDES EXACTES POUR REPRENDRE
  `git fetch origin m3/t30-1112 && git checkout m3/t30-1112`
  banc du composant :
  `env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING npx vitest run src/__tests__/t30/plan-leer-erneut-laden.test.jsx`
  banc de la FAUTE (rouge sans le patch, vert avec) :
  `git apply docs/m3/t30-1112/FAUTE-T30-1.patch`
  `cp docs/m3/t30-1112/FAUTE-T30-1.banc.txt src/__tests__/t30/_faute.test.js`
  `env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING npx vitest run src/__tests__/t30/_faute.test.js`
  puis `rm src/__tests__/t30/_faute.test.js && git checkout -- src/legacy/App.jsx`
  (le patch ne se committe JAMAIS ici : App.jsx est au compte A.)

OUVERT CHEZ A
  FAUTE T30-1 — bus id `20261112T075215Z-M3_t30-A-cufy` : attend le verdict de A,
  puis l'allumage de `read_from["ui:plan_leer_neu_laden"] = "an"` après preuve.

MESSAGES BUS
  Reçus et accusés : `20261112T073403Z-M3_chef-perf-M3_t30-rlyx` (brief),
  `20261112T075216Z-M3-M3_t30-t4x8` (passation).
  Envoyés : `20261112T075215Z-M3_t30-A-cufy` (FAUTE), `20261112T075247Z-M3_t30-M3_chef-perf-gbkh` (RENDU).
  Aucun message en attente de réponse de ma part.

PROCHAINE ÉTAPE
  1. Verdict de A sur la FAUTE T30-1 (si A refuse ou corrige : refaire le patch ici, re-prouver, renvoyer).
  2. À chaque INFO « TRAIN en prod » : `git merge` de la nouvelle tête dans `m3/t30-1112` (jamais rebase).
  3. Sinon : prendre la ligne de travail suivante dans `travail/FILE.md`.
