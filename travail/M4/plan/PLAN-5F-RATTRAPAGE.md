# PLAN 5F — rattrapage (liste reste106-02 + 4 branches non finies de M5)

Lecture seule. PROD = origin/coord/train-ecrans-5 @86cba9abef. Train 39 = origin/a/train39b-1113 @536a7f2678.
Méthode : `git cherry` contre le 39, `git merge-tree --write-tree <39> <branche>` (ce que la fusion ajoute vraiment, hors bancs), puis `git grep` dans la prod et le 39, et recherche dans PLAN-1…5C par fonction, fichier et commit.
38 branches jugées : les 35 de la liste et 3 branches de M5 en plus (m2/rouges-p4-39-1114 est déjà dans la liste, comptée une seule fois).

## 1. Tableau

| # | branche (ligne TOUT-NON-FAIT) | verdict | preuve courte |
|---|---|---|---|
| 1 | fix/w2-kv3 (2055) | DÉJÀ EN PROD | Les miroirs KV Stufe C sont posés sous d'autres numéros : prod `20261027020000_kvs_ist`, `020100_kvs_elkontrolle`, `020200_kvs_warueck`, `020400_kvs_verf`, `020500_kvs_fuelwk`, `020700_kvs_antraege`, `000200/000300` (unterkunft, material), `001100_profil_mitarbeiter_verknuepfung`, `001200_uebernahme_tankbelegzuordnung_echte_spalten`. Ne pas reposer 000400…001000 (doublons). |
| 2 | fix/w2-rls-tbz-2 (2053) | DÉPASSÉE | Le MA n'attribue que ses propres Belege : fait en prod par le déclencheur générique `20261027035900_w4_rls_schreiben_eigene_eintraege.sql` l.1036 (`state:tankbelegzuordnung` « seulement les Belege de ses demandes »). La migration 040000 de la branche n'est plus utile. |
| 3 | fix/w3-menues-taux (2051) | DÉPASSÉE | « Konditionen au téléphone : fonction sans taux = pas de ligne » : en prod par `StundensatzMatrix.jsx:54` + `stundensatz.js:93` (classe `satz-leer`) + `styles.js:5358`. |
| 4 | fix/w4-lesen (2049) | DÉJÀ AU 39 | `git cherry` contre le 39 : 0 commit à prendre (les 2 patchs y sont). |
| 5 | fix/w4-rls-gesundheit (2048) | DÉJÀ EN PROD | 040600, 040700, 040800 (Gesundheit) et 035900 posées en prod (autre version, d'où le conflit). La fusion n'ajoute que des lignes de conflit dans ces 2 migrations déjà posées. |
| 6 | m1/a2-outils-premier-tour-1113 (2736) | DÉJÀ AU 39 | `git cherry` : 0 commit à prendre. ba-08 déjà en prod (PLAN-5 B15 ; `AuthGate.jsx:1072` « Passwort wiederholen » ; `KostenInventar.jsx:185` « angepasst »). |
| 7 | m1/a3-app-1113 (1733) | SANS CODE D'APP | 13 bancs rouges + rapport d'audit seulement (`src/__tests__/audit3-1113/a3-app/*`). |
| 8 | m1/a3-lib-fix-1113 (486) | DÉJÀ AU 39 | Les fichiers lib sont identiques dans le 39. Le reste (A3-lib-07, A3-lib-09) est au 39 : `App.jsx:4392-4393` (kundeEntscheidung), `ln/management.js:39,199` (istStorniert). |
| 9 | m1/a3-lib-wagon37-1113 (2738) | DÉJÀ AU 39 | Mêmes preuves que n°8 (mêmes 2 commits A3-lib-07/09). |
| 10 | m1/ba-06-verwaltung-1111 (2703) | COPIE | Même tête @5ca5f3908c citée dans PLAN-4 UK-03 (et PLAN-3 P09, au 39). Les conflits restants (unterkunft/repository.js, BaustellenPostfach.jsx, dateien/logic.js) sont l'ancienne version de lignes plus récentes du 39. |
| 11 | m1/ba-13-36-2-1112 (2760) | DÉJÀ EN PROD | `git cherry` : 0. Le seul conflit (unterkunft/repository.js) : la prod a la version plus récente uk-07 (`repository.js:1646`, `:1707`). |
| 12 | m1/sans-npx-2-1113 (2776) | SANS CODE D'APP | Remplace `npx` par `node node_modules/…` dans des bancs et scripts. |
| 13 | m2/hotfix-team-css-1111 (2803) | DÉJÀ AU 39 | HOTFIX-TEAM-CSS-12 au 39 : `kommRahmen.css:1832-1838`. Les conflits ne portent que sur des noms dans les commentaires. |
| 14 | m2/josan-sur34-preuve-1112 (2805) | DÉJÀ AU 39 | `git cherry` : 0. Conflits = ordre de deux `import` (PlanungsPanel.jsx, FuhrparkBereich.jsx). Branche de preuve du train 34. |
| 15 | m2/ketten-500-banc-1112 (3087) | SANS CODE D'APP | 4 fichiers de banc (dont un JSON de 7 499 lignes). |
| 16 | m2/ketten-einmal-1112 (2806) | DÉPASSÉE | La prod a `20261112431420_m2_dokumente_ketten_einmal_vorher.sql`. PLAN-2 l.301 : « ne pas reprendre ». |
| 17 | m2/noms-v3-1112 (1413) | SANS CODE D'APP | Remplace des noms de personnes dans les commentaires et les textes (2 092 fichiers). Le 39 a déjà fait sa propre passe sur les noms (« Proprietaire », par ex. `kommRahmen.css:451` au 39). |
| 18 | m2/rouges-p4-39-1114 (478) | **À AJOUTER → F4** | `sammler.js` au 39 n'a pas `josan:arbeitsunfall:warten:` dans ERLAUBTE_PREFIXE, alors que la clé existe (`arbeitsunfall/warteschlange.js:14` au 39). Fusion propre. |
| 19 | m2/s-lib37-waise-brouillon-1113 (3044) | DÉPASSÉE | Brouillon « NE PAS PRENDRE ». La prod a `20261113432750_app_state_datei_waise_marke.sql`. PLAN-2 l.303 : « ne pas reprendre ». |
| 20 | m2/zero-p078-1111 (2838) | DÉJÀ EN PROD | P078-F1…F5 en prod : `App.jsx:1966` (setLohn rend le verdict), `App.jsx:13848` (lohnWache) ; 6 occurrences de `P078-F1/lohnWache/monat-nicht-bestaetigt`. |
| 21 | m2/zero-pr-tl-c-04-1111 (2846) | COPIE | Branche « candidat train 33 » qui porte d'autres lots déjà planifiés : lot G = PLAN-2 G7 ; P098-3 @a3f63c7349 = PLAN-1 P12 ; rev-statistik = PLAN-4 ST-07/ST-08/ST-22 ; rev-fahrgemeinschaft = PLAN-4 FZ-10 ; n°48–53 = PLAN-3 P15. Son propre correctif (texte tapé pendant l'envoi gardé) est en prod sous une autre forme : `KommTeam.jsx:167` (`textJetzt.current === gesendet`). |
| 22 | m3/ln-ordre-w1-1112 (3090) | COPIE | ANCIENNE VERSION de PLAN-3 **P79** (m3/ln-ordre-w7-1112 @18b35cd6d7). W1 identique en patch dans w7 ; l'ancien W2 461291ca88 est remplacé par 52be23d0c5 (contenu dans w7). |
| 23 | m3/ln-ordre-w1-2-1112 (2864) | COPIE | PLAN-3 P79 : ancêtre de w7 (`merge-base --is-ancestor` oui). |
| 24 | m3/ln-ordre-w2-1112 (3092) | COPIE | PLAN-3 P79 : ancien W2 461291ca88, remplacé dans w7. |
| 25 | m3/ln-ordre-w2-2-1112 (2865) | COPIE | PLAN-3 P79 : ancêtre de w7. |
| 26 | m3/ln-ordre-w3-1112 (3076) | COPIE | PLAN-3 P79 : W3a identique en patch dans w7, plus l'ancien W2. |
| 27 | m3/ln-ordre-w3-2-1112 (2866) | COPIE | PLAN-3 P79 : ancêtre de w7. |
| 28 | m3/ln-ordre-w4-1112 (2867) | COPIE | PLAN-3 P79 : ancêtre de w7. |
| 29 | m3/ln-ordre-w5-1112 (2868) | COPIE | PLAN-3 P79 : ancêtre de w7. |
| 30 | m3/ln-ordre-w6-1112 (3078) | COPIE | PLAN-3 P79 : W6 identique en patch dans w7 (seul l'ancien W2 n'y est pas). |
| 31 | m3/ln-ordre-w6-2-1112 (2869) | COPIE | PLAN-3 P79 : ancêtre de w7. |
| 32 | m3/perf-team-rendu-1112 (2875) | DÉJÀ EN PROD | `KommVollbild.jsx:90-106` en prod (`const montage = useRef(true)`, requestAnimationFrame). Le conflit ne porte que sur des noms dans les commentaires. |
| 33 | m3/t33-1112 (2604) | DÉJÀ EN PROD | `git cherry` contre le 39 : 0. Les chapitres sont en prod (`src/modules/tutorial/kapitel/register.js`, beruf-betrieb.js, haus.js…), sous un autre nom de fichier (index.js → register.js). |
| 34 | m3/t45-37-1113 (2887) | REFUSÉ (interdit) | C'est T45, refusé par le propriétaire. Ne pas prendre. |
| 35 | sim5/integration (3350) | DÉJÀ AU 39 | `git cherry` : 0. Le seul conflit est `src/i18n.auto.js` (fichier généré) et un journal de docs. |
| 36 | a/u-app1-ba02-26-1111 (M5) | **À AJOUTER → F1** | En prod, le Cockpit envoie déjà la cible (`stammZiel.js:13`, `GfCockpit.jsx:722`), mais App.jsx ne l'utilise pas : `startSuche` et `stammSuche` sont absents de la prod et du 39. |
| 37 | a/u-app1-ba07-f9-1111 (M5) | **À AJOUTER → F2** | Le module `statistik/istStunden.js:24` est en prod, mais personne ne l'appelle. Il n'y a pas de colonne « Ist h » dans MonatView (App.jsx), ni en prod ni au 39. |
| 38 | a/u-app3-archiv-1112 (M5) | **À AJOUTER → F3** | En prod : RPC `plan_woche_archivieren` (402100) et `src/lib/planWocheArchiv.js`, mais **aucun appelant** (`git grep planWocheArchiv` = 0 hors bancs). Il n'y a donc pas de bouton « Woche archivieren ». Ce n'est pas dans PLAN-2 F6 ni PLAN-3 P41 : ces deux items font seulement qu'une semaine archivée ne revient pas. |

