# C2-PLAN-DINGE (ligne 7, puis lot L2)

## L2 · Un écran de l'app pour chaque geste
PRÊT · Bauer `gesten` (Z_gesten) · c2/direkt-gesten-1223 @ 989fd0369a402458e9b5f38360dca178d3ce72a3 · 533 gestes sur 533 avec un écran, 143 objets sur 143 sans geste disent pourquoi · 46 ms · 22 Ko

- Base : c2/direkt-einzel-1223 (be74247c27b). Tests `direkt/` : 33/33 en UTC et à Berlin. Chiffres ci-dessus : petit monde inventé du banc, chaîne réunie avec h96, bau et rest. Tous les écrans visés sont ouverts à la direction.
- **La table** : `direkt/gesten/tabelle.js` (nom du geste → écran). L'adresse que le modèle donne passe d'abord ; la table sert où il n'en donne pas. Deux cas trouvés : « Adresse ergänzen » (6 fois) et « In „Abläufe“ klären ».
- **Placé sur l'objet** : 174 gestes sur 533 (le Kasten de la Schicht, ce Leistungsnachweis, la fiche de la personne). Les autres ouvrent le bon écran, avec la semaine quand il en a une, et la page dit le nom à y chercher : véhicules, matériel, carburant, logements, projets et finances n'ont pas d'adresse d'objet dans l'app.
- **Sans geste** : une phrase (« Alles in Ordnung … », « Der Ablauf wartet auf … Dran ist … », « Eine Zusammenfassung … ») et un bouton « In der App ansehen ».
- **Page** : `seite/gesten.js`, `seite/stil-gesten.css`, une ligne dans `reihenfolge.txt`, preuve `seite/pruefen-gesten.mjs` : 28/28 à 1440 et 390, dans la scène directe. 4 039 cartes de la page : aucun bouton mort, aucune carte muette. Au retour : même maison, même pièce, même objet.
- Données de la page : `Z_gesten` va dans `d3.gesten`. Sans ce bloc, la page reste comme avant.

