# Plan de travail Z1 : Josan Zwilling, rouges, réseau, écrans, circuits, Josan voll (13.12.2026)

Ce plan fait foi pour toutes les sessions et tous les agents de Z1. On le suit dans l'ordre. Chaque lot a un responsable, une liste de points tirée des audits et une preuve exigée.

## 0. Règles de méthode (contre le travail superficiel)

1. **« Fait » veut dire prouvé.**
   - Un point n'est « fait » que si le comportement est codé, que des bancs EXÉCUTÉS le prouvent (UTC puis Europe/Berlin), que les captures sont relues (390 et 1440 px, clair et sombre), qu'il est posé en prod et que sa clé y est allumée.
   - Une phrase affichée à l'écran n'est jamais une capacité.
   - Lire le code ne prouve rien.
2. **Les audits fixent la liste.**
   - Concept : `konzept-A-1213.md` (ch. 1-8, 217 lignes) et `konzept-B-1213.md` (ch. 9-17, 180 lignes).
   - Application : `app-A`, `app-B`, `app-C`, `app-BUSINESS`, plus `serveur-1213.md`.
   - Chaque ligne PARTIEL ou MANQUE a un lot ci-dessous. Aucune ligne n'est oubliée.
3. **Un lot rend toujours la même chose** : un commit poussé, un rapport `docs/z1-rapports/<lot>.md` et les compteurs des bancs. Une ligne d'audit non traitée est écrite comme « reste », avec sa raison.
4. **Chaque pose suit cet ordre, sans exception** :
   1. fusion dans `z1/zwilling-fusion-1213` ;
   2. bancs de la fusion, en UTC puis en Europe/Berlin ;
   3. captures relues ;
   4. contrôle de paie avant ;
   5. staging (dg-m8), clé allumée en staging, fumée, contrôle de paie ;
   6. prod : carte, puis dg-m8, puis clés allumées une à une avec un contrôle de paie après chacune ;
   7. « PROD = sha » écrit au bus.
5. **Règles de la propriétaire** : paie intouchable, clés interdites jamais allumées, lignes eig intouchables, jamais de DELETE en prod, aucun nom ni secret dans le dépôt.

## 0bis. Ce que « rouge » veut dire

Est rouge **tout ce qui ne marche pas dans l'application**, pas seulement un banc qui échoue :
- un écran manquant, vide à tort, cassé, qui déborde, en anglais ou avec un message technique ;
- une fonction, un bouton ou une cloche qui ne fait pas ce qu'il dit ;
- un circuit métier qui se coupe ;
- une erreur client ou serveur en prod (`client_fehler`, cron, fonctions) ;
- une ligne du concept affichée sans être codée ;
- et aussi un banc qui échoue.

Les lots N1 à N5 et C cherchent ces rouges en exécutant l'application. Le lot R ne couvre que les bancs.

À chaque synchro, Z1 relève aussi l'état de la prod en direct (lot L) : erreurs client du jour, échecs des tâches planifiées, fumée de josan-cockpit.de. Tout rouge trouvé va au lot concerné.

## 1. Lot R : plus aucun rouge dans la suite de tests

- **Ce qu'il faut couvrir** : les 10 264 fichiers de bancs.
- **Qui** : 8 sessions cloud, chacune avec sa propre machine, branches `z1/rouge-t0-1213` à `z1/rouge-t7-1213`. La tranche N est la Nème part, déterministe, de la liste des bancs à 60650ad04d. La tranche 7 passe aussi les bancs navigateur et le build Vite.
- **Preuve** : la tranche entière verte dans les deux fuseaux, compteurs chiffrés.
- **État** : lancé à 07:46Z.

## 2. Lot C : concept Zwilling, ligne par ligne

Correspondance entre les points des audits et les lots. Les agents fix1 à fix5, r36 et josan-voll2 tournent déjà.

