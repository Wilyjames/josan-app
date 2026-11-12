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
| `src/modules/tutorial/kapitel/index.js` | le registre élargi : la maison d'abord, le module ensuite, JAMAIS deux fois le même domaine pour un profil |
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

## POINT D'ARRÊT
- **Fait** : module complet, branchement, banc vert, rouge de la base prouvé.
- **En cours** : la relecture des lecteurs des fichiers touchés et la suite du module.
  Commande à relancer :
  `npx vitest run src/modules/tutorial src/modules/tutorial-integriert src/lib/tutorial src/__tests__/mod-tutorial-1111 src/__tests__/rev-tutorial-1111`
- **Prochaine étape** : gate-sweep, `src/modules/diagnose`, `wortlaut-*`, `v10.loi`,
  `design.klassen-existieren`, `hotfix-*` ; `npm run build` puis `rm -rf dist` ; eslint à 0 ;
  RENDU WAGON à A (copie M3). Puis ligne 2 : T46 sur `m3/t46-1112`.
