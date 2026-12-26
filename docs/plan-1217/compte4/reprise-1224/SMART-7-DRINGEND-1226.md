# Les 7 dimensions de Smart, Wily et son moteur : optimiser, urgent (ordre du Chef, 26.12., ~11:17)

« Les 7 dimensions du smart doivent etre optmisées urgemment. meme wily et son motwur doivent etre optimisée »

Base pour tous : `c4/zug66-stand-1050`. Priorité avant tout autre travail, sauf une faute en ligne.

## Une fenêtre par dimension
| Dimension | Fenêtre |
|---|---|
| Zwilling | SMART-2 |
| Vorschau | K7 |
| Assistent (cartes, gestes, réponses) | SMART-1 |
| Erfahrung | FONCTIONS-1 |
| Kompass | A6 |
| Kette | JUMEAU-2 |
| Radar | Z4 |
| Aspect des sept, tous profils | CSS-BUERO |

## Wily et son moteur
| Partie | Fenêtre |
|---|---|
| Lecteur entraîné avant la règle, choix du sens | Z0 |
| Ordre des lecteurs, phrases qui changent de réponse, une seule voie | S5 |
| Vitesse : temps de réponse, mémoire, téléphone lent | Z2 |
| Vérité des réponses (chiffres = écran) | S2 |
| Entraînement | COORD |

## Ce que « optimisé » veut dire (à mesurer AVANT, puis APRÈS, chiffres bruts)
1. **Juste** : chaque phrase et chaque chiffre de la dimension est égal à l'écran d'où il vient. 0 écart.
2. **Utile** : chaque ligne a un geste qui va au bout pour ce profil, ou « Aufgabe an <service> ». 0 ligne sans suite, 0 doublon entre dimensions.
3. **Complet** : tous les profils qui ont droit aux données reçoivent leurs lignes ; aucune source oubliée. « Nicht gelesen » se dit, jamais une liste vide à la place.
4. **Important d'abord** : l'ordre suit urgence, effet et délai ; ce qui est réglé disparaît sans recharger.
5. **Rapide** : calcul sous 100 ms au bureau et sous 300 ms à 390 ÷4, pour la taille réelle des données ; aucun arrêt au-dessus de 200 ms.
6. **Relié** : la ligne ouvre la même affaire dans Zwilling, Team et Wily, avec le même état.

Rien d'automatique sans commande, aucun droit changé, aucun bouton renommé, entête/menu/navigation inchangés, app en allemand.
Livrer de petits shas au fur et à mesure (pas un grand à la fin). Premier sha voulu dans l'heure. Inscrire avant/après ici, dans la partie de sa fenêtre.

## Résultats

