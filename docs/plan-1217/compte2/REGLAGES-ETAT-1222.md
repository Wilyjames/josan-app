# RÉGLAGES — état réel relevé et suite (COORD2, 22.12.2026)

Demande du Chef (22.12, soir) : « tu dois également régler tous les paramètres, je dis bien tous les paramètres, avec des données standard pour que tout puisse tourner automatiquement ». Elle répète l'exigence permanente (EXIGENCES-CHEF-1221.md : chaque paramètre a un réglage automatique ou standard, tout tourne d'abord avec lui, jusqu'au niveau 4).

Relevé en LECTURE SEULE sur la copie de la production du 22.12.2026, 14:03. Rien n'a été écrit en production. Aucun nom, aucun montant réel ici.

## 1. Ce qui existe (chiffres relevés)

| Famille | Nombre | Avec valeur | Sans valeur | Remarque |
|---|---|---|---|---|
| Catalogue du Zwilling (`plan1222/regler`) : buts, délais, remplacement, porteurs, autonomie, 705 Abläufe, limites du Netz | 1 095 | 1 083 | **12** | 12 = le but global + 11 délais d'étape « ohne Frist » |
| Katalog des tâches (1 535 lignes × « qui la reçoit » et « combien seul ») | 3 070 | 3 070 | 0 | 1 392 au niveau 4, 89 au 2, 52 au 1, 2 au 5 |
| **Total réglages du Zwilling** | **4 165** | **4 153** | **12** | 2 385 valent d'eux-mêmes, 1 768 fixés par la direction ; 103 appartiennent au Lohn (réglés seulement là) |
| Valeurs de fonctionnement de l'app, HORS catalogue (logement, carburant, temps de travail et pauses, confirmation et rappel, argent, notation) | 55 | 51 | 4 | 38 au standard de l'app, 4 valeurs propres, **4 suspectes**, 1 en double, 3 au Lohn, 1 hypothèse de la Probe |
| Droits (qui voit et écrit quoi) | 730 lignes en 7 familles de tables | toutes | 0 | comptés seulement |
| Interrupteurs de production | 2 275 | 2 136 allumés, 14 éteints (exactement les 14 voulus), 125 autres valeurs | — | tous les `autopilot:*` allumés sauf `autopilot:geld_1214` (voulu) |

## 2. L'autonomie est déjà presque partout au maximum

- Niveau global : 4. Projekte : 2 (décision du 14.12). Les 9 autres domaines suivent le global.
- 631 des 633 Abläufe (hors Lohn) sont déjà à leur niveau maximum.
- Ce que le Zwilling fait avec : 73 agissent seuls, 62 après un oui, 27 proposent, 426 signalent seulement (un humain agit), 45 Projekte (exécuteur éteint), 72 Lohn (fermés).
- Les 1 565 étapes : 104 peuvent tourner seules ; 99 tournent déjà seules dans l'app ; 196 protégées volontairement ; 314 ne peuvent être faites que par un humain ; 609 signalements sans raison écrite ; **243 n'ont pas de chemin d'écriture hors de la fenêtre ouverte d'un humain (dont 69 autour du Wochenplan)**.
- Conclusion : ce n'est plus un réglage qui empêche de tourner seul. Ce sont les plafonds des étapes (protections voulues, actes humains) et surtout les 243 étapes sans chemin d'écriture : c'est du développement.

## 3. Ce qui n'est PAS réglé ou mal réglé

