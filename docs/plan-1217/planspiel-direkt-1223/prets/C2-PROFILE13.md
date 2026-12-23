# C2-PROFILE13 · la nouvelle page du Planspiel pour les 13 autres profils (23.12.2026)

Branche `c2/profile13-1223` @ 4f5b385371a, base `reprise/c2-h96h-1223` c0a636e28fb. Page : `seite/` sur le bus (gesten.js, klar.js, stau.js, a2-szene.js, a3-karte.js, b2-werte.js, b4-meldung.js, b5-jetzt.js, b9-sim.js), bus 5025afe9e17 ou plus récent.

## Poser, dans cet ordre
1. La migration `20261223149000_planspiel_fassung_alle_profile_1223.sql` (inverse à côté). Sans elle, la page s'ouvre mais la lecture gardée d'un profil est refusée.
2. L'app **et la page rebâtie depuis le bus**, ensemble. L'ancienne page montrerait des boutons vers des écrans que le profil n'a pas.
3. La clé `planspiel:fassung_alle_profile_1223`. Groupe A : `einsatzleiter,verwaltung,projektmanager,lnb,teamleiter`. Tous les 13 : `an`. Il faut `planspiel:fassung_1223` = an. Retour : `aus`, sans rien d'autre à faire.
L'ancienne ville reste par « Bisherige Ansicht ». Le Mitarbeiter n'a jamais la page.

## Ce qui change
- Lecture gardée : une par compte et par droits, place calculée par le serveur ; jamais partagée ; jetée si les droits ont changé.
- Les lectures que le serveur refuserait ne partent plus (7 à 8 refus 403 par ouverture avant, 0 maintenant).
- Un geste vers un écran hors du menu du profil n'est plus un bouton : la page dit qui le fait.
- Sans droit, la question médicale de la Planung ne part plus (clé existante `fix:refus_vorab_1218`) ; la réponse à l'écran est la même.
- QM : la lecture d'équipe des Tagesberichte, réservée à la direction, ne part plus (même clé).
- Un profil sans Fall voit ce qui attend dans sa maison. La page disait à l'Unterkunft « wartet hier nichts auf dich » alors que 7 choses attendaient. Titre, tuile, bande et carte disent maintenant la même chose, et son bâtiment est devant (avant : la paie).
- Trois causes d'arrêt ont leur vrai nom : Adresse, Aufenthalt, Fahrt.
- « Dein Platz » manquait au téléphone quand le chemin prenait la place (Verwaltung) : corrigé.

## Groupe A, mesuré dans l'app montée, base inventée, clés du relevé H96, deux courses en parallèle
| Profil | Taille | Ouverte | Tout lu | Rouverte | Boutons / écrans | Résultat |
|---|---|---|---|---|---|---|
| einsatzleiter | 1440 | 3,7 s | 10,7 s | 0,5 s | 385 / 19 | vert |
| einsatzleiter | 390 | 3,5 s | 9,7 s | 0,6 s | 385 / 19 | vert |
| verwaltung | 1440 | 4,5 s | 10,1 s | 0,6 s | 226 / 8 | vert |
| verwaltung | 390 | 4,1 s | 10,1 s | 0,5 s | 226 / 8 | vert |
| projektmanager | 1440 | 3,8 s | 11,4 s | 1,1 s | 150 / 5 | vert |
| projektmanager | 390 | 4,4 s | 11,1 s | 0,6 s | 150 / 5 | vert |
| lnb | 1440 | 3,9 s | 10,0 s | 0,5 s | 151 / 4 | vert |
| lnb | 390 | 4,0 s | 9,8 s | 0,6 s | 151 / 4 | vert |
| teamleiter | 1440 | 4,5 s | 10,9 s | 0,5 s | 331 / 18 | 1 rouge |
| teamleiter | 390 | 4,5 s | 10,5 s | 0,6 s | 331 / 18 | 1 rouge |

Chaque écran cible a été ouvert une fois, avec retour dans la ville. Tous les boutons n'ont pas été cliqués un par un.
Rouge du teamleiter : l'écran Rentabilität demande `lohnkosten_je_baustelle` et reçoit 403. Ce n'est pas la ville ; déjà pris par C2-ROLLEN16 (D3).
Montants : aucun, sauf ceux des Tankanfragen pour le teamleiter, comme prévu.