## 2. À AJOUTER (détail)

| n° | ce que ça fait | branche @commit | train | fichiers en conflit | taille | migration |
|---|---|---|---|---|---|---|
| F1 | Dans le Zahlen-Cockpit, un clic sur la ligne d'un Mitarbeiter ouvre les Stammdaten sur cette personne (son nom est mis dans la recherche, le champ est montré), au lieu de la liste entière. | a/u-app1-ba02-26-1111 @9b305af964 (2 commits, banc vt26 fourni) | **42** (pas finie ; ensuite par le jeton App.jsx) | src/legacy/App.jsx (Dispo, Stammdaten, appel GfCockpit `goto`) — jeton App.jsx | P | non |
| F2 | Monat & Statistik : nouvelle colonne « Ist h » à côté des heures du plan (heures confirmées, sinon le plan avec « n× Plan » ; aucun montant). | a/u-app1-ba07-f9-1111 @3634b62af1 (module istStunden.js déjà en prod) | **42** (pas finie ; ensuite par le jeton App.jsx) | src/legacy/App.jsx (import, MonatView) — jeton App.jsx | P | non |
| F3 | Plan : bouton « Woche archivieren » à côté de « Woche kopieren ». Il demande confirmation et n'archive qu'une semaine vide. Il est caché derrière l'interrupteur et le droit `plan.archivieren`. L'année saisie est limitée à l'année courante + 2. | a/u-app3-archiv-1112 @19d42293a9 (part App ecbfe577e5, « EN COURS ») | **42** (à réécrire) | src/legacy/App.jsx, src/data/repositories/planung.js ; la branche touche aussi echtzeitKarte.js, à **exclure** | M | **non** : ne PAS poser 20261111429970 (elle redéfinit `plan_woche_archivieren`, déjà posée en prod par 20261112402100 avec une autre signature) |
| F4 | Diagnose / sammler : la file locale de la déclaration d'accident (`josan:arbeitsunfall:warten:<uid>`) est ajoutée aux préfixes autorisés. Elle n'est plus signalée comme clé inconnue (2 rouges des lecteurs prod n°4 du 39). | m2/rouges-p4-39-1114 @e0a792aa57 (tête 06885447c9 = fusion du 39 @bfb0ff2e17) | **39** (fusion propre, une ligne remplacée, sans jeton ni migration) | aucun | P | non |

