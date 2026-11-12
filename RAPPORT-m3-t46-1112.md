# RAPPORT — m3/t46-1112 (T46 · Tutoriel intégré, phase 2)

Fenêtre : M3.t33-46 · base : `origin/coord/train-ecrans-5` @ed6b4c7ad0 · 12.11.2026

## Le besoin (concept travail/concepts/T46.md)
« L'interrupteur est fermé : il manque l'anneau par module, l'invitation et la vue
*Alle Profile*. » Préparer derrière AUS, aucune bascule avant le 16.12.

## Ce que la base dit vraiment — DEUX PREUVES à rendre à A
1. **La preuve du concept est périmée.** `App.jsx:615` porte encore
   « sous drapeau FERMÉ (josan:tutorial:integriert). Fermé, elle rend null partout ».
   Depuis le 05.11.2026, `src/lib/tutorial/sichtRegister.js` (`integriertAktiv`) rend
   **true** dès qu'un stockage ne dit pas « 0 » : l'interrupteur est **OUVERT**.
   Le commentaire d'App.jsx est à corriger chez son propriétaire (fichier unique, compte A).
2. **La vue « Alle Profile » existe déjà**, en service et sans interrupteur :
   `TutorialStart.jsx` (Wortlaut 360), ancres `tutorial.alle-profile` et
   `tutorial.profil-gruppe`, remplie par `ALLES_SEHEN = ["master", "chefin"]`.
   Elle n'est pas refaite, et elle n'est **pas** mise derrière un interrupteur :
   l'y mettre la RETIRERAIT, ce qu'aucune règle ne permet.

Restent donc réels, et c'est ce que ce lot livre : **l'anneau par module** et
**l'invitation de la première fois**.

## La décision sur l'interrupteur (tranchée ici, écrite ici)
Le concept demande `read_from["josan:tutorial:integriert"]`, éteint. Cette clé est PRISE
et elle est OUVERTE : s'en servir allumerait la phase 2 chez tout le monde le jour de la
pose — exactement ce que le concept interdit (« aucune bascule avant le 16.12 »).
La phase 2 prend donc **sa** clé, **`josan:tutorial:phase2`**, sous le même préfixe béni
(`josan:tutorial:`, déjà dans `ERLAUBTE_PREFIXE` de `modules/diagnose/sammler.js`), et elle
est **ÉTEINTE** : seul un « 1 » écrit exprès l'ouvre. Absent, vide, « 0 », autre valeur,
stockage illisible, pas de stockage → éteinte. **A l'allume après preuve.**

## Ce qui est livré
| fichier | rôle |
|---|---|
| `src/modules/tutorial-integriert/phase2.js` | l'interrupteur (`PHASE2_KEY`, `phase2Aktiv`), les anneaux par module (`modulRinge`), l'invitation (`einladungStand`, `einladungMerken`) — calcul pur, stockage injecté |
| `src/modules/tutorial-integriert/TutorialEinladung.jsx` | le bandeau d'invitation (ne recouvre rien, ne prend pas le focus, ne revient jamais) |
| `src/modules/tutorial/TutorialStart.jsx` | `ModulRingReihe` : la rangée d'anneaux. Liste vide → rend la chaîne vide |
| `src/modules/tutorial/TutorialHost.jsx` | calcule `ringe` et les passe à la page |
| `src/modules/tutorial-integriert/TutorialAnstoss.jsx` | monte l'invitation à côté du bouton d'aide |
| `src/modules/tutorial/__tests__/t46-phase2-hinter-aus.test.jsx` | le banc, 21 contrôles |

Aucune ligne de `src/lib`, de `App.jsx`, de `styles.js` ni de `roles.js`. **Aucune classe CSS
neuve** : la rangée et le bandeau réutilisent `.tut-ring`, `.tut-stand`, `.tut-kap-liste`,
`.tut-leiste` — toutes déjà dans `styles.js`.

L'invitation s'appuie sur `schonAngeboten` / `angebotenMerken` de `lib/tutorial/welt.js`,
qui existaient depuis le début et **qu'aucun écran n'appelait** : personne n'avait jamais
été invité.

## Bancs
- **ROUGE sur la base** (worktree détaché @bcf6e6d236) : code nu **1** — le banc principal ne
  charge pas (`Cannot find module '../phase2.js'`) et le témoin du manque donne 3 rouges :
  l'anneau par module absent de `TutorialStart.jsx`, l'invitation montée nulle part,
  aucun fichier d'interrupteur.