1. **12 réglages sans valeur** : le but global (recommandation de l'app : 95 %) et 11 délais d'étape « ohne Frist » (premières ou dernières étapes de : accident du travail, covoiturage manquant ×2, véhicule pris, demande de LN, matériel perdu, dégât véhicule ×2, problème chantier, ticket carburant, confirmation du plan). Standard proposé : 1 jour ouvré (21 des 45 premières étapes l'ont déjà).
2. **Règle du logement (4 valeurs suspectes)** dans `state:unterkunft_entscheidung_regeln`, enregistrées le 24.10.2026 :
   - « candidat à partir de » : 1 500 km (standard de l'app : 400) et 18 000 minutes, soit 300 heures (standard : 180). La plus longue distance connue de la copie est 410,7 km (55 distances connues) : avec ces seuils, personne n'est jamais candidat par la distance.
   - les deux seuils d'alerte du carburant par semaine valent dix fois le standard de l'app.
   - 4 des 5 raisons de sélection automatique sont éteintes (seule « distance ou durée » reste).
   - Effet : le contrôle automatique « lit ou trajet » ne sélectionne personne. Cela ressemble à une saisie décalée (×10, ×100). À CONFIRMER PAR LE CHEF avant toute correction.
3. **Prix du carburant en double** : les Stammdaten portent la valeur utilisée par le calcul ; `app_config` garde encore la valeur de départ, différente.
4. **Sans valeur et sans standard possible** (seule l'entreprise connaît la valeur) : prix d'une nuit de logement (0 logement enregistré), montant d'un changement de véhicule, modèle de coûts (vide), prix du matériel (vide). L'app ne connaît aucune durée de trajet (seulement des kilomètres).
5. Tables de prix vides : `kunden_katalog_preise`, `projekt_preise` (4 projets portent leurs prix dans leur fiche ; les fonctions 200 et 275 n'ont pas de prix).

## 4. Ce qui est fait dans la maquette (rien en production)

Écran « Alle Einstellungen » (modification en place de la maquette existante), fichiers `einstell.js`, `betrieb.js`, `kern/einst-bauen.py`, `kern/betrieb-bauen.py` :
- 8 onglets : Überblick, Ziele, Wer macht es, Regeln und Fristen, Selbstständigkeit, Aufgaben, Betriebswerte, Schalter und Uhr ; plus un onglet par bâtiment.
- Chaque réglage : valeur d'aujourd'hui, origine, standard, limites, recommandation de l'app ; pour un Ablauf : plafond, étapes et raison du plafond.
- « Alle 12 mit Standard füllen (Probe) », effet recalculé, « Übernehmen (Probe) », « Zurücknehmen ». Seuls GF et Admin règlent ; le profil Lohn ne voit que le renvoi au Lohnbereich.
- « Warum nicht mehr von allein läuft » : les 1 565 étapes en familles (tourne déjà seul, protégé, pas de chemin d'écriture, humain).
- Betriebswerte : chaque valeur à côté du standard de l'app, les 4 suspectes en tête avec leur conséquence. **Standard d'abord** : la Probe calcule avec le standard de l'app (lit à partir de 400 km ou 180 minutes) et dit ce qui est écrit dans l'app ; une case permet de calculer avec la valeur de l'app.
- Test de réception `abnahme/test-10-einst.mjs` : 52 contrôles sur 52, à 1440 et à 390.

## 5. Suite dans l'app, APRÈS validation de la maquette (lot C2-PLANSPIEL-EINGESTELLT)

| n° | Quoi | Nature |
|---|---|---|
| E1 | 11 délais standard (1 jour ouvré) dans les modèles des Abläufe concernés | valeur standard dans le code / les modèles |
| E2 | But global : valeur de départ 95 % effective tant que la direction n'a rien fixé | valeur standard dans le code |
| E3 | Chemin d'écriture hors fenêtre ouverte pour les étapes qui n'en ont pas : d'abord les 69 étapes du Wochenplan, puis les 174 autres | développement (le plus gros gain d'autonomie) |
| E4 | Écran des réglages de l'app : chaque valeur avec son standard et « zurück auf Standard » ; signaler une valeur à plus de 3 fois son standard | développement |
| E5 | Règle du logement : remettre les 4 seuils et les 4 raisons au standard | **seulement avec le oui du Chef** (réglage de l'entreprise) |
| E6 | Un seul prix du carburant (retirer le double) | développement |
| E7 | Saisies manquantes : prix d'une nuit, vitesse moyenne ou durées de trajet, modèle de coûts | valeurs à donner par le Chef |

Interdits rappelés : les 14 clés restent éteintes, `autopilot:geld_1214` reste éteinte, Lohn fermé, Lexoffice jamais automatique, aucune écriture en base depuis le Planspiel.
