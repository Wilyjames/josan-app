# RESTE AVANT LA POSE N

Tenu par V2-RACCORD sur ordre de COORD (06:12Z), mis à jour toutes les 15 min.
Sources : rejeux SEULS de V2-RACCORD sur la tête de l'essai (UTC et Berlin), oublis (LIVRAISON-COMPLETE §A-oublis-*), compte2/REPONSES.md, messages de B.
Règle de lecture : « mesuré » = rejoué seul par V2-RACCORD sur la tête indiquée, en UTC ET en Berlin ; « déclaré » = repris d'une source, pas encore rejoué.

**Tête de l'essai : a2b2f83018** (19.12 06:55Z, B : P-73, audit54-garde, I158f/01 posés) — mis à jour par B et COORD jusqu'à 06:56Z

## A. Rouges et skips OUVERTS sur la tête (mesurés)

| # | banc | état sur ca52029794 | cause | propriétaire | sha attendu | heure annoncée |
|---|---|---|---|---|---|---|
| A1 | ergebnis-1218 | RÉGLÉ (COORD 06:28Z) | 5e importeur = kopie-stand-null-1219 (TERRAIN), nommé | MZ | 84d141ed6d | fait |
| A2 | scripts/c2-fichen pruefen | RÉGLÉ : 8/8 UTC et Berlin sur a2b2f83018 (rejeu seul RACCORD), 67 fiches 0 défaut | — | compte 2 | I163 | fait |
| A3 | tests/ablaeufe-1216/d5-abdeckung.test.mjs | ROUGE 4/5 | appels d'écriture absents de D5.json | C (ré-ancrage final unique) | — | fin des vagues |
| A4 | src/modules/planspiel1215/__tests__/pruefung/app-pruefung-1215.test.js | SKIP 1 (10 passed) = ROUGE | ④ Probe ; même cause en prod | ROUGES | P-60 c61f517826 (hotfix Planspiel, à rebaser sur 4827b151a4) puis P-54 76c580d24f dans l'essai | — |
| A5 | c2-recette-an-1219-chromium (0 test) | ROUGE (B) | préfixe ma: | compte 2 | I157c c289c74294 (envoyé à B) | — |
| A6 | echt-i149e-bildschirme-1219 | POSÉ, à remesurer | ancien datenWahl | compte 2 | eeb9ef0d40 posé (B 06:37Z, essai fd064963fc) | — |
| A7 | registre-recette-1218 | POSÉ, à remesurer | 2 lignes Profil (population) | compte 2 | 68a2765af1 posé (B 06:37Z) | — |
| A8 | aus-octet-global-1219 | POSÉ, à remesurer | référence à refaire | compte 2 | 4be5efdd35 posé (B 06:37Z) | — |
| A9 | ziele-pglite ⑨ | RÉGLÉ (B : 16/16 UTC et Berlin sur 1872d2782d) | import koordination dans tagesbericht | V2-RACCORD | 01c42051d0 posé | fait |
| A10 | anschluss-lesen-1217 | RÉGLÉ (B UTC 19/19 ; Berlin en file) | porte Vertretung dans sicht.js | QUELLEN | cf79b2922d posé, essai 3eec42a3da | fait |
| A11 | fiche docs/schalter de fix:planspiel_innen_form_1219 absente | ROUGE (B) | P-53 sans fiche | PLANSPIEL-3 | — | — |
| A12 | d5bis | ROUGE (B) | ré-ancrage | C | — | fin des vagues |
| A13 | echt-r-serie-1219 R14 | ROUGE UTC (B 06:42Z) | attend « Verstärkung auf der Kopie », retiré par hotfix7 | compte 2 (I161) : réancrer sur hotfix7 (REPONSES 06:50Z) | nouveau sha | — |
| A14 | sans-kopie-1219 D/E/F | RÉGLÉ par DOSSIER b46fab2caa (P-74, pose n) : « (erfunden) » F·lage/lageVoll + BESOIN_C1 = {} (COORD 06:54Z) | — | DOSSIER | b46fab2caa (chez B) | — |
| A15 | ergebnis-1218 (2e fois) | ROUGE UTC (B 06:42Z) | sans-kopie-1219.test.js importe l'écran, absent de la liste | MZ (COORD 06:42Z) | nouveau sha | — |
| A16 | aus-octet-hotfix7-1219 4/19 | ROUGE UTC (B 06:42Z) | à bissecter | TERRAIN | — | — |
| A17 | fiche docs/schalter de fix:planspiel_gesten_null_1219 absente | ROUGE (B 06:40Z, après pose 278f189417) | P-48 posé sans fiche | PLANSPIEL-2 | — | — |
| A18 | noms-3g ③ | ACCEPTÉ structurel (COORD 06:56Z) : PAS un rouge | dossier privat/ absent du cloud | — | — | fait |
| A19 | LIENS-LAUF-4.json | pris tel que livré | liens.mjs lit la paie (interdit d'ici là) | C (l'exclut) — COORD 06:56Z | — | — |

## B. Guéris sur la tête (mesurés, pour mémoire)