Ce qui manque pour finir les 4 branches de M5 :
- **F1** : pas de RENDU sur le bus. Il faut résoudre le conflit App.jsx sur la tête du jour (lignes Dispo, `<Stammdaten>`, `goto` du Cockpit), passer le banc `vt26-cockpit-zeile-oeffnet-person` au vert, puis le faire passer par le jeton App.jsx (remplacements de lignes seulement).
- **F2** : pas de RENDU. Doute à lever : MonatView est monté par `<MonatView {...props} goto={go}/>` (App.jsx:5723, inchangé dans la branche). Il faut vérifier que `props` porte bien `ist` et `befund`. Sinon la colonne affiche « — » partout. Ensuite : résoudre le conflit App.jsx, banc f9 au vert, jeton App.jsx.
- **F3** : le commit dit lui-même « EN COURS, attend plan.archivieren au catalogue et l'inventaire SQL ». Il faut :
  - réécrire le bouton sur la porte en prod (`planWocheArchiv.js` → RPC 402100, interrupteur `planung:woche_archivieren`) au lieu de `wocheArchivAn` et de 429970 ;
  - inscrire le droit `plan.archivieren` au catalogue des droits ; si c'est dans roles.js, ça passe par le jeton roles.js ;
  - ne pas toucher echtzeitKarte.js ;
  - interrupteur AUS, à allumer au train 43.