**Pour C2-VITESSE (hôte)** : à la pose de l'iframe, `const aus = gestenAnschliessen({ rahmen: () => iframe.contentWindow })` (`direkt/gesten/anschluss.js`), et `aus()` au départ. Au Retour, rouvrir le Planspiel : la page retrouve sa place seule.
**Pour C2-PS-INTERIEURS-3** : dans `form/haeuser.js`, trois lignes en plus ; `haeuser` livre aussi `DINGE` (objets de l'app derrière chaque objet de la page). D1 et KENN identiques à l'octet (464 521 caractères). DINGE reste dans l'app, ne pas l'envoyer à la page.
**Pour C2-UEBERNEHMEN** : rien ne change chez vous. « In der App übernehmen » reste à `in-app.js`.
**À relire** dans `tabelle.js` : K2, K3, K4, chacun ses lignes.

Pas prouvé : l'app réelle qui reçoit le message dans un navigateur (l'hôte n'existe pas encore ; son côté est testé en Node). La vraie base non plus. La preuve de la page utilise l'exemplaire anonyme, avec des adresses faites par la table.

---
## Ligne 7

**Remplace 82574d59e6b** : dans ce premier sha, GRAPH disait « nicht gelesen » pour Fahrzeuge, Unterkünfte et Material.

PRÊT · graph, faden · c2/direkt-dinge-1223 @ 51978609be5d61188c55232efd94ee1f40ce1007 · égalité 7/7 (graph : APP, CONF2, GRAPH, HEUTE, MONTAG, STUNDE, WA) et 4/4 (faden) · graph ≈ 300 ms, 0,6 s au premier passage (16 requêtes), faden 1 ms

- Base 339836e4ede. Fichiers : `direkt/teile/graph.js`, `direkt/teile/faden.js`, leurs deux tests. direkt/ : 16/16 en UTC et Berlin.
- Égalité : monde inventé du banc, scripts d'origine joués par `kern.mjs` (jour réglé sur celui du banc). JETZT est l'instant du passage ; l'heure de lecture de la file des cas (`istZeit`) est exclue de la comparaison.
- Aucune date en dur : tout vient de K ; un test couvre le passage d'une année à l'autre.
- Écarts voulus :
  1. la file des cas est relue à chaque passage (le script d'origine, sans la coque de l'app, la trouvait vide : « nicht gelesen »). Comparaison faite avec la file déjà lue des deux côtés ;
  2. les réponses (`state:conf`, `state:conf2`) sont relues à chaque passage : `v2BestaetigungLaden`, appelé par f/g0.js, ne les lit qu'une fois. **À savoir pour `appstand` (C2-PLAN-QUELLEN).** Prouvé : 6 Absagen écrites dans la base inventée se voient au passage suivant (maillon 3 : 142,5 → 120 Std.), et le retour rend l'état d'avant ;
  3. lecture des réponses en panne (503) : CONF2 = null et « Bestätigungen nicht gelesen », jamais la copie de l'appareil.
- Besoin : `AS` (Teil `appstand`, C2-PLAN-QUELLEN). Sans lui, le socle dit `ausgelassen`.
- faden livre AB et GR, plus `FADEN` : par sorte d'objet, le nombre et l'exemple le plus relié, trouvé par règle (à la place du véhicule et de la Schicht choisis à la main).
- Véhicules, matériel, logements, dossiers : lus par `graph` à chaque passage, par la porte de l'app (`v2ZusatzLaden`). f/g0.js ne les lit pas. **C2-PLAN-QUELLEN : à mettre aussi dans `appstand`**, sinon les autres Teile qui lisent `AS.appStand()` avant `graph` ne les ont pas. Égalité refaite quand ces lectures sont déposées des deux côtés : 7/7.
- `tabellen` en clés nommées (`app_state#state:conf2`…) : il faut le socle durci c2/direkt-lauf-1223.
- Pas prouvé : dans le navigateur (Worker de l'app).

## Réserve R1 : les Teile livrés, réunis, sur d'autres mondes
Arbre local = c2/direkt-lauf + dinge + einstellen + sakra + stunde (72/72 tests). Passage complet sur le banc à cinq moments : semaine normale, 01.01.2027, nuit du 31.12. (00:30 Berlin), semaine vide (KW 24), zéro véhicule.
- quellen, eingang, graph, faden, einst_katalog, einst_auswahl, einst_wirkung, einstellen, sakra : « fertig » partout. Aucun NaN, `undefined` ni « Invalid Date » dans leurs résultats. La semaine passe à KW 53 juste après minuit.
- Semaine vide : somme null et « Wochenplan nicht gelesen ». La semaine n'est simplement pas dans la fenêtre lue ; pour la semaine en cours sans plan, le mot juste serait « kein Plan ». À voir avec C2-NICHT-GELESEN.
- `stunde` : pas joué (il lui manque BAU, FILES, PROFIL15, MOTTEIL2, pas encore livrés).

## Ajouté par C4-ABNAHME-3 (à la demande de COORD4) : G1, corrigé
« An den Tagesbericht erinnern » ouvrait « Berichte », qui renvoie lui-même ailleurs. Il ouvre maintenant « Tagesbericht · Stand » : la personne en retard y est, avec « Erinnern ». « Tagesberichte ansehen » ouvre « Tagesberichte Team » (testé en Node seulement).
c4/direkt-g1-tagesbericht-1223 @ 8ab3a813d1a, un commit sur 2e7c3276b4d : `gesten/tabelle.js`, `gesten/form.js`, un test. Pour ces deux noms, la table passe avant l'adresse du modèle (`TABELLE_ZUERST`). Vu dans l'app montée à 390 et 1440, direction, Retour compris.
Reste à vous, G2 : « Problem klären » (Fahrzeug nicht nutzbar) ouvre l'onglet « Vorschläge » ; « Leistung abrechnen » et « Offene Leistungsnachweise ansehen » ouvrent la semaine sans le projet.