pilot-173-174 17/17 · paie-garde-graphe 9/9 (P-46, B) · a23 9/9 (M2 bis) · praefixliste, referenzen20, factice, ohne-kopie-hotfix7, mska 0 skip (B) · speicher-r6 10/10 (#287) · sicht-1218 17/17 · signale-alle-1218 24/24 · liste-karte-1219 9/9 et chromium 4/4 (#296) · c2-cles-2bis-1219 140/140 · planspiel-1215-sicherheit 9/9 seul (lenteur ~22 min, hors série) · et les 15 verts de 05c243159a (t12, montages-c2, c2-zugang, warum, audit-18-20, audit06, audit12, recette, eventlog, vertretung-pglite, c2-maquette-pilot, ecrans-172, mz-1218-chromium, tafel-1219, chiffres-einsatz).

## C. Ouverts DÉCLARÉS non encore rejoués

(aucun : les 6 sujets de REPONSES ont été rejoués seuls sur ca52029794 et rangés en A ou B)

## D. Lots attendus avant la pose (oublis + arbitrages COORD)

| lot | état | propriétaire | sha attendu |
|---|---|---|---|
| P-39 c2-int-banc-croise-b-tete2 | rebase (reelWelt.js) | compte 2 | nouveau sha |
| P-43 dossier-d3-chromium | rebase (mz-1218-chromium.test.js) | DOSSIER | nouveau sha |
| P-44 c2-seul-ma-nur-id-quellen | après fusion I157 → I156 | compte 2 | nouveau sha |
| P-46 c2-seul-paie-garde-graphe | VERDICT de C attendu | C | 3b9d270484 |
| P-48 planspiel2-ablauf-gesten | POSÉ 278f189417 (B 06:40Z) ; fiche manquante → A17 | PLANSPIEL-2 | fiche |
| P-51 selbst-a23-garde | après d124 | SELBST | 79de709738 |
| P-56 signale-anker | DOSSIER applique | DOSSIER | — |
| P-57 c2-aus-octet-global-tete2 | rebase (3 fichiers) | compte 2 | nouveau sha |
| P-61 c2-seul-sicht-1218 | renvoyé : clé fix:sicht_reel_leser_1219 AUS | compte 2 | nouveau sha |
| P-59 quellen-factice-g1 | pose n après hotfix7 | QUELLEN | 51ed7787b2 |
| P-62 … P-67 | proposés 06:15Z, arbitrage COORD attendu | RECETTE, DOSSIER, P, SELBST, PLANSPIEL | voir POSE-N-LISTE |
| I157 → I156, A13 avec clé, M10 R25 | ouverts | compte 2 | — |
| WIP sans numéro | mz-namen-rallumage 47c887900e (MZ), quellen-t4-lage 148ef6673c (QUELLEN), P-27 planspiel3-cles (PLANSPIEL-3) | — | PRÊT attendu |

## E. Écartés (ne pas refaire) et corrections

- **I150e/02 « Std. »** : ÉCARTÉ (COORD 06:42Z). Plan.jsx, MaPlan.jsx et Stunden.jsx importent lohn*/woche/maLohnSicht ; la paie est intouchable. Compte 2 ne le refait pas.
- (correction COORD 06:47Z) **P-71** n'est PAS écarté : pas de hotfix (V2Tafel absent de la prod 1ec2cda549), il part dans l'essai pour la pose n — POSÉ 3dbc90b3c7 par B (essai aa60adad16), bancs tafel + datenwahl verts UTC.
- **P-72** : réglé par l'organisation (COORD 06:50Z) — le hotfix posé sera reprise/hotfix-planspiel-1219 (PLANSPIEL, sur 1ec2cda549 avec 6e190c571a → 4ce58c5a4b → 39289e771c, générés par script) ; planspiel2-hotfix-final n'est qu'un banc.
- **§13.4** : besoin d'une source réelle, aucune invention ; rien ne s'affiche (COORD 06:47Z).
- **I158f 03 modi-réel** : REFUSÉ (COORD 06:52Z) — « déjà couvert, pas de banc cliqué » : doublon de TERRAIN modi-echt 75c863cee9 (posé, banc cliqué).
- **I158f 02 ziel-vier** : donné à TERRAIN (probable doublon de ZielVier 7b38b5827d, posé) avec la bissection aus-octet : même couverture → refusé ; sinon TERRAIN fusionne le manque.

## R3. Constats pour R3 (éteints en prod)

| constat | propriétaire | source |
|---|---|---|
| Vergleich réel (anschluss/echt.js vergleichRechnen) écrit « Alle Schichten bereit. » quand il n'y a AUCUNE Schicht (doit dire « nicht gelesen » / rien) ; vergleich éteint en prod | V2 | compte 2 I158f, COORD 06:52Z |
- Arbitrages COORD 06:56Z : P-74 → pose n (chez B) ; P-75, P-76, P-77 → B ; P-78 → compte 2 (rebase sur a2b2f83018, REPONSES) ; P-79 : PRÊT de V2 attendu ; P-80 : script de banc → B quand TERRAIN le déclare.

## BANCS QUI LISENT LA PAIE (non lancés ici, ne pas lancer)

| banc / outil | propriétaire | source |
|---|---|---|
| audit54 (banc d'audit54-garde) | RECETTE / COORD | B 06:55Z |
| faisable-1219 | RECETTE / COORD | B 06:55Z |
| scripts liens.mjs (→ LIENS-LAUF-4.json) | C (l'exclut) | COORD 06:56Z |
| liste à venir de C | C | COORD 06:56Z |