| point de l'audit | contenu | lot |
|---|---|---|
| A1, B6 | conditions sur les 4 semaines à venir, « System » non mesuré, Leitstand (tuiles, tri par heures, options) | fix2 (Leitstand), fix1 (conditions) |
| A2 | les Fristen agissent dans l'app (Abläufe, règles, relances), onglet Fristen à 5 sortes × 3 portées | fix2 (`zwilling:fristen_wirken_1213`) |
| A3, A4, B10 | Soll déduit (contrat, historique, LV), maillon 1 = Soll LV, maillons 6 et 7 mesurés | fix2 (`zwilling:leitstand_voll_1213`) |
| A5 | une seule main : `zwilling_autonomie_darf` branchée sur Aufträge, Ketten et Netz | fix4 (`zwilling:alle_sinne_1213`) |
| A6 | tous les assistants publient dans la file (Lohn : code et rôle seulement) | fix4 |
| A7 | comportements du ch. 6 codés module par module, « geplant » tant qu'ils n'existent pas | fix5 (`zwilling:modul_verhalten_1213`) |
| A8, B3 | catalogue lu partout (cloches, Chat, MA, Meine Schritte) | fix3 (`zwilling:katalog_ueberall_1213`) |
| A9, B1, B5 | objectifs de profil : faux « erreicht », seuils de temps, poids dans la boucle, leviers | fix1 (faux « erreicht »), fix2 (objectifs du ch. 11) |
| A10, B2 | propagation : Ausfall sans motif, planaenderung, arbeitsunfall, Sakra dans ln_abgelehnt | fix1 |
| A11 | Vorausblick LV et anomalies montés | fix4 |
| A12 | simulateur commun (plan, Ausfall Personal, effets croisés) | fix2, plus josan-voll2 (« Was wäre wenn ») |
| A13 | lignes inhaberin protégées, marque Vorschlag | fix1 |
| A14, B8 | étape 8 complète (anciennes cartes) | fix1 |
| A15 | contrôle du déroulé de toutes les Ketten | fix4 |
| B4 | Vertretung préremplie, absences approuvées sans motif | fix3 |
| B7 | Regler : effets croisés, historique d'autonomie, niveau Netz, 5e boucle | fix2 |
| B9 | traces au Verlauf de l'app | fix1 |
| raccords 3 et 6 | Planungsassistent, Erfahrung, Radar, Bilanz | r36 (`zwilling:raccord_36_1213`) |
| raccord 7 | accueil unique, voix sur chaque écran, MA, aperçu d'impact | **fait, à poser** (`zwilling:raccord_7_1213`) |
| A16 | fil de l'objet, tri par effet dans les listes, « Warum? » vivant, fraîcheur, drill-down, temps mort | session cloud C16 |
| tableau complet A et B | toutes les lignes PARTIEL et MANQUE qui ne sont pas listées ci-dessus | session cloud C-reste |

- **Preuve** : un banc par point, plus les captures.
- **Contrôle final** : une session de contre-audit repasse les 397 lignes et exige pour chacune un banc exécuté ou une capture relue.

## 3. Lot N : réseau, écrans manquants, fonctions qui ne marchent pas

