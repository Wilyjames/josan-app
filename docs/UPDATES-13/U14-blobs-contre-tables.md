# U14. Les blocs contre les tables

Relevé du 28.09.2026, en lecture seule sur la branche `v2-socle`. Aucun fichier de `src/` ni de `supabase/` n'a été modifié. Ce document répond à une seule question, celle que le propriétaire a posée après les trois correctifs locaux du jour : « les tables n'avaient elles pas été migrées pour éviter les collisions ? »

La réponse courte est non. Les tables existent, elles sont nommées, leurs politiques sont écrites, et l'application ne les lit pas. Le détail suit.

## 1. Ce que l'application écrit encore en bloc

`spiegelSchreiben` est défini dans `C:\Users\wilfr\josan-app\src\legacy\App.jsx` à la ligne 1229. Il porte vingt trois clés directement, et deux de plus par l'intermédiaire de `stammdatenSchreiben` (`C:\Users\wilfr\josan-app\src\lib\lohnsaetze.js`, ligne 192), qui reçoit `spiegelSchreiben` comme fonction d'écriture à la ligne 1533 de `App.jsx`. Cela fait vingt cinq clés au total.

Toutes les vingt cinq passent par le même `catch` des lignes 1230 à 1243, et toutes produisent exactement la même phrase, sans jamais nommer la clé concernée :

> Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert.

C'est le message que le propriétaire voit. Il ne distingue pas une saisie réellement perdue d'une projection que l'application sait recalculer toute seule.

## 2. Le tableau, clé par clé

Colonne « table Postgres » : la table créée pour porter la donnée, avec la migration qui la crée. Colonne « nature » : source de vérité, projection recalculable ou vestige. Les chiffres d'écrivains comptent les sites d'appel réels dans `src/`, hors bancs.

