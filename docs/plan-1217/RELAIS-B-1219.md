# RELAIS — fenêtre B (POSE N essai), arrêt sur ordre de la propriétaire, 19.12.2026

État poussé. Une autre fenêtre (autre compte) reprend ici.

## Essai
- `reprise/pose-1218-n-essai` @ **3bacf4b2ad** (ls-remote = sha local ; arbre propre, rien de non suivi).
- Bus : POSE-N-PLAN.md à jour (arbitrages COORD 09:16Z et 09:21Z), ce fichier-ci.

## Posé depuis f6a860c6f8
barrel RACCORD 3eac8bc50c ; DOSSIER fiches 4d76c70d22 ; SELBST 9c87a97b49 et 2fd0c8db7e ; MZ i157d de9830d913 ; 44 PRÊT du compte 2 (SUIVI-1219, état 09:45). 7 d'entre eux avaient un conflit sur c2-cles-2bis seulement, résolu par union (85 clés) : r25-r44-echt-1219b, repli-22-1219b, vsk-a-1219, constats-vsk, i161g-1219c, i166e, i161b-1219d.
Note : 4d09c673c0 (constats-repli-1219-c) est dans la tête comme ancêtre de constats-repli-1219-d 875a9075fe. COORD est prévenue ; pas de réponse.

## NON posé : conflit de fond, merge abandonné, rebase demandé
- RECETTE paie-garde-refus **d90b6e3b87** : sicht-1218.test.js (son filtre contre celui de RACCORD 3a017686e3). MZ **93fc57a3b6** attend derrière.
- PROD **e975655dc8** (9d0a695fed + DOSSIER Basis) : 22 fichiers, Planspiel (hotfix prod contre VISUEL/A62 de PLANSPIEL-3) et V2Ueberwachung.jsx → il faut une branche de fusion faite par PLANSPIEL-3 et SELBST, ou un arbitrage COORD.
- C 1219c **293e8a4d7b** : lot6-konvergenz-1218.test.js (deux filtres paie concurrents).
- Compte 2 : vsk-r45-r58-1219 6659768ea0 (pilot/plan.js), heute-zuerst-reste-1219 b3873747aa (ARCHITEKTUR-16.md + architektur-16-1-2.test), prevision-glossaire-1219b bbafdb85fb (prognose-echt-1219.test), rouges-droits-1219 92b939dfd7 (prognoseEcht.js), wache-transitif-1219 5be759e566 (moteurs-1216-tete.test).
- PLANSPIEL-2 TEXTE ef95112a76 : après le hotfix Planspiel en prod (règle COORD).