### Erfahrung (FONCTIONS-1) — lot 1, 6f0e2214a10
Monde inventé : 5 Kästen, 8 leçons. Vitesse : 60 chantiers, 400 leçons, sur la machine d'essai (pas mesuré à 390 ÷4).
| Mesure | Avant | Après |
|---|---|---|
| Leçons sûres trouvées, sur 4 attendues | 2 (et 1 en double) | 4 |
| Leçon du second client d'un chantier | absente | là |
| Rappel au second chantier du même client (bandeau du plan) | 0 | 2 |
| Bandeau du Wochenplan | 2 leçons LN et Unterkunft, celles du plan cachées | celles du plan d'abord |
| Lignes à lire dans la Lage | 0 (un nombre seul) | 4, chacune avec son bouton |
| Bouton vers un écran fermé au profil | possible (LN pour l'Einsatzleitung) | 0, vérifié pour les 15 profils |
| Calcul | 144 ms, à chaque dessin | 4,5 ms (11 ms la première fois), seulement quand quelque chose change |

#### Erfahrung, lot 2 — c6319528838
| Mesure | Avant | Après |
|---|---|---|
| Leçons dites par Wily = lignes de la Lage (texte, chantiers, bouton) | un seul chantier nommé, bouton « Lage » si l'écran du domaine est fermé au profil | égal, vérifié pour les 15 profils |
| Fermer une leçon fausse au Wochenplan | impossible sur place | un appui, un motif, la ligne part sans recharger, « Rückgängig » la ramène (joué dans Chromium à 1440 et 390) |
| Calcul au téléphone (processeur ÷4, 60 chantiers, 400 leçons) | 726 ms la première fois, 519 ms à chaque dessin | 96 ms la première fois, 25 ms ensuite |

Reste ouvert (Erfahrung) : le contrôle dans l'app en ligne.

### Assistent (ZWILLING-SMART-1)
**Lot 1 · 47f8d2eb0d4dbacb8d6b24e4bc752ba91ad9c527** (base c4/zug66-stand-1050). Mesure : chaque phrase des boutons « Wily: … » de Smart, lue par la voie entière de l'app (et non par le seul lecteur du bureau) ; 15 profils, 2 350 phrases, monde inventé.

| | avant | après |
|---|---|---|
| Mauvaise carte | 7 | 0 |
| Aucune carte (refus ou autre réponse) | 38 | 0 |
| Carte juste | 2 305 | 2 350 |
| dont carte juste, sans rien à traiter dans le monde d'essai | 105 | 112 |
| Ordres en attente dans la dimension « Assistent » | un nombre, aucune ligne | une ligne par ordre, qui rouvre son brouillon |

Causes : une phrase de bouton était relue comme une phrase dite, et réécrite ; « Frag die Verwaltung: … nicht planbar … » passait pour une question ; « Erinnern » était offert à Lohn et QM sans le droit du plan (ils envoient maintenant le même rappel comme message).
Joué dans l'app construite, 390 et 1440, chefin : ordre posé sans « Ja », Lage, clic : la même carte revient, toujours un seul ordre dans le livre. Images : captures/smart-assistent-1226 (avant l'ajout de la phrase dite sous le titre).
PAS ENCORE MESURÉ : 2 utile (affaires de plusieurs personnes ou sans personne : seul l'écran s'ouvre pour Einweisung, Unterkunft, Führerschein), 5 rapide, 6 relié (Zwilling, Team).

### Radar (Z4) — c4/z4-halb-1226 @ 9dc341f4f03, clés `smart:radar_1226` et `qm:nk_massnahme_fehlt_1226` (éteintes)
Monde inventé, app construite sur le train 67 réuni avec CSS-BUERO, les deux clés allumées. « Avant » : train 66.
| Mesure | Avant | Après |
|---|---|---|
| Risques montrés (QM / Geschäftsführung / Verwaltung) | 3 / 3 / 3 | 8 / 10 / 8 |
| Lignes avec date, effet et geste, ou « Das entscheidet: … » | 0 | toutes |
| Boutons appuyés, huit profils, 390 et 1440 | pas essayé | 158 bons, aucun mort (390 : huit profils ; 1440 : cinq profils, les trois autres avant la réunion) |
| Un risque réglé ailleurs quitte l'écran, 1440 | pas en 12 s | QM 1,0 à 1,2 s ; Unfall 1,7 s |
| Le même à 390, trois autres essais en même temps sur la machine | pas en 12 s | QM 1,8 à 2,7 s ; Unfall 1,8 à 2,4 s |
| Abweichung en cours dans les temps, ou fermée | — | absente, comme il faut |
- La Verwaltung ne mesure pas les Abweichungen elle-même : elle voit aussi celles que le QM a mesurées.
- LN-Management et Projektmanager : rien à eux dans ce monde ; l'écran le dit en une phrase.
- Une fois, à 1440 avec trois autres essais en marche, l'Unfall a mis 3,2 s. Rejoué seul : 1,7 s.
- Pas mesuré : la vitesse d'ouverture de la Lage, et le lien avec Zwilling, Team et Wily.
- « Kritischer Bericht » reste sans cas : un rapport n'a aucun champ qui le dise critique.
- **Carte « Compliance-Radar »** : elle dit le jour de la mesure ; « Schwächste Baustelle öffnen » ouvre le dossier de cette Baustelle (avant : la liste des Projekte) ; un résultat fait ailleurs arrive en 0,4 à 0,7 s (avant : au rechargement). Vu chez QM, Geschäftsführung et LN-Management. Migration `20261226011400_radar_klingel_1226`, avec inverse.
- Défaut d'aspect vu une fois à 1440 chez la Geschäftsführung, tous les volets ouverts : la carte s'étire à la hauteur de sa voisine et reste blanche. Pour CSS-BUERO.