| Clé | Ce qu'elle porte | Table Postgres correspondante | Nature | Qui l'écrit | Qui la lit |
|---|---|---|---|---|---|
| `app:stammdaten` | Mitarbeiter, fonctions, permis, interlocuteurs, `dokumentRegel` | `mitarbeiter`, `ma_funktionen`, `fuehrerscheine`, `ansprechpartner` (registre `tabellen_klassen`, migration `20260912270000`) | source de vérité | `stammdatenSchreiben` via `stammdatenFolge` (App.jsx 1533), plus deux appels directs à `sSet` (1430, 1557) | tous les modules, par `verwaltungRepository` et `lohnsaetze.js` |
| `state:lohnsaetze` | taux horaires, majorations, suppléments de fonction | `lohn_stundensaetze`, `lohn_funktionszusaetze` (`20260912170000`) | source de vérité | `stammdatenSchreiben`, systématiquement avant le blob | module Lohn |
| `state:msgs` | fil de messages Mitarbeiter vers Disposition | `mitteilungen` (`20260912200000`, l. 220) | source de vérité | 26 sites d'appel dans 4 fichiers | App.jsx, `demo/global.js` |
| `state:ln` | tous les Leistungsnachweise de tous les chantiers | `leistungsnachweise`, `ln_dateien`, `ln_entscheidungen` (`20260912160000`) | source de vérité | 16 sites dans 4 fichiers, dont `ln/repository.js` | App.jsx, `baustelleCascade.js`, `BaustellenPostfach.jsx`, `dokumentation/repository.js` |
| `state:finanzen` | dépenses, modèle de coûts, liens du registre | `finanz_ausgaben`, `kostenmodell_saetze` et voisines (`20260912230000`) | source de vérité | 15 sites dans 2 fichiers, plus `baustelleCascade.js` | App.jsx, `dokumentation/repository.js` |
| `state:qualis` | Nachweise et qualifications du personnel | `ma_nachweise` (`20260912210000`, l. 388) | source de vérité | 9 sites dans 2 fichiers, plus `verwaltung/repository.js` | `datencenter/repository.js`, `dokumentation/repository.js` |
| `state:ist` | heures réelles saisies | `ist_zeiten` (`20260912150000`, l. 500) | source de vérité | 8 sites dans 5 fichiers | `dokumentation/repository.js` (trois lectures) |
| `state:antraege` | Urlaub et Krank, plus les autres demandes | `presence` (`20260717000002`, l. 217) et `sonstige_antraege` | source de vérité | 5 sites dans 5 fichiers, dont `abwesenheit/repository.js` | `abwesenheit`, `dokumentation`, `datencenter` |
| `state:showroom` | contributions et réponses du Showroom | `showroom_beitraege`, `showroom_antworten` (`20260912210000`) | source de vérité | 6 sites | App.jsx |
| `state:hinweise` | consignes de chantier | `baustellen_hinweise` (`20260912230000`, l. 487) | source de vérité | 4 sites, plus `baustelleCascade.js` l. 736 | `notifications/repository.js` l. 417 |
| `state:lohn` | fiches de paie déposées | `lohn_abrechnungen` (`20260912170000`, l. 165) | source de vérité | 4 sites | App.jsx, `lohn/repository.js` |
| `state:rechnreg` | registre des factures sortantes, en entier | `rechnung_register_importe`, `rechnung_register_zeilen` (`20260912160000`) | source de vérité | 3 sites | `dokumentation/repository.js`, `demoWeltRest.js` |
| `state:dispoprofiles` | profils des accès Disposition | `profiles`, colonne ajoutée (`20260912230000`) | source de vérité | 3 sites, avec comparaison de contenu avant écriture (App.jsx 1342) | `backup.js` |
| `state:dispomsgs` | courrier interne du bureau | `interne_post`, `interne_post_empfaenger` (`20260912200000`) | source de vérité | 3 sites | App.jsx, `baustelleCascade.js` |
| `state:anwesen` | présence du jour et auto déclarations | `anwesenheit_befunde`, `anwesenheit_selbstmeldungen` (`20260912150000`) | source de vérité | `mutiereAnwesen` (file par clé depuis le 24.09), plus un repli `setAnwesen` dans `PraesenzKontrolle.jsx` l. 49 | App.jsx |
| `state:psaq` | quittances PSA | `psa_quittungen` (`20260912210000`, l. 319) | source de vérité | 2 sites | App.jsx, `baustelleCascade.js` |
| `state:verf` | disponibilité par personne et par jour | `ma_verfuegbarkeit` (`20260912210000`, l. 416) | source de vérité | 2 sites | `dokumentation/repository.js` |
| `app:ui` | standard d'affichage de la maison | `anzeige_standard` (`20260912240000`, l. 73) | source de vérité, de paramétrage | 3 sites, par `setUiStandard` | App.jsx, `backup.js` |
| `state:abschluss` | clôture de semaine | `wochen_abschluesse` (`20260912220000`, l. 951) | source de vérité | 1 site, App.jsx l. 3787 | App.jsx |
| `state:lohnabschluss` | état de libération de la paie | `lohn_abrechnungsstand` (`20260912170000`, l. 203) | source de vérité | 1 site, App.jsx l. 11056 | App.jsx |
| `state:wa` | état d'envoi WhatsApp du plan | `wochenplan_versand` (`20260912210000`, l. 438) | source de vérité | 1 site, App.jsx l. 8161 | App.jsx |
| `state:conf` | projection « semaine entièrement confirmée » | `wochen_bestaetigungen` (`20260912140000`, l. 354) | projection | `setConf` seul. Le repository Bestätigung ne l'écrit jamais, il le dit lui même en tête de fichier | `bestaetigung/repository.js` (5 lectures), `kraftstoff`, `LohnBereich.jsx` |
| `state:fuelwk` | calcul carburant d'une semaine | `kraftstoff_wochen`, `kraftstoff_tageskosten` (`20260912180000`) | projection | `setFuelwk`, toujours derrière `calcFuelWeek` (App.jsx 11550, `geld.js` 462) | `dokumentation/repository.js` l. 716 |
| `state:brett` | Schwarzes Brett d'avant les Anschläge | `anschlaege`, source `legacy_brett` (`20260912230000`) | vestige | un seul appel, dans `useDemo` (App.jsx 1795) | `anschlaege/repository.js` l. 342, en lecture seule |
| `state:brettack` | accusés de lecture du Brett legacy | `anschlag_lesungen`, source `legacy_brett` | vestige | un seul appel, dans `useDemo` (App.jsx 1795) | `anschlaege/repository.js` l. 343, en lecture seule |

