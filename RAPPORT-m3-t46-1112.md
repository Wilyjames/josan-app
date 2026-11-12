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

## POINT D'ARRÊT
- **Fait** : phase2.js, invitation, anneau par module, branchements, banc vert (21),
  rouge de la base prouvé, 579 bancs lecteurs verts, eslint 0.
- **En cours** : gate-sweep, v10.*, hotfix-*.
- **Prochaine étape** : `npm run build` puis `rm -rf dist` ; RENDU WAGON à A (copie M3)
  avec les deux preuves ci-dessus. Les deux lignes de la fenêtre seront alors rendues.