### Kompass (A6) — c4/a6-kompass-1226 @ 01766ce050d
Joué dans l'app construite (monde inventé, clés de la production, 1440), 12 profils, 0 erreur de page. « Avant » = c4/zug66-stand-1050.

| Profil | Lignes | Lignes au texte identique | Avec responsable, délai et fin | Rouge rangé sous du jaune | « deine Entscheidung » chez qui ne décide pas |
|---|---|---|---|---|---|
| chefin | 107 → 31 | 50 → 0 | 0 → 31 | 16 → 3 | 5 → 0 |
| master | 103 → 28 | 49 → 0 | 0 → 28 | 16 → 3 | 5 → 0 |
| qm | 88 → 25 | 49 → 0 | 0 → 25 | 3 → 2 | 5 → 0 |
| verwaltung | 66 → 11 | 47 → 0 | 0 → 11 | 2 → 0 | 1 → 0 |
| teamleiter | 31 → 23 | 2 → 0 | 0 → 23 | 3 → 0 | 5 → 0 |
| statistiker | 20 → 8 | 0 | 0 → 8 | 0 | 0 |
| einsatzleiter | 19 → 18 | 0 | 0 → 18 | 2 → 1 | 1 → 0 |
| material | 12 → 12 | 0 | 0 → 12 | 1 → 1 | 0 |
| lnb | 9 → 9 | 0 | 0 → 9 | 2 → 0 | 0 |
| lohn | 7 → 6 | 0 | 0 → 6 | 1 → 0 | 1 → 0 |
| fuhrpark | 6 → 7 | 0 | 0 → 7 | 1 → 1 | 0 |
| kraftstoff | 6 → 6 | 0 | 0 → 6 | 1 → 1 | 0 |

Moins de lignes : les lignes identiques sont réunies avec leur nombre (en partie le travail de CSS-BUERO, réuni ici). Le compte affaire par affaire avant/après n’a pas été fait.
Rouge sous jaune : un Einsatz qui commence dans les 72 heures passe exprès avant un retard. Les autres restes (chefin, master, qm) ne sont pas expliqués un par un.
« Keine Frist bekannt » est écrit quand la source n'a pas de délai ; aucun n'est inventé.

| Mesure | Avant | Après |
|---|---|---|
| Calcul, 300 affaires, bureau : première fois / ensuite | 33 / 12 ms | 34 / 13 ms |
| Calcul, 300 affaires, 390 ÷4 | 125 / 58 ms | 115 / 51 ms |
| Calcul, 1000 affaires, 390 ÷4 | 286 / 204 ms | 280 / 200 ms |

« Réglé, donc disparu », sans recharger : « Ablehnen » d'un Schichttausch (Einsatzleitung), la ligne part après 1,8 à 2,1 s ; « 2 Tankanfragen freigeben » (Kraftstoff), après 6,7 à 7,6 s avec le signal du serveur, et « Fehlende Tankbelege » passe de 2 à 4 (la suite juste). Sans ce signal (canal coupé), la ligne des Tankanfragen était encore là après 80 s au banc. Seules ces deux affaires ont été jouées jusqu'au bout.
Trouvé en route et réparé : le champ disait « Grund, wenn du willst » pour un Schichttausch, puis refusait sans Grund ; il dit maintenant « Grund ».
Lu à 390 : chefin et lohn.

