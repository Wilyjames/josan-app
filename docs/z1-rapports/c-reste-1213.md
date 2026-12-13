# Rapport des lots C16 et C-reste (Josan Zwilling), 13.12.2026

Branche `z1/c-reste-1213`, partie de `z1/zwilling-fusion-1213` (43fec33572).
Clé neuve : `zwilling:concept_reste_1213`. Elle est éteinte par défaut et lue avec `schalterAn`.
Fiche : `docs/schalter/zwilling-concept-reste-1213.md`.
Commits : a2be4f1521 (code), b48904a5ed (bancs AUS et AN, correction de NetzCockpit), 57f04780e0 (relecture des captures). Le dernier commit porte ce rapport.

## 1. Ce qui a été fait, en bref

- **Clé éteinte = rendu d'hier, à l'octet.** Les références ont été rendues sur le commit d'avant le lot, dans un worktree, avec le même monde inventé. Elles sont comparées octet par octet à la bande, à la « Kette der Stunde », à « Mein Regelkreis » et à la matrice du Regler. Trois formes d'AUS sont testées : clé absente, « aus », « AN » mal écrit. Avec la clé éteinte, rien n'est lu (banc `concept-reste-1213-aus.test.jsx`).
- **Tout le code neuf** est dans `src/modules/zwillingRegler/conceptReste/` (12 fichiers). Les fichiers communs sont branchés par une ligne. À trois endroits, la ligne existante est modifiée sur place : des bancs citent GfCockpit.jsx et d'autres fichiers par numéro de ligne, et cette méthode garde le même nombre de lignes.
  - `etape5/ZwillingModulBand.jsx` : 4 lignes modifiées, 0 ajoutée.
  - `components/StundenKette.jsx` : 1 import, 1 ligne de rendu, 3 signatures modifiées.
  - `etape4/ProfilRegelkreis.jsx` : 1 import modifié, 1 ligne ajoutée.
  - `etape7/ReglerSeite.jsx` : 1 import, 1 ligne ajoutée.
  - `smart/components/Lage.jsx` : 1 ligne modifiée, pour passer `onGehZu` à la chaîne.
  - `koordination/components/GfCockpit.jsx` : 3 lignes modifiées, 0 ajoutée.
  - `koordination/components/TeamleiterBereich.jsx` : 2 lignes modifiées, 0 ajoutée.
  - `tagesbericht/components/NetzCockpit.jsx` : 2 lignes modifiées, 0 ajoutée.
- **Fichiers non touchés** : App.jsx, styles.js, roles.js, AuthGate.jsx, la CSS commune, la paie, les migrations.
- **Rien n'est écrit, aucun appel serveur neuf, aucune clé interdite.** Lectures, seulement quand la clé est allumée :
  - le Wochenplan, de −2 à +4 semaines ;
  - `state:ln` et `state:durchfuehrung` ;
  - la file du serveur déjà tenue par la coque.
- **Aucune donnée de paie ni de santé** : les faits `GESCHUETZT` et `ZWILLING_GESCHUETZT` sont exclus, et un écran de paie n'ouvre aucun fil.

## 2. Les lignes PARTIEL et MANQUE qui restent après le partage du plan (section 2)

J'ai retiré les lignes que le plan attribue à fix1 à fix5, r36, raccord 7 ou josan-voll2 :
- tout le chapitre 6 (fix5) ;
- tout le chapitre 11, profil par profil (fix1 et fix2) ;
- Fristen (A2) ; Soll et maillons 1, 6, 7 (A3, A4, B10) ;
- exécuteur et autonomie (A5) ; assistants (A6) ; catalogue partout (A8, B3) ;
- goulot, descente du Soll, poids et leviers (A9, B1, B5) ; propagation (A10, B2) ;
- Vorausblick, observateur et anomalies (A11) ; simulateur commun (A12) ;
- lignes inhaberin (A13) ; étape 8 (A14, B8) ; Ketten (A15) ; Vertretung (B4) ;
- Regler : effets croisés, autonomie et 5e boucle (B7) ; traces (B9) ;
- Leitstand : tuiles, tri, options, curseur (B6) ;
- raccords 3, 6 et 7.

Il reste ces lignes. « A » renvoie à `konzept-A-1213.md`, « B » à `konzept-B-1213.md`, et la ligne du concept est entre parenthèses.