- **VERT sur la branche** : `npx vitest run src/modules/tutorial/__tests__/t46-phase2-hinter-aus.test.jsx`
  → **21 passed**, code nu 0. Dont : « ÉTEINT = la page d'aujourd'hui, au caractère près »
  (le balisage rendu avec « 0 » est IDENTIQUE au balisage rendu sans la clé).
- eslint sur les deux modules : **0**.

### Où vivent les fichiers, et pourquoi
`phase2.js` et `TutorialEinladung.jsx` sont dans **`src/modules/tutorial-integriert/`**, pas
dans `src/modules/tutorial/`. Deux bancs figent à TROIS les écrans `.jsx` de
`src/modules/tutorial` (`kapitel-chaque-phrase-affichee-a-ses-cinq-langues`,
`lauf4-k16-tutorial-integriert` : « l'amorce n'est PAS un quatrième écran ») — un quatrième
les rougit. Le tutoriel intégré est d'ailleurs le dossier naturel de la phase 2.
Mesuré : avec l'écran dans `modules/tutorial`, ces deux bancs étaient rouges ; déplacé, les
deux sont verts, et aucune assertion n'a été touchée.

### Lecteurs rejoués
`src/modules/tutorial src/modules/tutorial-integriert src/lib/tutorial src/__tests__/mod-tutorial-1111
src/__tests__/rev-tutorial-1111 src/__tests__/mod-rev-ma-design-1111 src/modules/ma-design
src/__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js src/__tests__/lauf4/woche3.test.js
src/modules/diagnose src/__tests__/design.klassen-existieren.test.js`
→ **105 fichiers, 579 tests, tous verts**, code nu 0.

### Gardiens transverses
`gate-sweep.*` + `v10.*` + `hotfix-*` : **117/119 fichiers verts**.
- `src/__tests__/v10.loi.test.js` ③c était rouge : le document calculé
  `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` avait dérivé (le Wortlaut 360 passe de 5 à 7
  preuves, parce que les commentaires de ce lot le citent). **Remis au vrai par sa commande**,
  `node scripts/v10/loi/wortlaut-abdeckung.mjs` — qui n'écrit que ce document. Rejoué :
  **8 passed, code nu 0**.
- `src/__tests__/v10.oeil-sol-propre-port-libre.test.js` (3 rouges) : **préexistant et sans
  lien**, cause « OEIL: aucun port libre pour le serveur de mesure. 21 essais : 4173 est PRIS ».
  Même rouge sur la base @bcf6e6d236 (worktree détaché, code nu 1). Aucune borne montée.

### Build
`npm run build` : **code nu 0** (« built in 6.76s », OCR posé, SW étampé). `dist/` supprimé ensuite.

## Le rouge `v10.oeil-sol-propre-port-libre` : cause MESURÉE (12.11, 08:40Z)
Mon coordinateur a demandé qui tenait le port 4173. **Personne** : `ss`/`lsof` ne sont pas
installés ici, mais un bind d'essai sur 127.0.0.1:4173 réussit, et aucun processus `vite`,
`preview` ou `serve` ne tourne. La première sortie (« 21 essais, 4173 est PRIS ») venait donc
d'une collision **transitoire** avec les travailleurs de la même course vitest, pas d'un
serveur laissé derrière. Rien n'a été tué.

Rejoué SEUL, le banc rougit pour une autre raison, et c'est la vraie :
`dist/ absent et npm run build a echoue (statut 1)`. Mesuré en trois builds :

| environnement | fichiers dans `dist/assets` | code nu |
|---|---|---|
| ligne de commande (tel quel) | 135 | **0** |
| `VITEST=true` seul | — | **0** |
| `NODE_ENV=test` seul | **280** | **1** — `[plugin k4-asset-grenze] assets/ hat 280 Dateien > MAX_ASSETS 140 (public/sw.js)` |
| `NODE_ENV=production` | 135 | **0** |

**`NODE_ENV=test` double le nombre de fichiers d'`assets/` et fait franchir la borne du
plugin `k4-asset-grenze` (vite.config.js:38).** Or le banc construit par
`spawnSync(npm, ["run","build"], { cwd: repo })` **sans toucher à l'environnement**
(v10.oeil-sol-propre-port-libre.test.js:95) : sous vitest, il hérite de `NODE_ENV=test` et ne
peut donc JAMAIS produire `dist/`. Il n'est vert que si `dist/` existe avant la course — ce que
la règle de la maison interdit de laisser (« `npm run build` puis `rm -rf dist`, ne le sers
jamais »). FAUTE rendue à A : `RENDU FAUTE` du 12.11, avec la correction d'une ligne.

## POINT D'ARRÊT
T46 est RENDU. Les deux lignes de la fenêtre (T33 puis T46) sont rendues à A.