- **F4** : rien à coder. Il suffit de déclarer le RENDU et de prendre le commit e0a792aa57 (ou la tête) dans le 39.

## 3. Compte par verdict (38 branches)

| verdict | nombre |
|---|---|
| DÉJÀ EN PROD | 6 (w2-kv3, w4-rls-gesundheit, ba-13-36-2, zero-p078, perf-team-rendu, t33) |
| DÉJÀ AU 39 | 7 (w4-lesen, a2-outils, a3-lib-fix, a3-lib-wagon37, hotfix-team-css, josan-sur34, sim5/integration) |
| COPIE / ANCIENNE VERSION | 12 (ba-06-verwaltung → PLAN-4 UK-03 ; zero-pr-tl-c-04 → PLAN-2 G7, PLAN-1 P12, PLAN-4 ST-07/FZ-10, PLAN-3 P15 ; les 10 ln-ordre → PLAN-3 P79) |
| SANS CODE D'APP | 4 (a3-app, sans-npx-2, ketten-500-banc, noms-v3) |
| DÉPASSÉE | 4 (w2-rls-tbz-2, w3-menues-taux, ketten-einmal, s-lib37-waise) |
| REFUSÉ (interdit T45) | 1 (t45-37) |
| À AJOUTER | 4 (F1, F2, F3 au train 42 ; F4 au train 39) |