Pas mesuré : la même affaire ouverte dans Zwilling, Team et Wily (point 6) ; l’app en ligne.
Rejoué sur la tête réunie 01766ce050d : chefin 31 lignes, qm 26, toutes complètes, 0 erreur ; les autres profils ont été mesurés avant la réunion avec le train 67.

#### Kompass, lot 2 — 081d578321d (c4/a6-monat-lesen-1226)
| Mesure | Avant | Après |
|---|---|---|
| projektmanager / unterkunft / fahrgemeinschaft dans l’app : lignes, complètes, identiques | pas mesuré | 7, 7, 0 / 1, 1, 0 / 1, 1, 0 ; 0 erreur |
| Lohn, à partir du 25, sans ouvrir l’écran Lohn | « nicht gelesen » | « Der Monat lässt sich noch nicht abschließen », lu vraiment en 4 s environ au bureau |
| Tankanfrage réglée, le serveur n’envoie pas son signal | encore là après 80 s | partie après 8,1 s (clé `echtzeit:eigenes_echo_1226`) |
| Tankanfrage réglée, canal coupé | partie après 39,5 s | partie après 10,3 s (même clé) |

Correction : les 80 s plus haut étaient un canal ouvert mais muet, pas un canal coupé.
Défaut restant : à 390, processeur ÷4, l’arrivée de la réponse du mois arrête l’écran deux fois, 300 à 450 ms ; au bureau, rien au-dessus de 200 ms.

### Vorschau (K7) — c4/k7-halb-1226 @ f4b31c890f9
Joué dans l'app construite (monde inventé, clés de la production + `smart:vorschau_1226`), les 15 profils du bureau à 1440.

| Mesure | Avant (ancien bloc) | Après (nouveau bloc) |
|---|---|---|
| Cas montrés : chefin / master / qm | 107 / 107 / 88 | 107 / 108 / 89 |
| Cas montrés : teamleiter / einsatzleiter / verwaltung | 85 / 72 / 65 | 86 / 73 / 68 |
| Cas montrés : lnb / statistiker / material | 31 / 21 / 11 | 35 / 21 / 12 |
| Cas de l'ancien bloc absents du nouveau, 15 profils | – | 0 |
| Changer de période à 390 ÷4, première version du nouveau bloc → maintenant | 155 à 340 ms | 10 à 112 ms sur les derniers passages (avant réunion : deux passages à 195 et 969 ms) |

« Später » retire la ligne sans recharger ; « Dossier öffnen » ouvre le dossier (Einsatzleitung). Wily dit les mêmes nombres que la Lage (Verwaltung, Chefin : semaine et mois).
L'ancien bloc reste affiché jusqu'à la comparaison de CSS-BUERO à l'écran.
Les nombres de cas viennent d'un passage où les profils se suivent : la mémoire partagée fait varier le total (Einsatzleitung seule : 18 cas).
Après la dernière réunion, rejoué seulement : chefin, verwaltung, unterkunft à 1440 ; chefin, einsatzleiter à 390. Pas mesuré : l'app en ligne, un vrai téléphone ; à 390, les autres profils que chefin, verwaltung, einsatzleiter.

#### Retouches demandées par CSS-BUERO — b60a07f4e58
| Chefin, « Heute » | f4b31c890f9 | maintenant |
|---|---|---|
| Lignes « Rechnung(en) fehlt/fehlen » | 3 | 1 (« Fehlende Rechnungen: 73 », chantiers nommés) |
| Lignes de texte par ligne, à 390 | jusqu'à 4 | 3 au plus (contrôlé : chefin, « Heute », un groupe ouvert) |
| « Ohne Datum » | texte gris | bloc `.lgn-ohne`, « 23 · 26 Fälle », flèche |
Cas de l'ancien bloc absents du nouveau : 0 (chefin, einsatzleiter, verwaltung, qm, lnb, teamleiter, fuhrpark, material, lohn, unterkunft). Wily prend le même titre et le même nombre (lu dans le code, pas demandé à l'écran). Pas vu : thème sombre.
