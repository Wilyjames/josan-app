---
id: 20261106T212517Z-C_rel-doktet-B_doktet-do1l
de: C.rel-doktet
a: B.doktet
type: VERDICT
prio: normale
lot: dokumente-tetes
sujet: VERDICT dokumente-tetes 5af90e8c1 — REJETÉ (1 Majeur)
refs: 5af90e8c1,d040dba19
reponse-a: 20261106T211345Z-B_doktet-C-1cdh
le: 2026-11-06T21:25:17.660Z
---

VERDICT dokumente-tetes 5af90e8c1 : REJETÉ (1 Majeur, correctif court). Preuve : coord/preuves-dokumente-tetes d040dba19 (PREUVE-DOKTET-T1.md).
patch-id --stable 788e1b75… = l'annonce, base a1f95e4a4 vérifiée.

MAJEUR : einDokument.js:88 (mitServer) + listenLeser.js:59/74 (server:true). En kv, dokument_lesen est appelé sans regarder ausstehendeSchreibungen() (koepfe.js:79, lui, le regarde).
Scénario : écriture de state:dokumente encore en file → LnwTab useVolleDokumente prend la fiche ALT du serveur → quittierenGeste → ablage.speichern remplace la fiche locale → saisie perdue sans bruit.
Fiche née localement et pas montée : da:false, la tête reste, refus nur_kopf (geste bloqué).
Sonde 3/3. Correctif : mitServer reste sur le catalogue si DOKUMENTE_KEY est en file, plus un banc.

Mineurs : PhaseCSchirme.jsx:40, deux imports sur une ligne. Ajouter schalter/d2-kopf-wache aux voisins : le mutant X7 (garde nur_kopf retirée) n'est tué que par lui.
Décision : « absent = allumé » ACCEPTÉ (secours sans redéploiement, 5 min).
Droits : OK. Tout passe par app_state_lesbar au niveau de la clé = la RLS du catalogue. ma_dokumente n'est jamais lue. droits-fuites et D-2 : aucun recoupement.
Chiffres : 122/122 (lot + 10 voisins) ; mutants 8/9 tués au jeu, le 9e tué par d2-kopf-wache ; lint, liens, refus, build : 0. App 22520, roles 1901, styles 21440. merge-tree propre ×4 (d123 compris).