## Groupes B et C, même mesure
| Profil | Taille | Ouverte | Tout lu | Rouverte | Boutons / écrans | Résultat |
|---|---|---|---|---|---|---|
| unterkunft | 1440 | 4,7 s | 14,7 s | 0,5 s | 239 / 6 | vert |
| unterkunft | 390 | 4,6 s | 13,9 s | 0,5 s | 239 / 6 | vert |
| fahrgemeinschaft | 1440 | 3,8 s | 9,9 s | 0,6 s | 262 / 8 | vert |
| fahrgemeinschaft | 390 | 3,6 s | 9,2 s | 1,0 s | 262 / 8 | vert |
| fuhrpark | 1440 | 3,9 s | 9,8 s | 1,2 s | 243 / 11 | vert |
| fuhrpark | 390 | 3,8 s | 9,2 s | 0,6 s | 243 / 11 | vert |
| kraftstoff | 1440 | 5,9 s | 14,4 s | 1,0 s | 176 / 8 | vert |
| kraftstoff | 390 | 4,0 s | 12,4 s | 0,6 s | 176 / 8 | vert |
| lohn | 1440 | 3,6 s | 10,2 s | 1,0 s | 149 / 6 | vert |
| lohn | 390 | 3,6 s | 9,9 s | 0,5 s | 149 / 6 | vert |
| statistiker | 1440 | 3,9 s | 10,4 s | 0,5 s | 177 / 6 | vert |
| statistiker | 390 | 4,0 s | 10,3 s | 0,7 s | 177 / 6 | vert |
| material | 1440 | 3,9 s | 10,3 s | 0,7 s | 136 / 3 | vert |
| material | 390 | 3,8 s | 10,3 s | 0,6 s | 136 / 3 | vert |
| qm | 1440 | 3,7 s | 10,6 s | 0,4 s | 398 / 25 | vert |
| qm | 390 | 3,6 s | 8,0 s | 0,5 s | 398 / 25 | vert |

Montants : les Tankanfragen seulement pour kraftstoff, lohn, qm ; aucun pour les autres.

## Tests
- PGlite, règles de la table : 21/21 (à lancer à part, hors de la suite ordinaire). `planspiel1215/host` : 3 109 verts en UTC.
- `planspielFassung` en UTC : 1 030 verts, 1 rouge, `kern-seite.test.js` (« css:v2_ueberschriften_1222 » absente de la liste). Déjà rouge sur la base nue c0a636e28fb, donc pas de ce lot.
- Refus vorab et medizinUrteil : 22 fichiers, UTC et Berlin, verts après la correction du banc T40.
- Tagesbericht et refus vorab : 32 fichiers, 661 verts, UTC et Berlin.
- `pruefen-direkt.mjs` sur la page rebâtie : 234/234.

## Pas prouvé
- Rien n'est mesuré en vraie production ni sur un vrai téléphone.
- La suite entière et Berlin sur tout `planspielFassung` : pas joués.
- Après le geste vers le Wochenplan, il faut deux « Zurück » pour revenir dans la ville (dit à C2-PLAN-BILD).
- Le banc répond 404 à `v2_praeferenzen_lesen` et `v2_unterkunft_storno_rest_lesen` : absentes des migrations du dépôt, à vérifier en production.
- Vu en passant, pas touché : quand un profil sans droit ouvre la Planung, la sentinelle peut noter « niemand ist mehr planbar » dans `state:sentinelle` (vu au banc avec projektmanager).

## Décisions prises
- La clé accepte une liste de profils, pour allumer profil par profil.
- Les montants restent cachés au Statistiker et au Teamleiter (`sonder.gewinn_sehen`).

## État
Les 13 profils sont jugés. La clé peut être `an`. Le seul rouge qui reste est chez le teamleiter (écran Rentabilität).

## Section G, ligne 11 : les nombres de la tête, joués pour les autres profils
App réunie en local (`c2/profile13-1223` 4f5b385371a + `c2/antworten-1223` 7a1e30f5c43, non poussée), page du bus, base inventée, 1440. `kopfzahlen-live.mjs` est vert pour chaque profil, mais il ne compare pas les profils entre eux.
**Défaut trouvé** : chefin et einsatzleiter lisent 202,5 Std. offen ; teamleiter, projektmanager, statistiker, lnb et unterkunft lisent 45 pour la même semaine. Vérifié pour le teamleiter : Person et Fahrzeug sont « nicht gelesen » sur les 22 Schichten, et le calcul les compte comme rien. Il faut « mindestens » et le nom de ce qui manque. Signalé à C2-ANTWORTEN et C2-UEBERBLICK, pas corrigé par moi.
Fusion des deux branches : trois conflits, tous dans des fichiers générés (`garde-pglite-1219-bancs.txt`, `pglite-ausschluss-1219.json`, `fichenIndex.json`) ; les régénérer après la fusion.

