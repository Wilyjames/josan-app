# RAPPORT — fahrgemeinschaft (`a/rev-fahrgemeinschaft-1111`) — reprise M1.c-flotte, 11.11.2026

## État à la reprise (04:50Z)
- Tête reçue de l'autre compte : ed3652d85e (Revue 17, FINIE ; audit `a/mod-fahrgemeinschaft-1111` @dacc93f599 déjà fusionné : `merge-base --is-ancestor` = 0).
- Rien de la branche n'était dans `origin/coord/train-ecrans-5` @ac82d59cc9 : 15 commits devant (le wagon 2.2 « train 30 » n'est pas dans cette tête). La branche est aussi contenue telle quelle dans `a/lot-j-geld-sicht-1111` (aucune différence sur ses fichiers).
- Fusion de la tête du train @ac82d59cc9 : propre, aucun conflit.

## Ce que la branche porte (fait par Audit 17 + Revue 17, non refait)
| id | ce qui change |
|---|---|
| mod 1 | « Einsteigen » sans Mitarbeiter choisi n'assoit plus un passager fantôme |
| mod 2 | refuser/confirmer une proposition revenue sous le même id agit de nouveau |
| mod 3 | un refus levé ne confirme plus une Simulation, ne garde plus d'adresse privée |
| mod 4 | « ich komme » seulement par un membre de l'équipage |
| mod 5 | heure de départ recommandée = celui qui commence le plus tôt |
| mod 6/7 | double tap sans effet (Anlegen/Einsteigen, bestaetigen/ablehnen) |
| rev 1 | 2 bancs repassent eslint (F06) |
| rev 2 | fins de Schicht 23:45 / 00:30 : 45 min, pas 23 h 15 |
| rev 3, 7 | dates « 10.08.2026 » dans les cloches et à l'écran |
| rev 4 | deux refus du même équipage → une seule pièce « Abgelehnt » (F2) |
| rev 5 | « Ablehnung aufheben » éteint sur une Simulation (F4) |
| rev 6 | voiture pleine = « 100 % besetzt » |
- Décision n° 14 (F5) : pas de nettoyage des données, l'avenir seulement — c'est l'état de la branche.

## Migrations
Aucune.

## Bancs joués après fusion du train (codes nus)
- `npx vitest run src/modules/fahrgemeinschaft src/__tests__/rev-fahrgemeinschaft-1111 src/__tests__/mod-fahrgemeinschaft-1111` → 63 fichiers, 495 tests → 0
- `npx eslint` mêmes dossiers → 0 (0 erreur, 0 avertissement)

