# RAPPORT — m3/t33-1112 (T33 · Tutoriel des profils bureau)

Fenêtre : M3.t33-46 · base : `origin/coord/train-ecrans-5` @bcf6e6d236 (33a) · 12.11.2026

## Le besoin (concept travail/concepts/T33.md)
Un chapitre par grand domaine de chaque profil bureau, en allemand.
Preuve lue sur la base : `src/lib/tutorial/kapitel/master.js:18` — `KAPITEL_MASTER` porte
TROIS chapitres (Stammdaten, Diagnose, Verlauf) ; avec le Kompass et le Josan-Assistent
de `gemeinsam.js`, cinq en tout, pour **68 vues**. Le Mitarbeiter en a neuf pour cinq onglets.

## Ce qui est fait
### 1. La question posée d'abord : peut-on vivre dans un module ?
`src/lib/tutorial/kapitel/index.js` est un registre FERMÉ (seize imports statiques dans un
objet figé) : aucun point d'extension. Et `src/lib/**` n'est pas à cette ligne de travail.
Les deux SEULS lecteurs hors `src/lib` sont `src/modules/tutorial/TutorialHost.jsx` et
`src/modules/tutorial-integriert/TutorialAnstoss.jsx` — tous deux dans `src/modules`.
**Donc : oui.** Un registre de module s'intercale, et **aucune ligne de `src/lib` n'est touchée.**
Aucune FAUTE à adresser à A.chef-lib : elle n'a pas lieu d'être.

