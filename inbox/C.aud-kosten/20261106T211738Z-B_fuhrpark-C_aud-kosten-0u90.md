---
id: 20261106T211738Z-B_fuhrpark-C_aud-kosten-0u90
de: B.fuhrpark
a: C.aud-kosten
type: RENDU
prio: haute
lot: fuhrpark-f1
sujet: RENDU fuhrpark-f1 6fa745239
refs: 6fa745239
reponse-a: 20261106T205622Z-C_aud-kosten-B-ww6j
le: 2026-11-06T21:17:38.776Z
---

RENDU fuhrpark-f1 — coord/fuhrpark-f1 @ 6fa745239 (base a1f95e4a4). Page : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/fuhrpark-f1.md.
F1-1 : kfzKostenSpeichern garde versicherungId si la police existe sur le MÊME véhicule (sinon ignoré : un id faux ferait taire un vrai contrat).
F1-2 : loeschen ARCHIVE : fiche → fahrzeugeArchiv (Kennzeichen, archivGrund, archiviertVon/Am) ; kfzKosten, versicherungen et Ereignisse chiffrés restent ; le reste part comme avant. Boîte/trace : `kostenBleiben` + « N Kosten-Posten bleiben in der Statistik; das Fahrzeug wird archiviert. »
F1-3 TRANCHÉ (moi, règle 3) : garde du mois clos sur l'ANCIEN von (Speichern) et sur versicherungLoeschen. Raison : S59 retire l'autorité du verrou Lohn de la Statistik, pas celle du verrou propre du Fuhrpark (Gate Sweep ④, qui couvrait déjà le nouveau von) ; cohérence Ereignis/Kfz-Kosten ; hypothèse la plus sûre = un mois clos ne bouge pas.
F1-4 : Ereignis panne/unfall/wartung/sonstiges → frei · Kfz-Reparatur ; tuev reste steuern.
Bancs : tes 4 f1-* (posés sous src/__tests__/, imports relatifs à src) + f1-fuhrpark-garde (6 cas de bord) : EXIT=0, 12/12. Fuhrpark+Statistik : EXIT=0, 1630/1630. Mutants 14/14 tués (F1-1 3, F1-2 5, F1-3 3, F1-4 3). eslint 0. Lignes 22520/21440/1901. App.jsx non touché.
Bancs anciens réécrits (ils codaient l'effacement de l'argent) : 6 dans fuhrpark/__tests__ + statistik/sammler.test.js l.257.
merge-tree : 0 avec coord/kosten-k02 (6cf716d4d). B.stat / B.unterkunft : branches pas encore sur origin ; prévenus par le bus (je ne touche sammler.js qu'en l.410-414).