# Étape 1 de RECHTE-PLANSPIEL : `c2/h96l-1223` @ d4be11249b9 (VERT)
Base 2657317b786. Remplace le sha du haut pour la pose. `darfHandeln(profil, porte)` dans `fassungRecht1223.js` : geste et antwort pour chefin, master, einsatzleiter ; regeln pour master ; stopp pour chefin et master (ajouté par moi). Les autres lisent.
- 15 profils à 1440 et 390 dans l'app montée, page du bus, quatre clés d'action allumées : 30 ouvertures vertes, portes exactes profil par profil.
- Suites touchées : 2 783 verts, 11 rouges, UTC et Berlin. Les mêmes 11 sont rouges sur la base nue (rejoués en UTC).
- La page de SEITE se pose en même temps que l'app.

# Étape 2, tout lire : ce qui est compté, et la méthode (rien n'est encore écrit)
Lectures qui disent « für dein Profil nicht sichtbar », sur 13 profils (base inventée) :
| Lecture | Fermée à |
|---|---|
| Steuerpult, Verlauf des Zwillings, Stufe je Signal, Modelle der Abläufe, Eskalation, Verlauf der Vernetzung, Verteilung je Profil, Regler | 13 |
| Mail-Einstellungen der LN, automatisch gestartete Abläufe | 12 |
| Verlauf | 11 |
| Probleme der Unterkunft | 10 |
| Kraftstoff, Ist-Zeiten | 6 |
Les lectures seulement vides ou partielles (Person, Fahrzeug : 45 Std. au lieu de 202,5) ne sont pas encore comptées. Les montants sont retirés dans l'app (`ohneBetraege.js`), pas seulement au serveur.

Méthode que je propose :
1. Ne pas toucher `tagesbericht_ablauf_konto()` ni `zwilling_regler_garde()` : des écritures passent aussi par ces gardes.
2. Fonctions de LECTURE réservées à la direction : chacune accepte en plus `authorize('planspiel.lesen')`, une par une, avec son inverse et un essai par rôle.
3. Tables fermées par la RLS (Verlauf, Ist-Zeiten, Kraftstoff, dossiers) : pas de politique plus large. Une fonction de lecture propre au Planspiel, qui retire d'abord la paie d'une personne, les pièces médicales et les motifs privés.
4. Montants : `ich.geld` suit `planspiel.lesen`, une fois l'essai « aucune paie d'une personne » vert pour les 13.
5. Preuve : même semaine, mêmes nombres que la Geschäftsführung pour les 13, et chaque écriture toujours refusée.
Tant que le droit de C2-ROLLEN16 n'est pas en base, ces migrations n'ouvrent rien.

# Étape 2, tout lire : `c2/h96l-1223` @ 2e42b325217 (PRÊT, clé éteinte), base h97a 029389d24a4
Contient aussi « la ville s'ouvre toujours » (115c24d5239), qui demande la page du bus 75f6d7d0434 ou plus récente.
**Migrations** : `20261223149100`, puis `20261223659100`. La seconde doit passer après `20261223621000`, qui réécrit `app_state_lesbar` : son numéro est donc hors de ma plage. L'ordre avec `20261223160000` (C2-ROLLEN16) est libre, mais sans elle rien ne s'ouvre. Inverses écrites.
**Clé** : `planspiel:alles_lesen_1223` (`docs/schalter/planspiel-alles-lesen-1223.md`), après les migrations et l'app.

| Ouvert, au Planspiel seulement | Reste fermé |
|---|---|
| 28 lectures (Steuerpult, Eskalation, Stufe je Signal, Verlauf, Zeit…) | Paie et coût d'une personne |
| Tables Kraftstoff-Wochen, Ist-Zeiten, Mail-Einstellungen der LN | Somme des salaires par Baustelle |
| Clés fuhrpark, material, unterkunft_probleme, fuelwk | Verbandbuch, pièces médicales |
| Coûts et Erlös par projet | Motif et jour de demande d'une absence |
| Montants Kraftstoff pour l'Einsatzleitung | Notes des personnes (`state:notation`) |

**Pièces médicales** : la barrière est la catégorie, au serveur ; une pièce sans catégorie compte comme médicale. Le Planspiel reçoit seulement « planbar » ou « fehlt / abgelaufen / ungeprüft », sans type ni date. Pas de « gültig bis » : la décision du 06.11 l'interdit, je l'ai gardée.

**Vérifié**, base inventée, clés de production :
- Serveur 837/837 : clé éteinte = réponses d'hier ; allumée, les 13 profils lisent ; Mitarbeiter et sans compte refusés ; aucune écriture ouverte ; inverse au caractère près.
- App à 1440, 13 profils : chaque objet de la ville est le même que chez la Geschäftsführung. Deux exceptions : les Störungen (chacun a sa liste) et le jour où une absence a été demandée.
- `state:durchfuehrung`, `state:conf`, `state:conf2` refusées une à une (Fuhrpark, Lohn) : la ville s'ouvre, 6/6.
- Tests UTC : 8 775 verts, 2 rouges, les mêmes sur la base nue. Planspiel en heure de Berlin : 1 235 verts.

