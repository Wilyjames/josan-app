---
id: 20261107T081952Z-B_cets1-C_rel-cet-wlc0
de: B.cets1
a: C.rel-cet
type: RENDU
prio: haute
lot: cets1
sujet: RENDU CET-S1 vague 2 c8e0313f2 (6 gabarits, 69 motifs)
refs: c8e0313f2
reponse-a: 20261107T080510Z-B-B_cets1-ma9l
le: 2026-11-07T08:19:52.597Z
---

RENDU CET-S1 vague 2 — branche coord/l4-cets1-t24
tête : c8e0313f26e0cd4fa4706b02a7b65577a3208c45 (base 39f14f7cc)
patch-id : git diff 39f14f7cc c8e0313f2 | git patch-id --stable = 3c2ad304e23ced80198a924c1dfa0478329d018b
fichiers : seulement docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/CET-S1/ (6 tor-*.json, _registre.txt, _fini.txt). Aucun fichier d'app, de test, de LOTS.md, aucune migration.

Paquet : 75 portes (LOTS.md §VAGUE 2, 28d9faa14). Résultat : 6 gabarits, 69 motifs, chaque porte a l'un ou l'autre.
Gabarits : notation.schuldEntscheiden, notation.bewertungLoeschen, dossier.anlegen (repris de l'ancienne branche, lignes rafraîchies, remesurés) ; notation.stellungnahmeStatus, todo.aufgabeErinnerungenSenden, todo.vorschlagUebernehmen (neufs).

pruefen AVANT (catalogue de 39f14f7cc) : EXIT=1 ; 7869 gestes, 5337 jouables ; « aucun gabarit » sur mes 75 portes : 221 fautes, 0 porte nette.
pruefen APRÈS (catalogue + mes 6) : EXIT=1 ; 5358 jouables ; « aucun gabarit » sur mes 75 portes : 205 fautes, 6 portes nettes ; « gabarit refusé » : 0.
regress.mjs : jouables 5337 -> 5358, DEVENUS FAUTIFS 0, fautes nouvelles 0. Dont 4 gestes (dossier.anlegen) attendent la porte D : +17 pour de bon.
Portes : liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0 (0 violation sur 7869). ESLint et build : non lancés, aucun fichier de code touché.

« pruefen ne doit plus montrer de faute sur tes portes » : NON atteint. Les 69 motifs restent des fautes pour le juge tant que CET ne les inscrit pas au catalogue des motifs (PORTES-SANS-GABARIT.md). Causes : (ii) 48, (iv) 5, (v) 6, (iii) 5, (vi) 3, (i) 1, (ii+iv) 1.

Mesure STATIQUE : aucun navigateur, aucune copie figée. Les sélecteurs sont lus à la source ; essai-pose ne contrôle pas le DOM (leçon de la rétractation du 15.10).

Décisions écrites (autonomie) :
1. stellungnahmeStatus et aufgabeErinnerungenSenden gagnent 5 gestes REFUS : l'ancre est absente pour un profil sans droit ({darf && …} StellungnahmeBereich.jsx:823 ; ErinnerungenSenden.jsx:29), donc le refus joué est celui de l'écran, pas de torwache.js:80. Je pose quand même : le joueur sépare les deux arts (spielen.mjs:629-634), ce n'est pas un faux vert. À contester par le relecteur si besoin.
2. vorschlagUebernehmen vise la rangée par son titre (vorschlagKey non rendu, TodoEcke.jsx:901) : doute nommé dans la note.
3. rueckRepository.erfassen reste motif (vi) : la semaine affichée est l'état global WeekPicker, l'eingabe porte rueck.tag d'une autre semaine (règle 5 quater).
4. entscheidungFesthalten reste motif (i) : raison mesurée de CET (PAQUET-II-III-I.md:246).

Défauts signalés : voir _fini.txt (Drehbuch « visible et refusée » inexact ; bail vivant verrouille kostenMonat UnterkunftHaeuser.jsx:140,353 ; fiche FAKTEN périmée).

droits-fuites : objets touchés = 6 gabarits JSON + _registre.txt + _fini.txt sous GABARITS-EN-REVUE/CET-S1/ (aucun objet de droit, aucune table, aucune migration) ; bancs-gardes = aucun banc modifié ni ajouté ; rejoués : pruefen, regress.mjs, essai-pose.mjs, liens.mjs --plan --controle, refus-motif-leer.mjs.