| # | ligne de l'audit (ligne du concept) | statut | banc | sha |
|---|---|---|---|---|
| A16.1 | A ch.5 geste « fil de l'objet : personne, Schicht, projet » ; A ch.7 « Verbunden devient le fil de l'objet » (concept l.178, l.322) | **fait** : `faden.js`, `BandReste.jsx` ; fil chronologique, tous modules, de la personne, de la Schicht et du projet ; un clic ouvre le module | `concept-reste-1213.test.js` ④, `…-schirm` ② | a2be4f1521, 57f04780e0 |
| A16.2 | A ch.5 geste « toute liste se range par heures en jeu » ; A ch.5 cap.6 « heures absentes des faits » ; A ch.7 raccordement 2 « aucun fait ne porte d'heures » (l.175, l.162, l.306) | **fait côté écran** : heures mesurées sur le plan (`effekt.js`) ; la bande, le Kompass du GF-Cockpit et le Radar du Teamleiter sont triés par heures. **Reste** : les heures ne sont pas écrites dans `zwilling_fakten` côté serveur (migration de fix4) | ② de `concept-reste-1213.test.js`, ① et ⑥ de `…-schirm` | a2be4f1521 |
| A16.3 | A ch.5 cap.2 et geste « Warum? » ; M4.6 « Warum? remonte au premier événement » (l.157, l.176) | **fait** : `warum.js`, `WarumLebendig` ; la chaîne est rebâtie à chaque ouverture et relue toutes les 30 s ; chaque maillon est daté et vieilli, et le premier événement est marqué | ③ de `concept-reste-1213.test.js` | a2be4f1521 |
| A16.4 | A ch.4 « Chaque Ist montre sa fraîcheur… veraltet non affiché ; Regelkreis sans fraîcheur » ; B ch.15 L « chaque chiffre porte sa fraîcheur » (boucle de profil) (l.113, l.741) | **fait** : `RegelkreisFrische.jsx`, avec l'heure, la source de chaque objectif, « veraltet » au-delà de 30 min et « Quelle antwortet nicht » ; « veraltet » apparaît aussi sur la chaîne | ⑥ de `concept-reste-1213.test.js`, ③ et ④ de `…-schirm` | a2be4f1521 |
| A16.5 | A ch.3 « On descend d'un clic : écart, maillon, projet, profil, action » ; B ch.15 L « clic sur un maillon : par projet, par profil, par action » (l.96, l.737) | **fait** : `drill.js`, `KetteReste.jsx`, en heures ; seulement sur un maillon que la chaîne mesure | ⑦ de `concept-reste-1213.test.js`, ③ de `…-schirm` | a2be4f1521, 57f04780e0 |
| A16.6 | A ch.2 « Le temps mort est mesuré… pour chaque boucle » ; ch.12 colonne « Temps mort » (l.45, l.683) | **fait** : `totzeit.js`, pour Schicht → Durchführung, Schicht → LN et LN → geprüft ; médiane, 90 %, cas en attente, observateur au-delà du seuil | ⑤ de `concept-reste-1213.test.js` | a2be4f1521 |
| A16.7 | M4.7 « Paramétrage sur une page : … pas d'objectifs par profil » ; B ch.15 P (l.758-760) | **fait** : `ReglerMatrixZiele.jsx` ; dans la matrice : maillon, objectifs préremplis (Startwert Kap. 11), source, mesurable ou non, temps mort de la boucle | ⑧ de `concept-reste-1213.test.js`, ⑤ de `…-schirm` | a2be4f1521 |
| C1 | A ch.2 « Écart … tendance et prévision … feu vert, orange, rouge » (l.30) | **fait** : `ampel.js` ; un feu par maillon contre son Soll, la tendance de la Lücke et une prévision « geschätzt » (seulement avec deux semaines mesurées) | ⑨ de `concept-reste-1213.test.js`, ③ de `…-schirm` | a2be4f1521 |
| C2 | B ch.12 « Vitesse Schicht : … pas de vue une heure précise » (l.688) | **fait** : en tête du fil d'une Schicht, « besetzt », « bestätigt » et « Bedingungen grün / offen » | ④ de `concept-reste-1213.test.js`, ② de `…-schirm` | a2be4f1521 |
| C3 | M4.1 « "Alles erledigt" seulement si vrai… netzCockpit « Alles erledigt 🎉 » inchangé » | **fait** : `wahrheit.js` ; l'écran affiche « Alles erledigt » seulement s'il n'y a rien en attente, aucun problème et aucune erreur | ⑨ de `concept-reste-1213.test.js`, ⑦ de `…-schirm` | a2be4f1521, b48904a5ed |
| C4 | M4.5 « Six gestes sur chaque écran » | **partiel** : la bande porte maintenant 4 des 6 gestes (bande, tri, Warum, fil). L'aperçu d'impact et « Et si ? » appartiennent au raccord 7 et à josan-voll2 | — | — |
| R1 | A ch.1 « Le réglage tient sur une page : paramètres = Fristen d'étape seulement ; maillons sans paramètres » (l.21) | **reste** : il faut des paramètres serveur par maillon dans `zwilling_regler_*`, une migration que fix2 modifie déjà (risque de conflit) ; à reprendre après la pose de fix2 | — | — |
| R2 | A ch.2 « Perturbations : Sperrpause et panne non suivies » (l.33) | **reste** : aucun module n'émet ces événements ; l'émission passe par `ereignisMelden`, que fix1 branche (Planänderung). À reprendre sur sa base | — | — |
| R3 | A ch.5 cap.1 « Un seul état… file locale + file serveur mélangées » ; ch.7 raccordement 1 « Mein Zwilling / Netz Cockpit lisent leurs sources » ; ch.7 constat « deux mondes » (l.155, l.303) | **reste** : cela remplace la source de quatre écrans ; c'est le travail de fix3 (catalogue partout) et de fix4 (assistants dans la file) ; le faire ici doublerait leur travail | — | — |
| R4 | A ch.5 cap.10 « Rejouer et prouver : reconstitution d'une semaine » (l.164) | **reste** : il faut des instantanés historiques. Le curseur de temps du Leitstand est à fix2 (B6) ; à construire ensemble | — | — |
| R5 | A ch.5 cap.12 « entraînement sur la semaine passée » (l.166) | **reste** : le scénario `training` du simulateur commun est à fix2 (A12) | — | — |
| R6 | A ch.7 « Le Dossier garde chaque décision du régulateur » (l.322) | **reste** : il faut une écriture serveur et une migration additive. Pas fait faute de temps ; aucune écriture n'a été ajoutée dans ce lot | — | — |
| R7 | A ch.8 Celonis « pas de position LV » ; M4.2 « objets véhicule, logement, position LV jamais remplis » (l.336) | **reste** : ces objets sont remplis par les émetteurs (assistants de fix4) | — | — |
| R8 | M4.1 « autres postes relisent en ≤ 5 min » | **reste** : il faudrait un abonnement temps réel à `zwilling_katalog` ; c'est un changement de la coque (fichier sensible), non fait | — | — |
| R9 | M4.1 « Vérification profil par profil… pas de résultat détaillé dans le dépôt » | **reste** : cette vérification demande staging et prod, qui sont interdits à cette session | — | — |
| R10 | M4.7 « nombre de comptes au lieu du titulaire » ; B ch.15 P « lecture seule ; on ne règle rien depuis cette page » | **reste** : il faut changer le RPC `zwilling_regler_lesen` (migration) et ajouter des gestes d'écriture ; fix2 touche ce RPC | — | — |
| R11 | M2 Lesebestätigung, M5/M6 comptes rendus | **hors code** : ce sont des règles de méthode, qu'aucun banc ne prouve | — | — |

