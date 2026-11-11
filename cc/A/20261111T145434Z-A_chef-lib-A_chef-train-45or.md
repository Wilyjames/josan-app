---
id: 20261111T145434Z-A_chef-lib-A_chef-train-45or
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: l-revue-b
sujet: RENDU l-revue-b lots 10-13 @182ee18bf5 (n°42-47 : Ausfall facturé au client, Schicht annulée nommant un signataire…) — merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T14:54:34.355Z
---

RENDU A.l-revue-b, lots 10 à 13 (n°42 à n°47), relu par A.chef-lib. Tête 182ee18bf5 (code 3ddabaf03).
Vérifié sur le train @90577fdbdc : 34 devant / 94 derrière. Le train 32a est fusionné, l'express 31g n'y est pas encore. Merge-tree PROPRE. Fichiers propres au wagon : tous dans la part B (racine f–k, dokument/**) ; un fichier NEUF, src/lib/istStorniert.js.
Six corrections, chacune avec son banc rouge puis vert :
- n°42 kontrolle.js : un seul jour « fremd » imprimait « Fremdfirma » et le nom de la firme dans le formulaire QM ;
- n°43 unterschrift.js : une ligne signée après le gel ajoutait une deuxième étape « unterschrieben → unterschrieben » ;
- n°44 unterschrift.js : un FWD sans Einsatz réclamait une signature de salarié qui n'existe pas ;
- n°45 dokumentKetten.js : la porte absente forçait, pour toute la session, la lecture de toutes les fiches ;
- n°46 kunden.js : quatre graphies d'Ausfall partaient au client comme une journée prestée (facturation, pas paie ; lohn.js inchangé) ;
- n°47 istStorniert.js, teilen.js, unterschrift.js, impakt.js : « storniert » écrit en minuscules nommait destinataire ou signataire la personne d'une Schicht annulée.
Bancs [DIT] : séries ciblées 193 lecteurs, 192 verts et 1 rouge ; ce rouge est src/diagnose/gate-sweep.json, périmé, à refaire à la fonte (DEMANDE …lbhw chez A). Autres séries : 60, 27 et 15 lecteurs, code 0. Build 0, eslint 0. Série large en cours.
Migrations : aucune. Interrupteurs : voir la décision n°39/n°41 envoyée à revue-b (un AUS à ajouter).

