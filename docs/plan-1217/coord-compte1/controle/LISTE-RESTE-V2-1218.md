# V2 du jumeau numérique — LA LISTE UNIQUE DE CE QUI RESTE (18.12.2026, ~16 h UTC)

Fusion, par la coordination, des trois études faites ligne par ligne :

| Étude | Fichier (branche) | Couvert | Résultat |
|---|---|---|---|
| ÉTUDE-V2-1 | `ETUDE-1-concept-001-877.md` (`reprise/etude-v2-1-1218` @ 71cf612f39) | concept l. 1–877, sans trou (contrôle §14) | 429 exigences : 30 en prod · 31 faites hors prod · 301 partielles · 36 pas faites · 2 contredites · 29 non vérifiables |
| ÉTUDE-V2-2 | `ETUDE-2-concept-878-1800.md` (`reprise/etude-v2-2-1218` @ ea861c1ee8) | concept l. 878–1800, sans trou (contrôle par script) | 690 lignes : 188 en prod (dont 106 simples références) · 17 hors prod · 362 partielles · 45 pas faites · 4 contredites · 8 non vérifiables |
| ÉTUDE-V2-3 | `ETUDE-3-planspiel-temps-reel.md` (`reprise/etude-v2-3-1218` @ d52687b809) | Planspiel en prod lu en entier (générés, images et données : structure, dit) + 83/83 dossiers de `src/modules` + concept en entier pour le Planspiel | architecture du Planspiel « jumeau en direct », 11 lots E0–E10, ≈ 113 Std., aucune migration |

Référence « fait en production » : `docs/plan-1217/etude-v2/PROD-STAND-1218.md` (photo de la prod du 18.12.).

## 1. Le constat, en une phrase par point