| session | contenu | preuve |
|---|---|---|
| N1 réseau | toutes les fonctions Netz (`netz_*`, Abläufe, Relais, Glocke, waechter) exécutées sur le modèle PGlite, profil par profil (15 profils plus MA) : droits, résultats, refus, délais ; erreurs client de prod (`client_fehler`) | bancs PGlite exécutés |
| N2 écrans | chaque entrée de menu de chaque profil rendue dans un navigateur avec des données : pas d'écran manquant, pas d'erreur, pas de vide trompeur, pas de débordement à 390 ni à 1440 px, en clair et en sombre | captures relues, bancs |
| N3 circuits | les circuits métier exécutés de bout en bout : plan, Einsatz, Ist, LN, facture, paiement, LV ; Urlaub ou Krank, puis Vertretung ; Unfall, puis BG ; Material, Kraftstoff, Fuhrpark ; avec les corrections HAUT 2 à 9 et les MOYEN de `app-BUSINESS` | bancs de circuit |
| N4 modules | `app-A` (HAUT Stunden déjà corrigé par l'agent local, MOYEN cloches silencieuses, champs natifs) et `app-B` (MOYEN et BAS) | bancs, captures |
| N5 serveur | `serveur-1213.md` : sauvegarde quotidienne éteinte (refaire une sauvegarde sans `event_log`) ; lenteur de `waechter_uhr_ticken` (46 s) et des lectures proches de 8 s ; 23514 sur `app_state_eigen_schreiben_eintrag` ; reste du rapport | bancs PGlite, migration additive |
| local | clés interdites bloquées à l'écran et au serveur, Kraftstoff, Stammdaten, `<select>`, erreurs brutes, cloche LN | agent local audit-fix |

## 4. Lot J : Josan voll

- josan-voll2 (local) : les 18 Aufträge, les gestes depuis les réponses, les Aufträge comme actions du catalogue avec l'autonomie, « Was wäre wenn » par `zwilling_szenario_vorschau`, les prévisions.
- Reste ouvert, confié à la session J2 : « Frage an Josan » répond avec la chaîne de l'heure et avec les scénarios, et chaque domaine lit des données réelles.

## 5. Ordre des poses

1. R7 seul (prêt).
2. R7 avec R36.
3. audit-fix (clés interdites).
4. fix1 à fix5 au fil des retours.
5. Retours des rouges R, puis N, puis J.

Après chaque pose : clé allumée, contrôle de paie, statut au bus.

## 6. Fin

- Contre-audit des 397 lignes du concept, chacune prouvée.
- Suite entière verte dans les deux fuseaux.
- Tableau final pour la propriétaire : ce qui est en prod, la clé allumée, ce qu'on voit, ce qui a été vérifié, ce qui reste.

## 7. File d'attente : la tâche suivante de chaque session qui finit

Z1 fait une synchro toutes les 20 minutes. À chaque synchro, Z1 :
- contrôle le travail rendu (branche, rapport, échantillon de bancs relancés, règles) ;
- fusionne ce qui est vert ;
- donne à chaque session libre la première tâche de la file qui n'est pas encore prise.

Aucune session ne reste sans travail.

| # | tâche | preuve |
|---|---|---|
| Q1 | contre-audit du concept, ch. 1 à 4 : chaque ligne, avec un banc exécuté ou une capture, et les manques corrigés | tableau ligne → preuve |
| Q2 | contre-audit du concept, ch. 5 et 6 (capacités, gestes, Zwilling dans chaque module) | idem |
| Q3 | contre-audit du concept, ch. 7 et 8 (organes, raccordements, Josan) | idem |
| Q4 | contre-audit du concept, ch. 9 à 11 et ch. 11 profil par profil (15 profils plus MA) | idem |
| Q5 | contre-audit du concept, ch. 12 à 14 (Soll, propagation, Fristen) | idem |
| Q6 | contre-audit du concept, ch. 15 à 17 et annexe (Leitstand, Regler, autonomie) | idem |
| Q7 | sécurité exécutée : RLS et droits de chaque table et de chaque RPC, profil par profil, sur PGlite | bancs |
| Q8 | Mitarbeiter-App de bout en bout (Heute, Schichten, Stunden, Urlaub, Chat, Dokumente), dans un navigateur, à 390 px | captures et bancs |
| Q9 | tous les textes visibles : allemand, aucun message technique brut, aucun « undefined » ni « NaN » ; tailles de police hors échelle (47 cas) | bancs |
| Q10 | mode sombre et accessibilité (contraste, focus, aria) sur tous les écrans | captures et bancs |
| Q11 | performance : build Vite, taille des morceaux, temps de rendu des grandes vues, lectures lentes | mesures avant et après |
| Q12 | repasser toute la suite sur la tête de fusion la plus récente (après les fusions), tranche par tranche | compteurs |

## 8. Voie HOTFIX : priorité absolue

- **Qui :** une session cloud est réservée aux hotfix de la propriétaire. Elle ne fait rien d'autre, et elle passe avant tout lot.
- **Ordre :** un hotfix va dans la voie HOTFIX, puis la PORTE le contrôle, puis il est posé en staging et en prod tout de suite, avant les autres lots.
- **Ce qu'un hotfix doit faire :** corriger la cause exacte, pas le symptôme. Il refait l'écran en ultra premium (390 et 1440 px, clair et sombre). Il prouve sa correction par des bancs reprenant les chiffres de la capture de la propriétaire, et par des captures avant et après relues.
- **HF1 (13.12 08:14) :** « Kette der Stunde ». Les chiffres sont faux (Durchgeführt 0 h et faux Engpass ; Nachgewiesen 0 h « ohne Verlust » ; « System in Ordnung » sans mesure) et l'écran est trop pauvre. Session « Z1 HOTFIX 1 », branche `z1/hotfix-kette-1213`, clés `fix:stundenkette_wahrheit_1213` et `zwilling:kette_premium_1213`.
- **HF2 (13.12 08:20)** : la propriétaire, avec le profil principal Administrator, reçoit des tâches Fuhrpark, Lohn, Verwaltung et Projekt-Controlling.
  - Cause : `zwilling_konto_profile` additionne `drole` et les 15 profils de `droles`, et `zwilling_meine_ablaeufe` donne à chacun tout le modèle de l'Ablauf.
  - Correction : seul le profil principal compte. Un profil sans titulaire principal va aux titulaires secondaires hors direction, sinon il est marqué « ohne Hauptträger » dans l'écran de Verteilung.
  - L'écran « Was bei dir liegt » passe en ultra premium.
  - Session « Z1 HOTFIX 2 », branche `z1/hotfix-profil-1213`.
- **Fin d'une session** : quand une session a rendu son travail et que la file n'a plus de tâche pour elle, Z1 l'archive.
- **HF3 (13.12 08:23)** : « Regler & Simulation ». Les chiffres sont faux (Durchgeführt 0 %, faux Engpass) et l'écran est noyé de cartes d'Ablauf vides. Les 5 onglets passent en ultra premium. Session « Z1 HOTFIX 3 », branche `z1/hotfix-regler-1213`, clé `zwilling:regler_premium_1213`.
- **D1 (13.12 08:23, lot préventif)** : tous les autres écrans du Zwilling passent en ultra premium avec un langage visuel commun (Lage, Mein Zwilling, bande, tiroir Josan, Verteilung, Vertretung, Bilanz, raccords 3/6/7, MA). Session « Z1 D1 », branche `z1/d1-premium-zwilling-1213`, clé `zwilling:premium_ueberall_1213`.

## 9. Registre des demandes de la propriétaire

Rien n'est oublié : chaque demande a une ligne, un lot et un état. Une ligne n'est close qu'une fois en prod avec sa clé allumée et vérifiée. Z1 met ce registre à jour à chaque synchro.

| # | demande (13.12) | lot | clé | état |
|---|---|---|---|---|
| D01 | concept complet, ligne par ligne, prouvé | fix1–5, r36, r7, C-reste, Q1–Q6 | diverses | en cours |
| D02 | Josan voll (lit tout, Aufträge, scénarios) | josan-voll2, J2 | josan:wissen_voll_1213 (AN), josan:wissen_kette_1213, josan:voll_handeln_1213 | J2 fusionné, josan-voll2 en cours |
| D03 | plus aucun rouge dans l'application (pas seulement les bancs) | R t0–t7, N1–N5, Q7–Q12 | fix:* | en cours |
| D04 | toutes les clés développées allumées après contrôle (sauf interdites) | chaque pose | — | en cours |
| D05 | clés interdites jamais posables depuis l'app | audit-fix local | — | en cours |
| D06 | audit business : circuits argent et légal | N3 | business:* | en cours |
| D07 | rouges serveur | serveur-rot (fusionné), N5 | — | en cours |
| D08 | paralléliser au maximum, synchro, next script, contrôle, archivage | Z1 | — | synchro toutes les 20 min |
| D09 | HF1 Kette der Stunde : vrais chiffres et premium | HF1 | fix:stundenkette_wahrheit_1213, zwilling:kette_premium_1213 | en cours |
| D10 | HF2 tâches au profil principal seulement, choix des Träger par la propriétaire, Fokus premium | HF2 | fix:nur_hauptprofil_1213, zwilling:fokus_premium_1213 | en cours ; choix des Träger à saisir en prod après la pose |
| D11 | HF3 Regler & Simulation premium (5 onglets) | HF3 | zwilling:regler_premium_1213 | en cours |
| D12 | tous les écrans Zwilling, Mein Zwilling, Regler et Digitaler Zwilling 1000× premium | HF4, D1, HF3 | zwilling:digzw_premium_1213, zwilling:premium_ueberall_1213 | en cours |
| D13 | ultra premium sur TOUT écran créé ou touché | toutes les sessions (règle) | — | règle diffusée |
| D14 | raccordements 3/6/7 | r36, r7 | zwilling:raccord_36_1213, zwilling:raccord_7_1213 | fusionnés, attendent la PORTE |
| D15 | sauvegarde quotidienne, Werksreset, registre des migrations, pg_net | N5 | — | en cours |
| D16 | réponses de Josan en « cartes à chiffres » premium (AssistentFrage.jsx, sans ligne ajoutée : rendu déplacé dans un composant neuf branché en remplaçant une ligne) | après Q8, session J2 | josan:antwort_premium_1213 | à faire |
| D17 | Mitarbeiter = concept ch. 6 « Terrain » : sa propre chaîne (Schicht, Fahrt/Fahrzeug, Unterkunft, Material, Dokumente/Führerschein/Nachweise et leur échéance avec les Schichten perdues), une seule prochaine action ; Einreichen : qui traite et la suite ; Kraftstoff : montant proposé d'après le trajet ; aucun mot de bureau | HF5 (session J2), F5b (Kraftstoff) | ma:zwilling_einfach_1213 | en cours |
| D18 | tous les écrans (d abord les 3 modules Zwilling) adaptés au moniteur du bureau LG 34" 21:9 2560x1080, sans la clé interdite ui:responsive_gesamt | HF1, HF2, HF3, HF4, D1, C, J2, toutes les sessions écran | — | en cours |
| D19 | prod : « Ich bin krank » et 10 autres ordres interceptés par josan:wissen_voll (refus au MA) | josan-voll2 (fusionné), corrigé sous josan:voll_handeln_1213 → à poser et allumer EN PRIORITÉ | josan:voll_handeln_1213 | fusionné, attend la PORTE |
| D20 | Josan exécute vraiment (mesure d autonomie des Ja), simulateur Baustelle, heures d une personne absente | J3 | josan:voll_handeln_1213 | en cours |