### 2. Le module livré
| fichier | rôle |
|---|---|
| `src/modules/tutorial/kapitel/domaenen.js` | la table des 32 grands domaines : domaine → vues de la matrice (`DISPO_ALLOW`), vue d'accueil du chapitre, préfixes d'ancres. Deux domaines nommés SANS chapitre, avec leur raison. |
| `src/modules/tutorial/kapitel/haus.js` | 10 chapitres des domaines que tout le bureau traverse (Lage, Wochenplan, Bilanz, Postfach, Datencenter, Dokumentation, Abweichungen, Team, Aufgaben, Konto) |
| `src/modules/tutorial/kapitel/beruf-fuehrung.js` | 11 chapitres de pilotage (Stammdaten, System-Health, Verlauf, Speicher, Cockpit, Wirtschaft, Projekte, Entscheidungen, QM, Audit-Mappe, Stellungnahme) |
| `src/modules/tutorial/kapitel/beruf-betrieb.js` | 9 chapitres d'exploitation (LN, Durchführung, Material, Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, Lohn, Personalakte) |
| `src/modules/tutorial/kapitel/register.js` (pas `index.js` : aucun barrel dans la coque statique d'App.jsx, banc perf/ma-weg-direkt ①) | le registre élargi : la maison d'abord, le module ensuite, JAMAIS deux fois le même domaine pour un profil |
| `src/modules/tutorial/__tests__/t33-ein-kapitel-je-domaene.test.js` | le banc (15 contrôles) |

Branchement (remplacement d'import, aucune insertion dans un fichier unique) :
`TutorialHost.jsx` → `kapitelFuerAlle` / `kapitelNachAlle` / `sichtKapitelAlle` ;
`TutorialAnstoss.jsx` → `sichtKapitelAlle`.

### 3. Chiffres avant / après (chapitres par profil)
| profil | avant | après | | profil | avant | après |
|---|---|---|---|---|---|---|
| master | 5 | **31** | | kraftstoff | 4 | **15** |
| chefin | 5 | **33** | | fuhrpark | 5 | **16** |
| teamleiter | 5 | **24** | | verwaltung | 5 | **19** |
| einsatzleiter | 6 | **22** | | material | 5 | **15** |
| unterkunft | 5 | **16** | | lnb | 5 | **16** |
| fahrgemeinschaft | 5 | **17** | | qm | 5 | **33** |
| statistiker | 4 | **15** | | lohn | 5 | **17** |
| projektmanager | 4 | **15** | | | | |

Total du dépôt : 82 chapitres (maison, inchangés) + **231 ajoutés** = 313.
Vues de la matrice hors domaine : **0 sur 68**.

### 4. Domaines nommés SANS chapitre, avec leur raison (le banc les tient)
- `assistent` — Smart et le Josan-Assistent sont à une autre ligne ; leur chapitre existe
  déjà dans `lib/tutorial/kapitel/gemeinsam.js`.
- `antraege` (antr, abwesenheiten, urlaubverw) — congés et demandes : autre ligne de travail.

### 5. Bancs
- ROUGE sur la base (worktree détaché @bcf6e6d236, table des domaines + banc, sans les
  chapitres) : **code nu 1**, 4 contrôles rouges — `expected [ 'master → lage', …(230) ] to deeply equal []`,
  `master : moins de chapitres que le Mitarbeiter: expected 5 to be greater than 9`.
- VERT sur la branche : `npx vitest run src/modules/tutorial/__tests__/t33-ein-kapitel-je-domaene.test.js`
  → **15 passed**, code nu 0.

### 6. Lecteurs rejoués (08:20Z)
- `src/modules/tutorial src/modules/tutorial-integriert src/lib/tutorial src/__tests__/mod-tutorial-1111
  src/__tests__/rev-tutorial-1111 src/__tests__/mod-rev-ma-design-1111 src/modules/ma-design`
  → **83 fichiers, 371 tests, tous verts**, code nu 0.
- eslint sur les deux modules touchés : **0**, code nu 0.

## POINT D'ARRÊT
- **Fait** : module complet, branchement, banc vert, rouge de la base prouvé, 371 bancs
  lecteurs verts, eslint 0.
- **En cours** : les gardiens transverses. Commande à relancer :
  `npx vitest run $(ls src/__tests__/gate-sweep.* | tr '\n' ' ') src/__tests__/design.klassen-existieren.test.js src/modules/diagnose $(ls src/__tests__/ | grep -iE "^v10|hotfix" | sed 's#^#src/__tests__/#' | tr '\n' ' ')`
  Rouge déjà vu, PRÉEXISTANT et non lié : `src/__tests__/v10.oeil-sol-propre-port-libre.test.js`
  (3 rouges) — cause : « dist/ absent et `npm run build` a echoue (statut 1) ». Rejoué sur la
  base @bcf6e6d236 dans un worktree : **même rouge, code nu 1**. Il tombe dès que `dist/` est là.
- **Prochaine étape** : `npm run build` puis rejouer ce banc, puis `rm -rf dist` ;
  RENDU WAGON à A (copie M3). Puis ligne 2 : T46 sur `m3/t46-1112`.

## Le rouge `v10.oeil-sol-propre-port-libre` : cause MESURÉE (12.11, 08:40Z)
Le port 4173 n'est tenu par personne (bind d'essai libre, aucun processus `vite`/`preview` ;
`ss` et `lsof` ne sont pas installés ici). Rien n'a été tué. La sortie « 21 essais, 4173 est
PRIS » venait d'une collision transitoire entre travailleurs de la même course vitest.
Rejoué seul, le banc rougit parce que SON build échoue, et la cause est **`NODE_ENV=test`** :
`dist/assets` passe de 135 à **280** fichiers et franchit la borne du plugin
`k4-asset-grenze` (`MAX_ASSETS 140`, vite.config.js:38). Le banc lance `npm run build` sans
toucher à l'environnement (v10.oeil-sol-propre-port-libre.test.js:95) : sous vitest il hérite
de `NODE_ENV=test` et ne peut donc jamais produire `dist/`.
Mesures : ligne de commande 135 fichiers / code nu 0 ; `VITEST=true` seul / 0 ;
`NODE_ENV=test` seul 280 / **1** ; `NODE_ENV=production` 135 / 0.
FAUTE rendue à A, avec la correction d'une ligne. Préexistant, sans lien avec ce lot.

## T46 — ce qui est déjà lu sur la base (avant d'ouvrir la branche)
- `App.jsx:615` dit « sous drapeau FERMÉ … Fermé, elle rend null partout ». **Ce commentaire est
  périmé** : `src/lib/tutorial/sichtRegister.js:36` (phase 2, 05.11.2026) rend l'interrupteur
  `josan:tutorial:integriert` OUVERT par défaut — seul un « 0 » le ferme. Le concept T46 se fonde
  sur ce commentaire. Preuve à rendre à A.
- La vue « Alle Profile » **existe déjà** : `TutorialStart.jsx` (Wortlaut 360), ancres
  `tutorial.alle-profile` et `tutorial.profil-gruppe`.
- L'anneau existe, mais **global** (composant `Ring`), pas par module : le manque est réel.
- L'invitation de la première fois : la mécanique est dans `lib/tutorial/welt.js`
  (`schonAngeboten`, `angebotenMerken`) mais **aucun composant ne l'appelle** : manque réel.