Vingt et une sources de vérité, deux projections, deux vestiges.

## 3. La mesure décisive, celle qui répond à le propriétaire

La migration `20260806000000_app_state_version_cas.sql` a bien ajouté la colonne `version` à `app_state` pour détecter les collisions. La vague du 12.09.2026 a bien créé les vraies tables, une ligne par enregistrement. Mais aucune de ces migrations ne bascule la lecture.

Chaque migration du 12.09 écrit elle même son domaine à `kv` dans `app_config.read_from`. Le fait est vérifiable ligne par ligne :

| Migration | Ce qu'elle pose dans `read_from` |
|---|---|
| `20260724230000_p9n_rollback_lesequelle_kv.sql` | `planung`, `notifications`, `chat`, `kraftstoff`, `ln`, `lohn`, `material`, `verwaltung` tous à `kv` |
| `20260912150000` | `{}` |
| `20260912170000` | `lohn` et `buero` à `kv` |
| `20260912190000` | `unterkunft` et `fahrgemeinschaft` à `kv` |
| `20260912210000` | `verwaltung`, `notation`, `antraege`, `personal` à `kv` |
| `20260912230000` | `verlauf`, `anschlaege`, `finanzen`, `sicherung`, `kaskade` à `kv` |

La migration `20260912140000` le dit en toutes lettres à sa ligne 49 : ce fichier ne bascule rien. La `20260912150000` répète la même chose à sa ligne 11.

Trois autres mesures confirment que rien n'a basculé côté application.

Premièrement, `backendFuer` (`C:\Users\wilfr\josan-app\src\data\backendFlag.js`, l. 96) rend `kv` par défaut, et il n'est appelé que par quatre repositories : `chat`, `kraftstoff`, `ln`, `notifications`. Les vingt et un autres domaines n'ont même pas de branche de lecture vers les tables.

Deuxièmement, `dualSchreiben` (`C:\Users\wilfr\josan-app\src\lib\storage.js`, l. 1442) rend `false` sauf si `localStorage` porte `v2:write_to = "tables"`, un drapeau de recette purement local. Aucun miroir d'écriture vers les tables n'est actif par défaut.

Troisièmement, aucune migration du 12.09 ni du 13.09 ne contient d'appel de premier niveau à ses propres fonctions de déversement. Deux d'entre elles l'écrivent explicitement dans leur commentaire de fonction : celle du groupe LN dit qu'elle est « à exécuter par service_role, jamais par la migration », celle du groupe chat dit « N EST PAS appelée par la migration ». Les tables ont donc été créées vides, et le sont restées sauf si quelqu'un a lancé les fonctions à la main.

Ce dernier point est le seul que je ne peux pas trancher depuis le dépôt : savoir si les fonctions de déversement ont été exécutées en production demande de compter les lignes de `mitteilungen`, `leistungsnachweise`, `ist_zeiten` et `ma_nachweise` sur la base réelle. Tant que ce comptage n'est pas fait, l'état de remplissage des tables reste inconnu. Il ne change rien à la conclusion, puisque l'application ne les lit de toute façon pas.

## 4. La conséquence, par catégorie

Pour les deux projections. `state:conf` est recalculée par `App.jsx` aux lignes 14358 à 14369, à partir de `state:conf2` : l'entrée n'existe que si toutes les Schichten de la semaine sont vertes. `state:fuelwk` est recalculée par `calcFuelWeek` à partir des relevés de carburant. Un refus d'écriture sur l'une ou l'autre ne perd aucune saisie. Le comportement juste est de relire la clé fraîche, de recalculer la projection et de la redéposer en silence, sans toast. Dire à la personne que sa saisie est perdue est, sur ces deux clés, faux. L'indice que la mission demandait de vérifier est donc confirmé, et il vaut pour deux clés, pas pour une.