1. **Rien de la V2 n'est visible en production.** Les moteurs V2 sont en prod (clés AN) mais aucun écran ne les importe ; les écrans existent dans la pose k, clés AUS.
2. **Le Planspiel d'aujourd'hui n'est pas en direct** : 14 lectures faites une fois à l'ouverture, relecture des dossiers toutes les 60 s ; une partie est figée ou inventée (monde d'exercice, copies du 13.12 et du 15.12, scénarios minutés, « KW 51 = jetzt »).
3. **Les tuyaux du direct existent déjà en prod et ne sont pas branchés** : signal par clé `app_state_rt` (≈ 0,3 s), Broadcast « zwilling » (allumé), `rechte_rt`, journal `event_log`/`verlauf_seite` (mode `tables` vérifié en prod : non vide), droits par domaine et montants de paie masqués côté serveur.
4. **Sécurité** : les écrans V2 ne filtraient pas par droits → corrigé le 18.12 (V2-RACCORD LOT 4e, `anschluss/sicht.js`), fusionné dans la pose k. Aucun écran V2 ne sera allumé sans ce filtre.
5. **Contradictions trouvées** (6) : couverture `hotfix:abdeckung_1214` ignorée par la V2 réelle (**corrigé** 4d) ; Projekte « niveau 2 » contredit par l'ordre du 17.12 (**corrigé** V2-SELBST 4) ; un second exécuteur V2 double l'exécuteur commun Vernetzung (**à faire**, lot R6) ; en V1 un fait non redit se ferme (**à faire**, R8) ; « indivisible » par défaut au lieu de « par type de prestation » (**à faire**, R12) ; un document de diagnostic mal rangé (**corrigé** V2-SELBST 4).

## 2. Ce qui a déjà été fait AUJOURD'HUI à partir des études (dans la pose k, clés AUS)

- Juges sans paie (qualifications, absences, formations, documents des Mitarbeiter) → la V2 peut dire « bereit » pour de vrai (V2-RACCORD 4b/4c).
- Relais Fahrzeuge / Material / Unterkünfte / Katalog en lecture seule (4b).
- Couverture `hotfix:abdeckung_1214` appliquée par la V2 (4d).
- Filtre des droits sur tout ce que la V2 montre (4e).
- Diagnostic ln et `tore.js` alignés sur la Vernetzung ; Projekte suit AUTO-MAX ; témoin 765/661/104 daté (V2-SELBST 3b/4).
- Absences accordées retirées de « Antwort erwartet » (V2-TERRAIN 2).
- Stopp par domaine dans le pupitre (P LOT 4) ; Stopp « dur » côté serveur en cours (P LOT 5).

## 3. LA LISTE — dans l'ordre, avec qui le fait

Les heures sont des **estimations** des études (heures de fenêtre), pas des mesures.

### Étape 0 — La pose k (coordination) · en cours
- Attend la fenêtre ROUGES (garde `zeit.test.js:291`), puis C24 (migration `20261218100000` qui referme un droit `anon`), puis les rouges `keine-paie` de `terrain/maEcht.js` (V2-TERRAIN).
- 5 migrations à poser : 202200, 202300, 202400, 20261218150000, 20261218160000 (+ 20261218100000 de C).
- Allumage ensuite, dans cet ordre : niveaux AUTO-MAX → `vernetzung:wirkung_lohn_1217` → pupitre P1, P2, P3, Stopp → écrans V2 (tranche 17.2 : Lage, Wochenplan, Dossier ; puis Vergleich, Krise, Selbst, MZ, Terrain) → `concept:v2_echte_daten_1217` seulement après R5. `concept:v2_signale_1218` reste AUS pendant le pilote.

### A. Le Planspiel jumeau en direct de toute l'application (ÉTUDE-3) · ≈ 113 Std. · fenêtre **V2**
| Lot | Quoi | Std. | État |
|---|---|---:|---|
| E0 | Préalables | 1 | **fait** (mode Verlauf vérifié, noms de clés validés, relevé de garde décidé) |
| E1 | Clé `planspiel:jumeau_live_1218` + « pouls » qui ne fait rien AUS | 4 | **lancé** (V2) |
| E2 | Les sonnettes : le Planspiel se réveille sur chaque changement (regroupé 2 s), bandeau Live / unterbrochen / Offline | 8 | **lancé** (V2) |
| E3 | Le fil « Seit deinem letzten Blick » : chaque événement de l'app rangé sur son bâtiment, sans doublon, sans paie | 14 | après E2 |
| E4 | Chaque élément porte « Stand hh:mm · Quelle » et un des 6 états de source | 12 | après E3 |
| E5 | Les quartiers V2 réels (personnel, véhicules, lits, matériel, bureau, catalogue) | 24 | après la pose k |
| E6 | Le quartier « Autopilot / Vernetzung » : réglages et actes séparés | 10 | après la pose k (P1) |
| E7 | Preuve des droits (Mitarbeiter : pas de ville ; motifs et paie : jamais) | 8 | après E5, E6 |
| E8 | Retirer toute la maquette (données inventées, copies figées, minuteries) — clé `planspiel:ohne_maquette_1218` | 20 | après E5, E6 |
| E9 | Recette et mesure en staging (délai visé 3–5 s) | 10 | après E8 |
| E10 | Allumage | 2 | coordination |

### B. Rendre la V2 juste sur les données réelles · ≈ 20 Std.
- **R5 / Lot A restant** : vérifier véhicules, lits, matériel, bureau (et plus seulement le personnel) ; réponse V1 à côté ; mêmes ids · **V2-RACCORD LOT 4f, lancé**.
- **R3** : sources et temps à l'écran (6 états, date de lecture, S−1/S+1, « neu lesen ») · ≈ 7 Std. · à attribuer.

### C. Les écrans de la V2 complets · ≈ 50–60 Std.
- **Lot B** : la Lage complète (engagements prêts / fragiles / bloqués, volet de décision, chaîne 7 maillons, frise, libellés §10.2) · 14–18 Std. · **V2-TERRAIN LOT 3, lancé** (après le rouge keine-paie).
- **Lot C** : Dossier, « Warum? », liens planning ↔ dossier et retour · 12–14 Std. · à attribuer (V2-MZ après son PRÊT).
- **Lot D** : Digitaler Zwilling 4 modes, scénarios, Steuerung, crise complète, écran 16 h 40, épreuve de résistance · 24–30 Std. · plusieurs fenêtres, à coordonner avec P (pupitre).

### D. Décider et exécuter (le plus risqué : écritures réelles) · ≈ 30–35 Std.
- **R6** : dossier de décision stocké, UN seul exécuteur (celui de la Vernetzung) · 14 Std. · après la pose k.
- **Lot E** : écran d'exécution, états réussi / refusé / en attente, reprise, annulation qui dit ce qu'elle restaure · 16–20 Std. · en dernier.

### E. Signaux, surveillance, événements · ≈ 25 Std.
- **R4** : signaux complets (lu, pris en charge, exécuté, vérifié ; lien vers le dossier ; pas de doublon V1/V2) · 9 Std. · 1 migration.
- **R8** : surveillance sans navigateur ouvert ; « nicht mehr gemeldet » distinct de « geschlossen » · 6 Std.
- **R10** : événements manquants (Auftrag geändert, panne, fin de vacation, factures) · 10 Std. · migrations. — Lié : **B LOT 57+** (les 232 Abläufe pas encore reconnus par le pont), lancé.

### F. Modèle, apprentissage, Assistent · ≈ 30 Std.
- **Lot F** : nature de la demande, LV, priorité, lieu et horaires, préférences, n° d'inventaire, durée de trajet, **un seul solveur** au lieu de trois · 18–24 Std.
- **R9** : apprentissage réel, leçons, Assistent (« Personal einstellen? ») · 9 Std.

### G. Preuves, recette, pilote · ≈ 30 Std.
- **Lot G** : registre, sha par cas, bancs difficiles · **V2-RECETTE LOT 3, lancé**.
- **R7** : recette réelle en staging (concurrence, navigateurs fermés…) et performance (calcul sans bloquer l'écran) · 9 Std. · après la pose k.
- **R11** : comparaison V1/V2 sur la même population, pilote par profil, registre des différences, 6 indicateurs manquants · 12 Std. + personnes.

### H. Décisions humaines (aucun code)
| Décision | Qui | Proposition de la coordination |
|---|---|---|
| Prix du renfort, de la location, de la nuit (sans eux, aucune décision chiffrée) | **la Chefin** | à fournir : sinon les écrans disent « nicht gemessen » |
| Durée de validité (`maxAlter`) de chaque source de données (15 sources) | propriétaires métier | proposition par défaut à écrire par la coordination |
| Les 10 arbitrages du §19.1 | propriétaires métier | à instruire |
| Stockage des dossiers de décision | coordination | **tranché** : réutiliser l'ordre de la Vernetzung (un seul exécuteur) |
| Pilote par profil | coordination | **tranché** : oui, clé par profil |
| `autopilot:ln_1214` | coordination | **tranché** : reste AUS, les pas LN passent par la Vernetzung (B55) |

## 4. Combien de temps (estimation)

- Somme des études, doublons retirés : **≈ 300 à 350 heures de fenêtre**.
- Avec 8 à 10 fenêtres en parallèle et les poses (chaque pose : 4 à 6 h de tests), cela fait **environ 5 à 8 jours de travail continu**, hors attente des décisions humaines (prix, arbitrages) et hors recette avec de vraies personnes.
- Ce n'est pas une promesse : ce sont des estimations ; des rouges inattendus peuvent l'allonger.
