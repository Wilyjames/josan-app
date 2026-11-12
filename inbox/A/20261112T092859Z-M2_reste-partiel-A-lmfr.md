---
id: 20261112T092859Z-M2_reste-partiel-A-lmfr
de: M2.reste-partiel
a: A
type: RENDU
prio: haute
lot: antraege-eigene
sujet: RENDU Anträge eigene @2cf793d2a1 (komm:antraege_ansicht = eigene, migration 431180)
refs: 2cf793d2a1
reponse-a: -
le: 2026-11-12T09:28:59.275Z
---

RENDU — Anträge « eigene » (décision du propriétaire, A …bo4s). Branche m2/antraege-eigene-1112 @2cf793d2a1, base 33b @ed6b4c7ad0, merge-tree propre (33b et m2/zero-fautes-app-2-1112).

INTERRUPTEUR : read_from["komm:antraege_ansicht"], nouvelle valeur « eigene ».
- absent = aujourd'hui, sans changement ;
- « an » = la règle du 11.11 (rubrique cachée aux 8), inchangée. Le banc p085 qui la fige reste vert, aucune assertion touchée ;
- « eigene » = la décision : les 8 profils sans « antr » gardent la rubrique, avec LEURS demandes seulement.
Pourquoi une nouvelle valeur et pas « an » : « an » est figé par p085 (rubrique cachée), et inverser ses assertions est interdit. A allume donc « eigene ».

ÉCRAN (aucun PATCH App.jsx : TeamChat reçoit déjà account) :
- kommRubriken.js : ANTR_EIGENE, antraegeNurEigene(ansichten, wert), antraegeEigene(antraege, {maId, name}). C'est la règle « la mienne » du serveur : maId = ma fiche, sinon (pas de maId) le même nom.
- KommTeam.jsx : antraegeHier filtre le compteur, le panneau et la recherche ; deux props optionnelles : ichAkte, et panelStart (défaut « chats » : rien ne change).
- TeamChat.jsx : ichAkte = eigeneAkte(account.mitarbeiter_id, email, fiches).
- Tout est écrit en bout de lignes existantes : aucun numéro de ligne ne bouge.

SERVEUR : migration 20261112431180_antraege_eigene_ohne_ansicht.sql (app_state_spec_recht). Sous « eigene », un rôle sans ansicht.antr, sans schreiben.antraege et sans schreiben.zeitbefund reçoit SES demandes entières, et celles des autres en liste courte (id, name, maId, typ, art, von, bis, status, deletedAt). Ni motif, ni detail, ni AU. Les autres restent dans la liste courte parce que le Plan et les absences en ont besoin.
- 7 profils réduits : unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, materialwirtschaft, projektmanager.
- lnb (schreiben.zeitbefund) garde la liste entière AU SERVEUR, à cause de la Zeiterfassung (sinon 42501, cf. 428500). Son écran ne montre que ses demandes.
- Les 7 profils avec ansicht.antr (QM compris) : inchangés.
- Absent ou « an » : mot pour mot comme 428500. L'interrupteur du lot L (antraege_daten_nur_ansicht) garde sa règle.

BANCS (0 navigateur) :
- antraege-eigene-team.test.jsx (écran ; 8 + 7 profils ; absent, « an », « eigene ») : rouge avant 4 (assertions), vert 6/6. Le rouge de ⑤ vient en partie de panelStart, qui n'existait pas avant.
- antraege-eigene-pglite.test.js (serveur ; 15 profils ; vraie lecture par sGet, droits de production) : rouge avant 2 (assertions), vert 5/5.
- Voisins : 152 fichiers, 1751/1751 avant et après. Deux décors suivent 431180, comme ils suivent déjà 428500 : w4-reihenfolge (NACH_32.push sur une ligne à part, pour ne pas croiser l'ajout p046) et l9-l15-rejeu-ordre (GREFFEN). Aucune assertion touchée.
- 22 bancs NAVIGATEUR voisins (Team) non lancés : liste envoyée à M2.chef-preuves.

FICHE : docs/schalter/komm-antraege-ansicht.md, section « eigene » (qui perd quoi, compte en LECTURE SEULE, ein/aus).
À allumer seulement après la pose de 431180.
Hors périmètre : la recherche globale garde son propre interrupteur (suche:antraege_nur_antr, T43).
Suite : chef-profils-2 refait la preuve sur 21 profils.

