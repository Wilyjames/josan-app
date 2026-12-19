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
| R1 | A ch.1 « Le réglage tient sur une page : paramètres = Fristen d'étape seulement ; maillons sans paramètres » (l.21) | **fait en partie (par fix2) — CORRIGÉ le 13.12 après Q1** : j'avais écrit « les maillons n'ont pas de paramètre » ; c'est faux. `GLIED_PARAMETER` (`leitstand/ReglerVoll.jsx`) donne des paramètres aux maillons 2 à 7, affichés et actifs. Mon banc ne le voyait pas, à cause d'une regex sensible à la casse ; il est corrigé et prouve maintenant l'état réel. Reste : le maillon 1 et les 8 conditions n'ont pas de paramètre. Les Fristen se règlent (`zwilling_frist_setzen`) | `concept-reste-1213-rest.test.jsx` « R1, R4, R5 » | 01e95b7d2e |
| R2 | A ch.2 « Perturbations : Sperrpause et panne non suivies » (l.33) | **fait** : deux événements neufs dans la file unique (`sperrpause` → Einsatzleitung, Projektleitung, Fahrgemeinschaft, Unterkunft, LN ; `panne` → Fuhrpark, Einsatzleitung, Fahrgemeinschaft), connus du serveur seulement clé allumée (migration 20261213170000, `zwilling_ereignis_profile` en sur-ensemble, les huit d'hier mot pour mot) ; geste « Störung: Sperrpause entfällt » / « Panne » dans le fil d'une Schicht, en deux temps (choisir, confirmer) | `concept-reste-1213-pglite.test.js` ②⑥⑦, `concept-reste-1213-rest.test.jsx` R2 | 01e95b7d2e |
| R3 | A ch.5 cap.1 « Un seul état… file locale + file serveur mélangées » ; ch.7 raccordement 1 (l.155, l.303) | **fait sous la clé**, à partir de fix3/fix4 (`zustandStand`, `entscheidungenFuer`), sans les doubler : `conceptReste/EinZustand.jsx`. Mein Zwilling montre « Auch in deiner Liste » (points du dossier, rouges d'abord, puis par Frist). Le Netz vide dit « Nichts wartet auf dich — aber nicht alles ist erledigt » ou « … in deiner Liste stehen noch N Punkte » au lieu de « alles erledigt ». Clé éteinte : le Schirm d'hier | `concept-reste-1213-rest.test.jsx` R3 (14/14 UTC et Berlin) | 0399da772d |
| R4 | A ch.5 cap.10 « Rejouer et prouver : reconstitution d'une semaine » (l.164) | **fait (par fix2, prouvé ici)** : le curseur du Leitstand « Vorwoche (rejouée) » et `zwilling_ablauf_rejeu` ; ma tendance de la Lücke rejoue aussi chaque semaine sur la mesure de la vue | `concept-reste-1213-rest.test.jsx`, `concept-reste-1213-premium.test.jsx` ④ | 01e95b7d2e |
| R5 | A ch.5 cap.12 « entraînement sur la semaine passée » (l.166) | **fait (par l'étape 7/fix2, prouvé ici)** : « Als Übung speichern » (mode `training`, ne change rien) dans les Szenarien du Regler | `concept-reste-1213-rest.test.jsx` | 01e95b7d2e |
| R6 | A ch.7 « Le Dossier garde chaque décision du régulateur » (l.322) | **fait** : les décisions étaient écrites dans deux journaux (`zwilling_regler_verlauf`, `zwilling_soll_verlauf`) ; `zwilling_dossier_lesen` les rend en UNE liste (Leitung seulement) ; l'onglet « Verlauf » du Regler devient « Dossier » (Regler + Soll de la chaîne, avant → après, qui, quand) ; lecture tombée : la liste d'hier, dite | `concept-reste-1213-pglite.test.js` ④, `concept-reste-1213-rest.test.jsx` R6 | 01e95b7d2e |
| R7 | A ch.8 Celonis « pas de position LV » ; M4.2 « objets véhicule, logement, position LV jamais remplis » (l.336) | **fait sous la clé** pour véhicule et position LV : la Panne (01e95b7d2e) et `conceptReste/objekte.js`, que `messungAus` (fix, `zwillingZustand/zustand.js`) appelle sous la clé. `fahrzeug_tuev_laeuft_ab`, `fahrzeug_bedarf` → `fahrzeug` ; `lv_alarm` → `lv_position` ; `objekt_ref` = hachage court de l'objet. **Reste : le logement**, car aucune règle ne nomme encore un logement ; rien n'est inventé | `concept-reste-1213-rest.test.jsx` R7 ; `concept-reste-1213-pglite.test.js` ⑥ | 0399da772d |
| R8 | M4.1 « autres postes relisent en ≤ 5 min » | **fait (déjà en place, prouvé)** : `zwillingRegler/laden.js` relit le catalogue toutes les 5 min et au retour sur l'onglet ; mes lectures (`conceptReste/laden.js`) aussi. Mon rapport précédent se trompait | `concept-reste-1213-rest.test.jsx` R8 | 01e95b7d2e |
| R9 | M4.1 « Vérification profil par profil… pas de résultat détaillé » | **fait en local** : chaque profil du bureau a son maillon ou sa condition et ses objectifs, chacun avec sa source ou « noch nicht messbar » (tableau des captures `regler-*`). La vérification sur staging/prod reste à Z1 : interdite à cette session | `concept-reste-1213-rest.test.jsx` R9 | 01e95b7d2e |
| R10 | M4.7 « nombre de comptes au lieu du titulaire » ; B ch.15 P « lecture seule » | **fait** : `zwilling_regler_titulare` (Leitung seulement, comptes actifs, absence du jour) ; la matrice dit « Getragen von » + noms (absent marqué, « Niemand trägt dieses Profil ») ; la moitié « lecture seule » est levée par fix2 (Fristen, Soll, autonomie réglables) | `concept-reste-1213-pglite.test.js` ⑤, `concept-reste-1213-rest.test.jsx` R10 | 01e95b7d2e |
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
- Appliquer la migration `20261213170000_zwilling_concept_reste.sql` en staging (additive, inverse sans effacement) avant d'allumer la clé : sans elle, Dossier et titulaires disent « nicht gelesen » et gardent l'écran d'hier.
- ~~Reprendre R3 et la fin de R7~~ : fait (0399da772d). Il reste le logement de R7, en attente d'une règle qui le nomme.

## 6. Compteurs finaux (tête de la branche avant ce rapport : 57f04780e0)

228 fichiers de bancs : ceux du lot, ceux qui citent les fichiers touchés, les bancs Zwilling, Netz-Cockpit et design.

| fuseau | fichiers | cas |
|---|---|---|
| UTC | 227 verts, 1 rouge | 2660 verts, 1 rouge |
| Europe/Berlin | 227 verts, 1 rouge | 2660 verts, 1 rouge |

Le seul rouge est `design.schrift-einheitlich`. Il existait avant ce lot et compte le même nombre de tailles, 75 avant comme après. Aucune ne vient de `conceptReste/`.

## 7. Deuxième passe, après la fusion c8314e827f (demande de Z1)

Fusion de `z1/zwilling-fusion-1213` (f3f33bb1ab) : 2dab6d0778. La référence « clé éteinte » a été rendue de nouveau sur cette tête, dans un worktree, sans les lignes du lot (le passage design HF avait changé les tailles de la bande) : f108bd02a2. Le code de la passe : 01e95b7d2e, puis la finition grand écran et ce rapport.

**1. Le reste du concept dans la Kette premium** (`conceptReste/PremiumReste.jsx`, `premium.js`, branché dans `kettePremium/KettePremium.jsx` : 1 import ajouté, 2 lignes de rendu ajoutées, la signature modifiée sur place).
- Dans le détail d'un maillon mesuré qui perd : « Wer holt die Stunden zurück » (Lücke › maillon › toutes Baustellen ou une › profil › action), le chiffre perdu, le profil et ses actions (la première marquée), « Warum? » vivant sur chaque fait, les Schichten perdues (4 montrées, 2 colonnes sur grand écran) chacune avec son fil.
- Dans la colonne : « Tempo des Regelkreises » — tendance de la Lücke semaine contre semaine (KW 49 : 4,1 % → KW 50 : 14,8 %, prognose « geschätzt »), temps mort de chaque boucle (sans médiane : l'attente la plus ancienne, jamais « nicht gemessen » à côté de « über Grenze »).
- Mêmes règles que la vue (`fix:stundenkette_wahrheit_1213` : « noch nicht erfasst » n'est jamais une perte). Preuve : pour chaque maillon mesuré, les heures du drill = la perte affichée par la vue, Baustelle par Baustelle (20 h, 67,2 h, 16 h).
- **Rien en double** : pas de feux (la vue colore déjà le Soll), pas de « Schwächstes Glied » (la vue a l'Engpass), pas de second « veraltet » ni de second « in Ordnung ». KetteReste reste seulement dans la vue d'hier.
- **Les deux clés éteintes** = l'écran d'hier ; clé du reste éteinte avec premium allumée = la vue premium de la fusion, **à l'octet** (référence `fixtures/conceptReste-premium-vorher.json`, rendue sur f3f33bb1ab, identique UTC et Berlin).

**2. Les lignes R1–R10** : voir le tableau de la section 2 (chaque ligne : fait, ou décidé avec la raison). Migration additive `20261213170000_zwilling_concept_reste.sql` (date après toutes les existantes, aucune table, garde bureau + clé + Leitung, inverse qui n'efface rien) ; prouvée sur l'arbre entier des migrations (PGlite, 7/7).

**3. Écrans, grand écran** : captures à 2560×1080, 1920×1080, 1440 et 390, clair et sombre, relues — `docs/z1-rapports/captures-c-reste-1213/v2/` (48 fichiers ; pour 1920 et 2560, la vue 1080 px `-sicht`). Défauts trouvés et corrigés à la relecture :
- le Regler restait une colonne de 1180 px à 2560 : sous la clé, la page s'élargit (1640 px à partir de 1800, 2040 px à partir de 2300) et la matrice passe à 4 puis 5 colonnes ; un premier essai perdait contre la feuille du Regler (spécificité) et écrasait cinq colonnes dans 1060 px — corrigé ;
- le Dossier dépendait de la feuille du Regler : autonome, en rangées (quand · quoi · avant → après · source) sur grand écran, en cartes à 390 ; colonne des valeurs alignée ;
- le temps mort disait « nicht gemessen » à côté de « über Grenze » ;
- dans la chaîne d'hier (premium éteinte), les deux tuiles s'étiraient sur 1060 px chacune : tuiles et feux côte à côte au-delà de 1400 px ; l'action principale du drill bornée ;
- la ligne d'exception de « Mein Regelkreis » avait sa pastille à 2000 px du texte : bornée à 760 px.
L'essentiel de la Kette premium (chiffres clés, 3 premiers maillons, conditions, tendance, temps mort) tient dans 1080 px à 2560 ; le détail ouvert d'un maillon prolonge la page.

**Compteurs de la passe** (tête 01e95b7d2e + finition) : 82 fichiers — bancs du lot (6 fichiers, dont PGlite), tous les bancs `zwillingRegler/__tests__`, ceux qui citent ReglerSeite, KettePremium, BandReste, ZwillingModulBand, `zwilling_ereignis_*`, et les bancs design.

| fuseau | fichiers | cas |
|---|---|---|
| UTC | 80 verts, 2 rouges | 867 verts, 2 rouges |
| Europe/Berlin | 80 verts, 2 rouges | 867 verts, 2 rouges |

Les deux rouges sont **déjà rouges sur la fusion f3f33bb1ab sans mon lot** (vérifié dans un worktree) :
- `raccord7-1213.test.jsx` ① « la source de la Lage » : la dernière ligne de Lage.jsx est l'import du Leitstand de fix2, le banc attend celui de ZwillingAccueil ;
- `design.schrift-einheitlich` : six tailles en px dans `leitstand/Leitstand.jsx`, `ProfilZieleVoll.jsx`, `ReglerVoll.jsx` (fix2). Aucune dans mes fichiers.
Bancs du lot seuls après la finition : 75/75 en UTC, 75/75 en Berlin (avec `design.klassen-existieren`).


## 8. Troisième passe (fusions 7e0a28726b puis 11aa36ead8)

- **La migration 170000 est rebâtie** (6edbdbee5d). La version précédente réécrivait `zwilling_ereignis_profile` avec la liste d'avant fix1/fix3, ce qui aurait effacé ausfall, sakra et le catalogue de 110500.
  - Elle copie maintenant les corps de 110500 mot pour mot et ajoute seulement `sperrpause` et `panne`, chacun avec un titre fixe dans `zwilling_ereignis_titel`.
  - L'inverse rend les corps de 110500.
  - Le banc PGlite vérifie chaque ligne de 110500 dans les deux fichiers.
- Dans la chronologie premium de HF3, l'onglet Verlauf passe par `DossierWahl` sous la clé. La Übersicht premium montre « Getragen von », avec les titulaires et les objectifs par profil.
- R3 et la fin de R7 : voir section 2.
- Bancs après R3/R7 (avant la fusion 11aa36ead8) : 127 fichiers, 2369 verts en UTC et en Berlin.
  - 17 rouges, identiques dans les deux fuseaux et déjà rouges sur la fusion 11aa36ead8 (vérifié dans un worktree) : `zwilling-kette-fusion-1204-aus`, `zwilling-verantwortung-1204-aus`, `zwilling-verteilung-1204-aus`, `netz-vorschlag-eindeutig-1208` (md5 de la clé éteinte) et `design.schrift-einheitlich`.
- Tableau final : `docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md`.