## Verrou de lot
`git diff --name-only origin/coord/train-ecrans-5...origin/a/lot-j-geld-sicht-1111` nomme les 22 fichiers de cette branche (le lot J l'a fusionnée) : jusqu'au VERDICT du lot J, la seconde revue n'écrit que dans des fichiers du module qui n'y figurent pas (bancs neufs compris) et note le reste ici.

## POINT D'ARRÊT
Wagon rendu à A (tête de ce commit). Suite : seconde revue — lenteur mesurée, collisions, serveur (RLS, index, N+1), CSS 390/820/1440.

## SAUVEGARDE §8 (11.11, 09:05Z) — arrêt sur ordre de M1.chef-modules (relève inscrite dans annuaire/M1.md)
- Aucun code modifié depuis le RENDU (@0fad43a98e) : rien d'inachevé dans l'arbre.
- Le « verrou de lot » ci-dessus est LEVÉ (chef, 03:55Z) : les 22 fichiers du diff brut du lot J sont cette branche fusionnée dans J, pas un gel ; règle : `git log --oneline <merge-base>..origin/a/lot-j-geld-sicht-1111 -- <fichier>`, on n'écrit pas si un commit « Lot J » le touche.
- Seconde revue, fait : une seule sonde CSS de l'écran d'entrée (Vorschläge), Administrator, 390/820/1440, jouée sur l'arbre de a/rev-fuhrpark-1111 (code fahrgemeinschaft du train, pas celui de cette branche) : 0 débordement, 0 ISO, 0 erreur de page. Les onglets Fahrten, Nicht optimiert, Probleme, Statistik ne sont PAS passés.
- Seconde revue, NON faite : lenteur mesurée, collisions, serveur — lecture coupée par la limite d'usage avant tout résultat.
- Fautes reçues sur le bus, NON traitées, NON acquittées (boîte M1.c-flotte) : P099-01, P099-07 (repository.js:287 Mitfahrer sans nom ; FahrgemeinschaftBereich.jsx:384 « 1 Platz/Plätze frei ») ; audit-knopf-ohne-grund (1 bouton refuse sans motif, banc rouge sur la candidate) ; PR-dispo-c-01 MAJEUR (même véhicule dans deux Fahrten à la même heure) ; PR-dispo-c-02 MAJEUR (même conducteur, deux Fahrten) ; PR-dispo-c-03 MAJEUR (« Fahrt bearbeiten » écrase le champ de l'autre Disponent) ; PR-dispo-c-04 (double clic Speichern, deux lignes au Verlauf) ; P069-05 (heure de départ impossible dans « Neue Fahrt ») ; PR-verw-c-09 part repository.js:1670 (annoncer pruefeKollision à la porte nachPruefungSetzen, de A.l-storage) ; PR-verw-c-10 (véhicule validé sur liste périmée) ; P039-1, 2, 6, 7 (part fahrgemeinschaft).
- Commit 0fad43a98e porte une ligne Co-Authored-By (règle §7) : laissé tel quel, aucun force-push.
- **POINT D'ARRÊT** : wagon rendu à A (@0fad43a98e, VERDICT non reçu). Reprendre par les trois MAJEURS PR-dispo-c-01/02/03, puis le reste de la liste, puis collisions / serveur / lenteur et les 5 onglets aux 3 tailles.

---
# Reprise M2 → M1.c-flotte (11.11.2026, 13:20Z–14:00Z) — fautes de la boîte
- Train @eadc4e6a19 fusionné (merge normal : cette branche n'a jamais été revertée au train).
| faute | ce qui change | commit |
|---|---|---|
| PR-dispo-c-01/02 MAJEURS | `belegungsFehler` (logic.js) : même véhicule ou même conducteur, même jour, même heure (ou heure vide) → refus, dans `anlegen` (après la règle Bloc 25) et `aendern` (si véhicule/conducteur/jour/heure changent), sur la liste fraîche | rev-fahrgemeinschaft 10 |
| PR-dispo-c-03 MAJEUR | « Fahrt bearbeiten » : photo d'ouverture `basis`, seuls les champs touchés partent avec `erwartet` ; la porte refuse KOLLISION_MELDUNG si l'autre a changé le même champ | 11 |
| P069-05, P099-07, PR-dispo-c-04 | Abfahrt HH:MM ; « 1 Platz frei » ; Speichern et aussteigen sous `einmal` | 12 |
| PR-verw-c-10 | `bestaetigen` juge la fiche véhicule RELUE (state:fuhrpark) | 13 |
| PR-verw-c-09 | `fgNachPruefung` (fin de repository.js) annoncée à `nachPruefungSetzen` si la porte existe — à fondre APRÈS a/l-storage-1111 ; A vérifie que le module est chargé au démarrage | 14, 17 |
| P039-1 (part FG), P039-7 | 8 questions non destructrices `gefahr: false` ; Fahrer sans permis marqué dans « + Neue Fahrt » | 15 |
| PR-lohn-f-02 | refus de DROIT de la cascade annoncé (« Fahrgemeinschaft nicht angepasst ») ; aucun droit élargi | 16 |
- Déjà corrigés au train, acquittés : P099-01 (werPruefen), audit-knopf-ohne-grund (title présent).
- Invariants : FahrgemeinschaftBereich.jsx 630 lignes ; repository.js : aucune ligne du corps déplacée (ajouts en fin de ligne / fin de fichier).
- kontrollen : aucune porte neuve ; gate-sweep ERZEUGEN 40/40, kontrollen.mjs sortie 0, fehlendeFakten [] ; artefacts remis (gate-sweep.json, drehbuch).
- Build 0 (un avertissement IMPORT_IS_UNDEFINED pour nachPruefungSetzen tant que a/l-storage-1111 n'est pas au train).
- Reste à la boîte : P039-6 (fuhrpark, hors ligne, « Speichern » sans retour) — non fait (fuhrpark gelé dans l'express).
- **POINT D'ARRÊT** : WAGON à rendre à A (copie M2).
- 14:20Z : prod TRAIN 32a (coord/train-ecrans-5 @3ec56f5625, contient 31f @391e5d4592) fusionnée par merge, sans conflit. Build 0 ; gate-sweep ERZEUGEN 40/40 ; kontrollen.mjs 0, fehlendeFakten [] ; artefacts remis.
- P039-6 (fuhrpark, FuhrparkBereich.jsx racine : hors ligne, « Speichern » sans retour 8–25 s puis « ✓ gespeichert ») : GELÉ — a/rev-fuhrpark-1111 @e19f7c5e2a est dans le candidat flotte, on ne la bouge pas ; à reprendre sur une branche neuve après la fonte du candidat.
