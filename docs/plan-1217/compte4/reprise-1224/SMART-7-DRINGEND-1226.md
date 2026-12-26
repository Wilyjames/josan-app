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

### Radar (Z4) — à moitié fait, pas à poser : c4/z4-halb-1226 @ 631bad5ebd4
Monde inventé, app construite, 1440. Avant : 8 profils. Après : 3 profils (QM, Geschäftsführung, Verwaltung).
| Mesure | Avant | Après |
|---|---|---|
| Risques montrés (QM / Geschäftsführung / Verwaltung) | 3 / 3 / 3 | 5 / 7 / 5 |
| Lignes avec effet et geste, ou « Das entscheidet: … » | 0 | toutes ; boutons vus, pas appuyés |
| Un risque réglé quitte l'écran (QM) | pas en 12 s | 6,9 à 7,6 s (but : 3 s) |
Pas mesuré : cinq profils, 390, vitesse, lien avec Zwilling, Team et Wily. Suite exacte : compte5/reprise-1226/passe/Z4.md, partie 4.