Pour les deux vestiges. `state:brett` et `state:brettack` ne sont plus écrits que par le semis de démonstration, et ne sont plus lus que par `migriereVomLegacy`, qui les recopie une fois vers `state:anschlaege` sans jamais les réécrire. La migration `20260912230000` les déclare déjà morts à sa ligne 41. L'écriture devrait cesser, et `setBrett` comme `setBrettAck` devraient disparaître de la liste des miroirs. À noter, parce que c'est une conséquence et non une opinion : `migriereVomLegacy` écrit vers `state:anschlaege`, une autre clé KV, pas vers la table `anschlaege`. Le passage du Brett aux Anschläge est un passage de bloc à bloc.

Pour les vingt et une sources de vérité. Il ne manque aucune table. Elles existent toutes, elles sont nommées dans le tableau de la section 2, elles portent leurs politiques RLS et leur classe dans `tabellen_klassen`. Ce qui manque n'est pas une migration, c'est la bascule de lecture et d'écriture. Concrètement, pour chaque domaine il faut trois choses que ce relevé ne fait pas : exécuter la fonction de déversement une fois par service_role, câbler le repository du domaine sur `backendFuer` comme l'ont été `chat`, `kraftstoff`, `ln` et `notifications`, puis poser le domaine à `tables` dans `app_config.read_from`. Dix neuf domaines sur vingt trois n'ont même pas la deuxième pièce.

## 5. Le risque de collision, clé par clé

Le classement se fonde sur le nombre de sites d'écriture et sur la banalité du geste qui les déclenche, tous deux mesurés dans le code. Une clé en bloc fait collisionner deux personnes qui touchent des choses différentes du même domaine, parce que la version de `app_state` est portée par la clé entière.

| Rang | Clé | Sites d'écriture | Geste qui la déclenche | Risque |
|---|---|---|---|---|
| 1 | `app:stammdaten` | `stammdatenSchreiben`, appelé à chaque enregistrement de Stammdaten, plus deux `sSet` directs | modifier n'importe quel salarié, une fonction, un interlocuteur, un permis | très élevé. Deux personnes qui éditent deux salariés différents écrivent la même ligne. La file `letzteSchreibfolge` sérialise l'onglet, pas les appareils |
| 2 | `state:msgs` | 26 dans 4 fichiers | envoyer ou lire un message du fil Mitarbeiter vers Disposition | très élevé. Chaque envoi réécrit le tableau entier des messages de tout le monde |
| 3 | `state:ln` | 16 dans 4 fichiers | déposer, valider ou refuser un Leistungsnachweis sur n'importe quel chantier | très élevé. Tous les chantiers dans une seule valeur |
| 4 | `state:finanzen` | 15 dans 2 fichiers | saisir une dépense, cocher une facture payée | élevé. La migration `20260912230000` note elle même qu'une clé y mêle cinq choses sans rapport |
| 5 | `state:qualis` | 9 dans 2 fichiers | ajouter un Nachweis à une personne | élevé |
| 6 | `state:ist` | 8 dans 5 fichiers | saisir une heure de fin de chantier | élevé. La migration `20260912150000` le dit : plusieurs personnes saisissent leur heure dans le même `state:ist` |
| 7 | `state:showroom` | 6 | poster une contribution ou une réponse | moyen |
| 8 | `state:antraege` | 5 dans 5 fichiers | poser, accorder ou refuser un congé | moyen, mais conséquence lourde. C'est la clé du défaut n°119, où le décompte de congés partait malgré le refus |
| 9 | `state:hinweise`, `state:lohn` | 4 chacune | consigne de chantier, dépôt de fiche de paie | moyen |
| 10 | `state:rechnreg`, `state:dispoprofiles`, `state:dispomsgs` | 3 chacune | import du registre, enregistrement du compte, courrier interne | faible à moyen. `state:dispoprofiles` est déjà protégée par une comparaison de contenu (App.jsx 1342) |
| 11 | `state:anwesen`, `state:psaq`, `state:verf`, `app:ui` | 1 à 3 | pointage, quittance PSA, disponibilité, standard d'affichage | faible. `state:anwesen` a reçu sa file par clé le 24.09 |
| 12 | `state:abschluss`, `state:lohnabschluss`, `state:wa` | 1 chacune | clôture, libération, envoi WhatsApp | très faible |
| 13 | `state:conf`, `state:fuelwk` | projections | s'écrivent toutes seules à l'affichage ou au calcul | le message est fréquent et il est faux. Ces deux clés partent sans geste explicite de la personne, ce qui explique une part du « à peine on change quelque chose » |
| 14 | `state:brett`, `state:brettack` | semis de démonstration seul | aucun geste de production | nul |

