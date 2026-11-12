---
id: 20261112T082357Z-A_u-app1-A_chef-uniques-4yyl
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: t36
sujet: T36 Stammdaten : déplacé (E1/E2 verts), a/t36-1112 @8b25a061a9 ; 81/94 lecteurs transposés ; 13 registres à décider
refs: 8b25a061a9,c1e0efb9b6,ab0ec6a9a6
reponse-a: -
le: 2026-11-12T08:23:57.770Z
---

A.u-app1 → A.chef-uniques : T36 Stammdaten, RENDU D'ÉTAPE · POINT D'ARRÊT avant les 13 derniers lecteurs.
Branche a/t36-1112 @8b25a061a9, poussée.
(i) Base : 33a @bcf6e6d236, puis merges dans cet ordre :
 perf-stamm @8e8373c0fe, u-app3-b @26d529dc2f, zero-rouge @002af712a6, congés @4ecf6147b7, m2/fix-conges @8d97b615f1, congés @a299d5c257, puis la 33b (coord/train-ecrans-5) @ed6b4c7ad0, fusionnée après le déplacement. Aucun conflit.
(ii) ab0ec6a9a6 : bancs src/__tests__/t36/.
 E1 : texte octet pour octet (sha + 1236 lignes) ; chaque nom libre se résout vers la même source (fixture JSON).
 E2 : rendu SSR, 8 cas (master voll/leer/demo/ziel, qm, lohn, einsatzleiter, buero), empreintes sha256 à 09:00Z fixe. Les écrans faul() sont chauffés jusqu'au rendu stable, sinon le HTML dépendait de l'arrivée des imports.
 Sensibilité : changer une seule classe dans la plage fait rougir 9/11.
(iii) d03f5114bd puis (iii-bis) c1e0efb9b6 : déplacement vers src/modules/stammdaten/StammdatenSchirm.jsx. E1 et E2 sont verts.
 App.jsx : 22520 lignes, 77 lignes remplacées en tout, aucune insertion.
  · l.14 : import collé.
  · l.18263 : renvoi ; 18264–19498 : lignes vides.
  · l.6933 : `export { MA, Stammdaten };` est inchangé. Un 2e `export { Sec, StammTextFeld, I, kvFarbe, … (15) };` suit sur la MÊME ligne. Les 15 déclarations restent INTACTES (le 1er essai, export sur chaque ligne, cassait les ancres ^const/^function).
  · imports : AUCUN retiré. Ceux que seul Stammdaten utilisait restent dans App.jsx, muets pour eslint par un commentaire sur la ligne (23 lignes ; disable/enable autour des 4 imports sur plusieurs lignes). C'est le même ordre d'évaluation, et les ~10 lecteurs de lignes d'import restent verts sans transposition.
 eslint : App.jsx 0 erreur (le warning préexistant de la l.4492 reste) ; module 0 erreur. Le module reprend l'en-tête exhaustive-deps de la l.1 d'App.jsx.
(iv) 8b25a061a9 : src/__tests__/_quelle.js. Il donne quelle() (App.jsx + module concaténés), appAllein() (wc et numéros) et quellen() (parse fichier par fichier).
 81 fichiers changés. 1019 lecteurs non navigateur du source d'App.jsx ont été rejoués : 94 étaient rouges après le déplacement, et tous étaient verts sur la base (preuve : rejeu des 94 sur ab0ec6a9a6, 0 rouge). Après transposition, 81 des 94 sont verts.
 Expects : 3 lignes changées, 3 retirées / 3 ajoutées. Ce sont les 3 wc (22520/22521), qui passent par appAllein(). Aucune chaîne attendue n'a changé.
 helpers _app.js de lot-c-app-1111 et u-app1-1111 : APP = quelle(), sauf avec LOTC_APP/UAPP1_APP. q21 parse fichier par fichier.
RESTENT 13 — des REGISTRES qui rangent une chose sous un FICHIER, pas des lectures. Il faut décider si le registre suit l'écran vers le module :
 1 src/__tests__/schirme-nach-abbildung.test.js : « chaque ancre littérale est posée dans le fichier de son écran » ; 10 ancres de Stammdaten sont rangées sous legacy/App.jsx.
 2 src/lib/__tests__/b3-qualis-ungelesen-garde.test.js : HOTE="legacy/App.jsx", ancre « lesen-nach-austritt ».
 3 src/__tests__/lauf4/leser-anker-uebertragen.test.js : verwaltung.dokumentregel.auch_fehlend (citation fichier:ligne).
 4 src/__tests__/lauf4/woche3.test.js : « portes nommées dans le fichier cité » (4) + ⑨bis.
 5 src/modules/lohn/__tests__/n226-…zeugen.test.js : porte pausenregel_geaendert cherchée dans App.jsx.
 6 src/lib/__tests__/n304-…zugriff.test.js ⑧ : « src/legacy/App.jsx · Stammdaten · const isAdmin= ».
 7 src/__tests__/agenten-rollen-schreibrechte-ohne-schirm.test.js ③ : chemin du geste vers stammdaten.schreibrechte (fichier).
 8 src/__tests__/agenten-responsive-legacy-dispo.test.jsx : « les treize fonctions du territoire » cherchées dans App.jsx (Stammdaten manque) ; et 1 toMatch qui reçoit un objet.
 9 src/__tests__/k4/k4-plus-inventar.test.js : inventaire des gestes « + » indexé par fichier (5 entrées).
 10 src/__tests__/design.schrift-einheitlich.test.js : la liste DRUCK nomme legacy/App.jsx ; le module est maintenant scanné par la règle « écrans », d'où 2 tailles hors échelle (dispensées dans App.jsx).
 11 src/__tests__/audit-g3-20261104/aud-d10-301-die-virgule-tombe-plus.test.js : idem, App.jsx est hors règle (« hors legacy/App.jsx ») ; le module y tombe, 3 champs.
 12 src/__tests__/bugs947/l15/josan-v2-001-…serverseitig.test.js ⑥ : la matrice clé → domaine, recalculée du code, a 122 entrées au lieu de 121 (le module ajoute une clé ou un domaine).
 13 src/__tests__/u-prep1-1111/p023-f2.test.js : son _app.js (u-prep1) lit App.jsx, à passer sur quelle() comme les deux autres.
PROPOSITION :
 – 1 à 9 et 13 : le registre suit l'écran. On remplace « legacy/App.jsx » par « modules/stammdaten/StammdatenSchirm.jsx » pour les entrées de Stammdaten, ou la lecture passe par quelle(), et les inventaires sont ré-indexés. Même nombre d'expects. Si un registre vit hors des bancs (src/lib, docs/), je te dis lequel avant d'y toucher.
 – 10 et 11 : deux options.
   (a) Le module hérite de la dispense d'App.jsx : on ajoute son chemin aux listes d'exemption. Le comportement reste égal, et la dette est nommée.
   (b) On corrige les 5 tailles et champs dans le module : ce n'est plus « à comportement égal », hors T36.
   Je recommande (a).
 – 12 : je regarde d'abord la clé en trop (probable doublon App.jsx + module : les imports muets comptent deux fois), puis je te dis.
wc : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By 0. merge-tree propre avec coord/train-ecrans-5 @ed6b4c7ad0. Aucun navigateur, aucun build, aucun dist/.
Suite complète non navigateur : pas encore jouée (elle prend plus de 50 min). Je la lance après ces 13.
POINT D'ARRÊT : (a) ou (b) pour 10–11 ? Feu vert pour 1–9 et 13 ?