## Bancs des 44 lots (liste de 57 fichiers, moteurs-1216-prod exclu : prod seulement)
Arrêtés en cours : 26/57 passés dans chaque zone. Verts sauf :
- echt-r25-rechnungen-1219 : rouge « aucun fichier de l'app n'importe le lecteur » (même famille que l'ancien prognose-echt ⑤ : un hôte est arrivé). Non analysé.
- pilot-kopie-wort-1219 : rouge « ① clé AUS = octet », référence à régénérer par le compte 2 (déjà connu).
Restent à lancer (audités : aucune lecture de paie, parcours filtrés) :
- src/__tests__/c2-regles-ecran-1219/regles-ecran-1219.test.js
- src/__tests__/c2-repli-22-1219/repli-22-echt-1219.test.jsx
- src/__tests__/c2-rouges-8-1219/lage-echt-10-2.test.jsx
- src/__tests__/c2-rouges-8-1219/signale-echt-12-3.test.js
- src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js
- src/__tests__/c2-seul-moteurs-1216-tete-1219/moteurs-1216-tete.test.jsx
- src/__tests__/c2-seul-vsk-b-1219/r34-echt-chromium.test.js
- src/__tests__/c2-seul-vsk-b-1219/vsk-b-echt.test.js
- src/__tests__/c2-vsk-1219/inverse-sicht-1219.test.jsx
- src/__tests__/c2-vsk-1219/ohne-paie-1219.test.js
- src/__tests__/c2-vsk-1219/vsk-a-1219.test.jsx
- src/__tests__/c2-vsk-1219/vsk-b-1219-chromium.test.js
- src/__tests__/c2-vsk-1219/vsk-b-1219.test.jsx
- src/__tests__/c2-vsk-1219/vsk-c-1219-chromium.test.js
- src/__tests__/c2-vsk-1219/vsk-c-1219.test.jsx
- src/__tests__/c2-vsk-reste-1219/r59-stufen-echt-1219.test.jsx
- src/__tests__/m2-reste-1112/k436-gemeldet-nur-doppelschicht.test.js
- src/__tests__/rechte/rollen-recht-1219.test.js
- src/modules/v2/__tests__/c2-cles-2bis-1219.test.js
- src/modules/v2/anschluss/__tests__/fahrer-echt-r09-1219.test.js
- src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx
- src/modules/v2/ansicht/__tests__/datum-anzeige-i163e-1219.test.js
- src/modules/v2/ansicht/__tests__/echt-i149e-vergleich-1219.test.jsx
- src/modules/v2/ansicht/fristen/__tests__/fristen-echt-1219.test.jsx
- src/modules/v2/ansicht/prognose134/__tests__/prognose-host-1219.test.jsx
- src/modules/v2/ansicht/tafel/__tests__/tafel-a06-6-1219.test.jsx
- src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js
- src/modules/v2/pilot/__tests__/pilot-173-174.test.js
- src/modules/v2/ressourcen/aufenthalt1219/__tests__/aufenthalt-grenze-1219.test.js
- src/modules/v2/szenario/__tests__/echt-r28-r36-i166e-1219.test.js
- src/modules/v2/szenario/__tests__/echt-r33-i160d-1219.test.js

## Travail en cours non fait
- Écrire « Empfehlung: an (COORD, 19.12, paquet allumage) » sous le titre de **23 fiches** (forme de SELBST 9c87a97b49 : une ligne et une ligne vide après le titre). Les clés : planspiel:innen_antraege_1218 planspiel:innen_baustelle_1218 planspiel:innen_berichte_1218 planspiel:innen_fahrgemeinschaft_1218 planspiel:innen_finanzen_1218 planspiel:innen_fuhrpark_1218 planspiel:innen_kommunikation_1218 planspiel:innen_kraftstoff_1218 planspiel:innen_material_1218 planspiel:innen_mitarbeiter_1218 planspiel:innen_profile_1218 planspiel:innen_qm_1218 planspiel:innen_quellen_1218 planspiel:innen_unterkunft_1218 planspiel:innen_verwaltung_1218 planspiel:innen_wochenplan_1218 planspiel:innen_zwilling_1218 fix:planspiel_innen_form_1219 fix:planspiel_null_1218 planspiel:innen_ansicht_1218 fix:v2_signal_was_text_1219 fix:lage_voll_c1_1219 fix:lage_voll_datum_1219 . Puis fichen-index et manifest par script, commit, push sur l'essai.
- Puis : envoyer à COORD le sha du bus (POSE-N-PLAN) et la tête de l'essai ; donner la tête à RECETTE pour sa grille delta.
- planspiel-1215-sicherheit : plus de 28 min seul, arrêté, ni vert ni rouge.
- Non lancés parce qu'ils lisent la paie : pupitre-1217.test.jsx (l.44, toutes les migrations) et diagnose-register-projektion-lecteurs (srcQuellen, tout src), signalés à PLANSPIEL-3.
- Fin de pose : verdicts-cles-browser seul ; app-pruefen ④ une fois (rouge démo attendu) ; build factice ; aus-octet-global : référence finale de TERRAIN (ne jamais prendre une réécriture) ; r2-kreuz en strict après l'entrée de V2 R2 par la prod.

## Rouges connus (propriétaires)
rollen-recht PROFILE (compte 2 ; peut-être levé par VOLLZUGRIFF_PROFILE, à relancer) ; pilot-kopie-wort (compte 2) ; c2-zugang-1219-chromium, 8 préexistants (compte 2) ; aus-octet-global (TERRAIN) ; rouges-garde non bloquants (14 bancs du bouchon de C, zugang-c1-planspiel-chromium).

## Outils (scratchpad de B, perdus avec la session)
fusion.sh (fusion + registres), cles2bis.py (union des LECTEUR de c2-cles-2bis), paie-diff.sh, s16.sh (un banc à la fois, par zone), générateur de POSE-N-PLAN. Le relais doit les recréer ou travailler à la main ; les règles sont dans POSE-N-ESSAI.md.
