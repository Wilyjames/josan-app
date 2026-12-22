# Recette du Planspiel, suite : V1, V2, neuf moteurs, stand von heute (COORD2)

Suite d'ABNAHME-PLAN-1222.md. ABNAHME y écrit ses verdicts ; les lignes ne se retirent pas.

## Grandes lignes des concepts V1 et V2 absentes de cette recette (COORD2, 22.12 09:12Z, relecture des trois concepts)

Même règle : « en route » n'est pas une preuve. « déjà en prod » = clé allumée, à voir marcher DANS la ville par ABNAHME.

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| G.1 | V1 §2 : quatre règles (pas d'objectif sans mesure fraîche, ni sans levier ; temps mort ; le goulot commande) visibles là où l'on règle | C2-PLAN-REGLER, C2-PLAN-EINSTELLEN | en route | |
| G.2 | V1 §4 : le Zwilling propose de resserrer un Soll tenu 4 semaines, signale un Soll jamais atteint avec sa cause | C2-PLAN-REGLER, C2-PLAN-STUNDE | en route | |
| G.3 | V1 §4 : Fristen, 3 portées (entreprise, projet ou client, profil), effet rejoué sur 4 semaines | C2-PLAN-REGLER | en route | pas de portée client aujourd'hui (relevé REGLER) |
| G.4 | V1 §12 : quatre vitesses (Unternehmen/Monat, Projekt/Woche, Profil/Tag, Schicht/Stunde) + la boucle mensuelle qui apprend | C2-PLAN-MOTOR, C2-PLAN-PROFILE | en route | |
| G.5 | V1 §13 : les 8 événements se propagent en vrai, visibles dans la ville au même instant | C2-PLAN-ABLAEUFE, C2-PLAN-MOTOR | en route | |
| G.6 | V1 §5 n° 10 et §15 : curseur de temps, rejouer une semaine passée ou voir la prévision | C2-KONZEPT-OPTIMUM, C2-PLAN-STUNDE | en route | |
| G.7 | V1 §6 terrain : l'employé et le Sakra voient leur propre chaîne et une seule prochaine action | C2-PLAN-PROFILE | en route | h94, vu : le compte Mitarbeiter n'a pas d'onglet Planspiel ; sa chaîne à lui n'a pas été trouvée. À confirmer : où doit-il la voir ? **Essai 22.12 11:20Z, h94 @405f0ba69ec, compte Mitarbeiter, sa propre app, 390 :** sa chaîne est là (« Mein digitaler Zwilling » : ce qui est ouvert, « Am Zug: Kraftstoff · seit 22.12. »). **Pas encore juste :** cette page dit « 0 bei dir » alors que « Heute » montre au même moment « Noch offen · 3 offen », dont un « Dringend » ; et aucune prochaine action unique n'est désignée. Partie ville (« Der Mitarbeiter ») : attend la fusion. Capture g7-mitarbeiter-eigene-app-390.png **13:20Z @ecc2398a841 :** les deux défauts de son app sont corrigés et revus (3 et 3, puis 2 et 2 ; une seule action). |
| G.8 | V2 §1.2, §7.6 : l'équipe entière est prouvée ; une personne n'est jamais comptée deux fois | C2-SIM-KERN | en route | konzept_engagement_1221 déjà en prod |
| G.9 | V2 §7.7, §7.9 : nouveau chantier A/B et justificatif de faisabilité remis à la Disposition | C2-PS-WENN-EINS, C2-KONZEPT-RECHTE | en route | konzept_neu_ab_1221 déjà en prod ; justificatif à vérifier |
| G.10 | V2 §8 : jumeau inversé (« was müsste passieren, damit … »), fragilité, options qui expirent, 30 et 90 jours | C2-KONZEPT-OPTIMUM | en route | konzept_inverse_1221 déjà en prod ; **h94 5b3d0dc48a1, vu (GF, 1440)** : voir M.1, M.5, M.6 |
| G.11 | V2 §9 : crise complète, trois plans comparés, épreuve de résistance, écran de décision | C2-SIM-KERN, C2-PS-WENN-EINS | en route | konzept_krise_1221 et _1640 déjà en prod |
| G.12 | V2 §11.3 : passation et retour du titulaire, résumé de ce qui reste ouvert | C2-PLAN-PROFILE | en route | |
| G.13 | V2 §12.2 : un seul dossier pour un incident et toutes ses suites | C2-PLAN-ABLAEUFE | en route | |
| G.14 | V2 §13.1 : horizons (jetzt, heute, Woche, Folgewochen) ; §13.4 prévision comparée au réel | C2-KONZEPT-OPTIMUM | en route | konzept_zeit_1221 déjà en prod ; **h94 5b3d0dc48a1, vu (GF, 1440)** : lieu « Zeit » avec prévision contre réel, vu ouvert, chiffres pas contrôlés |
| G.15 | V2 §14.3, §16.8 : relecture juste avant l'exécution ; nouvel accord si quelque chose a changé | C2-UEBERNEHMEN | en route | |
| G.16 | V2 §14.4 : une opération partielle se reprend sans refaire ce qui est fait | C2-UEBERNEHMEN, C2-LUECKEN-B | en route | |
| G.17 | V2 §15 : leçons avec résultats favorables et défavorables, rappelées au bon moment | C2-UEBERNEHMEN, C2-KONZEPT-RESTE | en route | konzept_lernen_1221 déjà en prod |

## Les neuf moteurs nommés par le Chef (22.12, ~09:15Z) : chacun doit être visible, jouable et suivi d'« Übernehmen » DANS la ville actuelle

État lu dans le code et les clés de la prod h90 ; pas encore vu marcher à l'écran.

| N° | Moteur | Fenêtre | État | Dans la ville h90 | Ce qui manque |
|---|---|---|---|---|---|
| M.1 | Simulation inversée | C2-KONZEPT-OPTIMUM | en route | oui, lieu « Der Zwilling » (konzept_inverse_1221) | accès simple depuis Wenn? et chaque point, « Übernehmen » ; **h94 5b3d0dc48a1, vu (GF, 1440)** : « Ziel suchen » calcule un plan en 6 s dans « Der Zwilling ». Reste : pas d'accès depuis « Wenn? », pas d'« Übernehmen », 576 Std. annoncées pour une semaine de 435 |
| M.2 | Faisabilité globale | C2-SIM-KERN | en route | en partie : par Baustelle (machbarkeit_1221), A/B, équipe entière | toute l'entreprise d'un coup, logement + matériel + véhicules ensemble, remplaçants réels |
| M.3 | Propagation des conséquences | C2-PLAN-ABLAEUFE, C2-PLAN-MOTOR | en route | récits seulement ; v2/propagation (17 événements) n'est pas branché dans la ville | calcul en direct sur l'état réel, traits qui s'allument vers chaque profil touché |
| M.4 | Optimisation automatique | C2-KONZEPT-OPTIMUM | en route | plans classés dans la crise et l'inversé seulement | meilleure combinaison cherchée seule |
| M.5 | Résilience | C2-KONZEPT-OPTIMUM, C2-SIM-KERN | en route | oui, lieu « Der Zwilling » (Widerstandskraft) | points fragiles montrés sur la carte, remplaçants réels ; **h94 5b3d0dc48a1, vu (GF, 1440)** : « Einzelpunkte suchen » répond et marque la carte ; « keine der 15 Personen » à recroiser avec les Schichten sans remplaçant |
| M.6 | Prévision temporelle | C2-KONZEPT-OPTIMUM, C2-PLAN-STUNDE | en route | en partie : horizons et Zeitregler (konzept_zeit_1221) | prévision par gare, comparée au réel, 30 et 90 jours ; **h94 5b3d0dc48a1, vu (GF, 1440)** : « Fristen lesen » et « 30 Tage rechnen » répondent. Reste : l'échéance ne nomme pas son objet (« Baustelle · Kompass · bald ») ; à 30 jours, 0 Std. gagnée partout et « Funktion: 100 » ; 90 jours pas vu |
| M.7 | Jumeau économique | C2-PLAN-WIRTSCHAFT | en route | coûts des plans seulement (GF) | lieu propre : LV-Volumen, coûts, produits, Defizit par projet, prévu contre réel, effet en euros d'une décision |
| M.8 | Mémoire décisionnelle | C2-UEBERNEHMEN | en route | en partie : lieux Gedächtnis et Dossier (konzept_lernen, konzept_entscheidung) | décision → acte → effet mesuré → leçon, rappelée quand le cas revient |
| M.9 | Autopilote évolué | C2-PLAN-MOTOR | en route | réglage par domaine et niveau dans Einstellen (autopilot_netz_1217) | voir ce qu'il a fait et pourquoi, historique, montée de niveau proposée ; Geld et paie inchangés ; **h94 5b3d0dc48a1, vu (GF, 1440)** : le lieu montre fait / en attente / freiné et 699 actions sur 1535 en autonomie. Reste : 5 pièces du bâtiment « Stand nicht gelesen » |

## Stand von heute (règle du Chef, ~09:25Z)

| N° | Exigence | Fenêtre | État | Preuve ou remarque |
|---|---|---|---|---|
| H.1 | Les 117 signaux d'aujourd'hui sur la carte, dans les intérieurs et dans « Wenn? » | C2-PLAN-QUELLEN, C2-SIM-KERN | PRÊT (à voir par ABNAHME) | h90 : carte dessinée = 46 anciens codes ; intérieurs = 117 ; c2/plan-heute-1222 @10428f8b98, clé fix:planspiel_stand_heute_1222 |
| H.2 | Les 700 Abläufe d'aujourd'hui, avec leur trajet | C2-PLAN-QUELLEN, C2-PLAN-ABLAEUFE | PRÊT (à voir par ABNAHME) | h90 : catalogue 700 lu, dessin encore bâti sur 53 ; c2/plan-heute-1222 @10428f8b98, clé fix:planspiel_stand_heute_1222 |
| H.3 | Modules, profils, fonctions, chaînes, app Mitarbeiter : comptés dans le code du jour | C2-PLAN-QUELLEN, C2-PLAN-PROFILE | PRÊT (à voir par ABNAHME) | listes figées au 16.12 ; c2/plan-heute-1222 @10428f8b98, clé fix:planspiel_stand_heute_1222 |
| H.4 | Uploads, documents, Belege, Fotos : chemins et états d'aujourd'hui, du téléphone au bureau, visibles dans les bâtiments | C2-PLAN-QUELLEN, INNEN-W1 à W3 | PRÊT (à voir par ABNAHME) | c2/plan-innen-grund-1222 @2e6d63874a, clé fix:planspiel_belege_heute_1222 : 53 chemins dans les bâtiments ; compte par état dans 4 seulement, ailleurs « nicht gezählt » |
| H.5 | Un contrôle automatique rougit si la ville est en retard sur l'app | C2-PLAN-QUELLEN | PRÊT (à voir par ABNAHME) |c2/plan-heute-1222 @10428f8b98, clé fix:planspiel_stand_heute_1222 |
