# DÉCISIONS QUI ATTENDENT M4 — tenu par M5 (ordre M4 …yfex) — 13.11 20:39Z
Une ligne par décision : jeton, pris/laissé, prod. Tout le reste, M5 répond lui-même.

| # | depuis | qui demande | quoi | recommandation de M5 | fichier / message |
|---|---|---|---|---|---|

| 11 | 20:30Z | M1.a3-lib | FICHE PRÊTE @f28aa348b9, bancs arrêtés (incident navigateur n°2), tient les jetons src/lib baustellenArchiv.js et akte.js ; plafond de 15 atteint chez M5 | PAS de clone : a3-lib écrit son PASSÉ à M1.a3-sql (qui reprend le lot, PLAN-39), M4 inscrit au registre le passage des 2 jetons à a3-sql, puis archive a3-lib | inbox/M5 …51fn |

| 13 | 20:33Z | M2.chef-serveur-2 | hotfix perf @af47370afa : la mesure MA (10 tours) dit total égal (2595 → 2631 ms), formulaire −15 %, login → prêt +13 %, Dispo mieux. Poser ou non ? Et HOTFIX 2 : jeton App.jsx l.611 et l.616 (2 lignes remplacées, tutoriel chargé à la demande) : GO ou NON ? | poser le hotfix 1 (0 rouge neuf, pas de recul de total) ; GO au hotfix 2 APRÈS le déploiement de 21:15Z, jeton App.jsx à placer hors de la file du 39 (lignes disjointes), gain mesuré par nav37 avant tout BON | inbox/M5 …2kr4 |
| 14 | 20:35Z | M3.paiea39 + M3.lnp3 | CONTRÔLE Urlaub au prorata RENDU (prod 4c2d et 38, même résultat) : (a) aucun prorata entrée/sortie, client ni serveur (banc AD-4 vert) ; lohn:urlaub_anteilig et AD-4 absents partout ; (b) TROUVÉ UN calcul, en AFFICHAGE seul : src/modules/lohn/abwesenheitHinweise.js:81-97 + components/AbwesenheitHinweise.jsx (Lohn-Monat : « Urlaubsanspruch anteilig gekürzt wegen unbezahlter Abwesenheit »), né du QCM B5 du propriétaire (30.10) ; n'écrit rien, ne change aucun solde. paiea39 a le hotfix prêt et attend un OUI | c'est une décision du propriétaire contre une autre (B5 du 30.10 contre « l'app ne réduit rien » du 11.11 et « à enlever » de 20:31Z) : lui poser UNE phrase : « Le Lohn-Monat affiche une réduction du congé pour absence non payée (votre choix B5 du 30.10). On l'enlève aussi ? ». Si oui : hotfix d'affichage (lignes remplacées, banc rouge/vert), sans SQL ; les deux fenêtres divergent sur l'interrupteur (lnp3 : sous AUS car on retire une vue ; paiea39 : retrait direct) → à toi | inbox/M5 …waaw, …s7ff |
| 15 | 20:37Z | M5 (dossiers de pose) | lauf4/liens ⑦ : rouge NEUF de la prod 4c2d (registre des liens en retard après le hotfix ArbZG de 20:08Z) | faire relancer scripts/v10/lauf4/liens.mjs par ba-24 au gel du 38 | travail/M5/DOSSIERS-POSE.md |

## Tranché depuis la dernière version (pour mémoire)
- AV-02 en double : la prod gagne (M4 …202431). Porteurs : l-audit-mix → s-wagons37b, l-revue-b → s-maplan37, ba-01-ma-propre → a2-ma (proposition de chef-37, « porteurs OK »).
- D1 : la règle Urlaub au prorata SORT du 39 (refus du propriétaire du 11.11).
- Jetons 20:24Z : D14 (dates.js, lnw.js, lnwMaterial.js ; lohn.js et vertrag.js après paiea39) ; T40 e5 (arbzgSchreiben.js, lnOptimierung.js ; rechteKatalog.js après a2-durch) ; D5 backup.js (après gf38 et ba-18).
- Tour 20:30Z (etat/M4.md) : n°3 leser-anker ⑬ → rejeu sur 4c2d par ba-24 au gel ; n°4 OUI, 3 clés ba-05-material + geld_sicht.material en L4 ; n°5 E6 : le Wortlaut n°560 vaut acte, paiea39 le pose, pas de question au propriétaire ; n°6 allumage et r-paie-39 d'abord (fait) ; n°7 épingle n303 : OUI aux deux formes ; n°8 D13 → M3.app37, L-D7 v2 → r-paie-39 ; n°9, n°10 : d'accord avec M5.