## 3. Bancs

- Bancs du lot (3 fichiers, 40 cas) : **40/40 en UTC, 40/40 en Europe/Berlin**.
- Bancs qui citent les fichiers touchés, plus les bancs Zwilling, Netz-Cockpit et design : 228 fichiers. Les comptes de la tête finale, en UTC puis en Berlin, sont donnés en fin de rapport.
- Rouges trouvés et corrigés pendant le lot :
  - `NetzCockpit.jsx` : mon import était collé après un commentaire `//`, d'où une ReferenceError. Le banc ⑦ l'a trouvé ; c'est corrigé (b48904a5ed).
  - `design.klassen-existieren` : j'utilisais la classe `zsk-knopf` d'un autre fichier ; elle est remplacée par `zkr-zurueck` (57f04780e0).
  - `design.schrift-einheitlich` : mes tailles en px sont remplacées par `var(--fs-*)` (57f04780e0).
- Rouge qui reste, et qui existait avant ce lot : `design.schrift-einheitlich` compte **75 tailles hors échelle, avant comme après le lot**. Je l'ai mesuré sur le commit d'avant, dans un worktree. Aucune ne vient de mes fichiers. Elles sont dans LnStandKarte, SollLvMatrix, StundenKette (étape 3), VerteilungRegler et d'autres fichiers ; c'est la tâche Q9 du plan.

## 4. Captures relues

Scène : `src/modules/zwillingRegler/__tests__/browser/concept-reste.html`, avec `?t=band|kette|regelkreis|regler` et `&dark=1`.
16 captures (390 et 1440 px, clair et sombre), relues une par une. Aucune erreur de page, aucun débordement horizontal (mesuré).
Une sélection est dans `docs/z1-rapports/captures-c-reste-1213/`.

Défauts trouvés à la relecture, puis corrigés :
- des boutons trop grands à cause d'une règle commune plus spécifique ;
- la mention du temps mort qui dépassait à 390 px ;
- une date répétée dans « Warum? » ;
- un fait affiché deux fois dans le fil ;
- un drill-down sur un maillon que la chaîne disait « nicht gemessen ».

## 5. À faire par Z1

- Fusionner, puis allumer `zwilling:concept_reste_1213` en staging et vérifier sur un vrai plan, en particulier :
  - les heures du tri ;
  - le temps mort réel ;
  - la file du serveur, qui ne donne les événements que si `zwilling:ein_zustand_1213` est allumée.
- Reprendre R1 à R10 après les poses de fix1 à fix4.

## 6. Compteurs finaux (tête de la branche avant ce rapport : 57f04780e0)

228 fichiers de bancs : ceux du lot, ceux qui citent les fichiers touchés, les bancs Zwilling, Netz-Cockpit et design.

| fuseau | fichiers | cas |
|---|---|---|
| UTC | 227 verts, 1 rouge | 2660 verts, 1 rouge |
| Europe/Berlin | 227 verts, 1 rouge | 2660 verts, 1 rouge |

Le seul rouge est `design.schrift-einheitlich`. Il existait avant ce lot et compte le même nombre de tailles, 75 avant comme après. Aucune ne vient de `conceptReste/`.