Les trois clés les plus susceptibles de produire le message que le propriétaire voit sont donc `app:stammdaten`, `state:msgs` et `state:ln`. Mais le message le plus trompeur vient de `state:conf` et `state:fuelwk`, parce qu'il annonce une perte qui n'a pas eu lieu et qu'il se déclenche sans que personne n'ait rien saisi.

## 6. Une observation hors mission, à vérifier avant d'agir

Le registre `tabellen_klassen` de la migration `20260912270000` classe la table `presence` en `system`, avec pour motif « Presence volatile des sessions ». Or la définition de `presence` (`20260717000002`, l. 217) en fait la table des Urlaub, Krank, Schulung et absences, et la migration `20260912210000` la désigne comme destination de `state:antraege`. Deux lectures du même nom coexistent. Je n'ai pas mesuré ce que la sortie d'usine fait des tables classées `system`, donc je ne conclus rien. Le point mérite d'être regardé avant toute bascule du domaine `antraege`.

## Ce qui reste à trancher par le propriétaire

Premièrement, faut il mesurer l'état réel des tables en production ? Compter les lignes de `mitteilungen`, `leistungsnachweise`, `ist_zeiten`, `ma_nachweise` et `presence` dirait si les fonctions de déversement du 12.09 ont été lancées ou non. Tant que ce comptage n'est pas fait, ce point reste inconnu, et aucune bascule ne peut être décidée.

Deuxièmement, faut il traiter tout de suite les deux projections ? Faire taire le message sur `state:conf` et `state:fuelwk`, et les recalculer en silence après un refus, est un correctif court, sans migration, et qui supprime les refus les plus fréquents et les plus injustes. C'est le geste au meilleur rapport, mais il touche `App.jsx`, que je n'ai pas modifié.

Troisièmement, faut il retirer l'écriture des deux vestiges ? `setBrett` et `setBrettAck` ne servent plus qu'au semis de démonstration. Les retirer de la liste des miroirs est sans risque mesuré, mais c'est une suppression de code, et la règle veut que ce soit décidé, pas supposé.

Quatrièmement, dans quel ordre basculer les domaines ? Le travail restant n'est pas une migration mais un câblage : dix neuf domaines n'ont aucune branche de lecture vers leurs tables. L'ordre le plus utile suivrait le classement de la section 5, donc `app:stammdaten` d'abord, puis `state:msgs`, puis `state:ln`. Mais chaque bascule demande le déversement, le câblage et le drapeau, et la mémoire de la maison dit que chaque domaine se prouve à l'écran avant le suivant.

Cinquièmement, le message doit il nommer la clé ? Aujourd'hui les vingt cinq clés produisent la même phrase, sans dire laquelle a été refusée. `kollisionsText.js` sait déjà traduire quinze clés en noms lisibles, et il n'est pas appelé par `spiegelSchreiben`. Le rebrancher rendrait le message mesurable par la personne qui le lit.

Sixièmement, la classe de la table `presence` doit elle être revue ? Voir la section 6.