**À 390** (sur 2e42b325217) : 66/66, ouverture 3,9 à 4,6 s.

**Pas vérifié** : la vraie base ; la durée de `planbar_medizinisch` en production (une question par personne et par jour, 23 jours).

**Ouverture au banc** (ms, plusieurs bancs en parallèle) : statistiker 5905, teamleiter 5791, einsatzleiter 4800, unterkunft 5301, fahrgemeinschaft 4965, projektmanager 6428, kraftstoff 7468, verwaltung 9350, material 9225, lnb 6662, qm 6224, fuhrpark 7494, lohn 9459. La cible de 6 s n'est pas tenue partout.

**Reste** : la somme des salaires par Baustelle, avec « Personalkosten nicht einzeln gezeigt ». D'ici là, les coûts sont dits incomplets.

# FINI · `c2/h96l-1223` @ 5aeb4a3c425 (contient h97c 3fa9753750d ; 5aeb4a3c425 n'est pas dans 552264c3b9c déjà pris pour h98)

## Ajouté après l'étape 2
| Sha | Quoi | Mesuré |
|---|---|---|
| 3abdcd14ff9 | Les 16 « ganze Ereignisse » (`szenen`) : personne ne les attend, gardées par version du plan | Cas ordinaire : pas de gain net. Worker muet : tout le reste en 11 s au lieu de 52 s |
| ac9e7391cdc | `vergangen` : une ligne du journal n'est convertie que pour sa semaine | 20 000 lignes, essai isolé : 10,6 s avec l'ancien calcul, 0,2 s |
| 552264c3b9c | 149100 accepte les deux gardes de `v2_erinnerungen_zurueckgezogen` | Banc serveur 843/843 |
| 5aeb4a3c425 | `einzel` : le plan n'est plus relu pour chaque Baustelle | 96 Baustellen, 106 personnes : 1,40 s, puis 0,26 à 0,34 s, avant la première image |

Essais sur 5aeb4a3c425, `planspielFassung` et `planspiel1215`, UTC et Berlin : 6 108 verts, 1 rouge (« le geste écrit vraiment », déjà rouge sur la base nue). Aucune nouvelle clé.

## « Dringend » : 5 au lieu de 4
Ce n'est pas une différence de droits. Le cas « Für 6 Baustellen-Wochen fehlt die Rechnung » naît dans la base pendant l'épreuve, et la direction y est lue en premier. Relue en dernier, la direction a 15 cas, comme les autres. `kopfzahlen-live.mjs --gleich 1` doit relire la direction à la fin et comparer à cette lecture. Je n'ai pas lancé ce banc moi-même : vu avec `alles-lesen-app.mjs --profile lohn,einsatzleiter,chefin`.

## Reste ouvert
- **Responsable d'un cas** : pour les deux cas de véhicule, la direction, Material et Fuhrpark lisent « Material » ; les onze autres lisent « Fuhrpark ». Cause lue dans `dran.js`, pas prouvée : le serveur leur cache l'absence du jour, donc la Vertretung. À ouvrir avec les jours d'absence.
- **Personalkosten** : les 13 profils ne voient aucune somme, donc « moins de trois personnes : caché » est tenu. Pas fait : montrer la somme à partir de trois personnes, et le texte « Personalkosten: nicht einzeln gezeigt » (la page dit « Kosten unvollständig »). Il faut une porte serveur : la photo `state:lohnkosten` ne compte pas les personnes.
- **Décidé ouvert, pas fait** : heures du contrat, jours de congé et d'absence, points de la Notation (sans commentaires).
- **Liste de C2-ANSCHLUSS-MITTEL** : ses lecteurs sont refusés dans le navigateur, avant toute demande ; `liestAlles` doit y arriver.
- **Vitesse** : pas mesurée en préproduction ni en production sur ce sha. Au banc, première image 3,6 à 5,6 s : le but de 5 s n'est pas tenu à chaque essai.
- **Longs calculs que personne n'a pris** (relevé de C2-PLAN-BILD) : `profilstand`, `kosten`, `entschieden`, `faelle_b`, `sakra`.
- **Pas commencé** : les deux lots du compte 4 (`c4/direkt-profile-pannen-1223`, `c4/fix-ville-verlassen-1222`) et l'exercice AU 11.6.
- **Petits défauts de l'écran** : « 0 Personen sagen oft ab » sous zéro ligne ; « Vom Ziel her rechnet … » sans fin ; à 390, « 15:57 » et « 21 nicht gelesen » se touchent.
