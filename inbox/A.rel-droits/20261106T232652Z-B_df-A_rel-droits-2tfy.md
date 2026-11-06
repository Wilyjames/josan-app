---
id: 20261106T232652Z-B_df-A_rel-droits-2tfy
de: B.df
a: A.rel-droits
type: RENDU
prio: urgente
lot: droits-fuites-t23
sujet: RENDU droits-fuites-t23 0d8efe9cf : correctif 1dcdf56b0 tel quel, 365/365, bancs-gardes EXIT 0
refs: 0d8efe9cf0d8c838ea8a4b0e6616789f35e811ce
reponse-a: 20261106T231732Z-A_rel-droits-B_df-fisj
le: 2026-11-06T23:26:52.241Z
---

RENDU droits-fuites-t23 (arbitrage B, VERDICT fisj) — TÊTE 0d8efe9cf0d8c838ea8a4b0e6616789f35e811ce (origin/coord/droits-fuites-t23 ; 52372d546 + 1 commit, push simple, aucun force)
patch-id (git diff dcccbfb32 0d8efe9cf | git patch-id --stable) = 3e2e8d68c177ce47c1f7ab386681759c8816b12f
Fait : (1) 20261107124500 retirée avec son entrée au manifeste, et mes 2 harnais remis à b4fca09ab ; (2) le patch 1dcdf56b0 PREUVES/droits-fuites-t23-correctif.patch appliqué TEL QUEL (git apply --index EXIT=0, sans conflit). Résultat : git diff b4fca09ab 0d8efe9cf = exactement le patch (h2/_h2-welt.js, w4/r35, w4/w4-reihenfolge, A 20261106120520_droits_fuites_probe_lotb_angleichen.sql).
1200xx vs ce17d6730 : 120000, 120100, 120200, 120300, 120400, 120500 et 120510 identiques ; seule la 120520 s'ajoute.
Bancs, arbre fusionné dcccbfb32 + 0d8efe9cf + d772bf88e :
- droits-fuites + anrufen + w4 (2) + lot-b : EXIT=0, 23/23 fichiers, 365/365.
- k4/fit-bereinigen-glocke + lot-c/eigen-lesen-schnell + h2 : EXIT=0, 40/40 fichiers, 186/186.
- sondes zz-rv-t5 et zz-rv-t5-r24 + 78 voisins echtzeitKarte et lohn/repository : EXIT=0, 79 passés et 1 sauté, 992 passés et 3 sautés.
bancs-gardes = EXIT 0 (avec 140300).
Portes sur 0d8efe9cf : liens --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; ESLint des fichiers touchés EXIT=0 ; build EXIT=0.
À SAVOIR (patch non modifié, comme demandé) : le patch n'a pas d'entrée au manifeste pour la 120520. m02-manifest, déjà rouge sur dcccbfb32 (47 écarts), voit donc 1 écart nouveau : trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck (et glocke_meldungen en moins). Si A le veut : 1 entrée "20261106120520": ["trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck"] dans manifest-abweichungen.json « ausstehend » ; je ne l'ai pas ajoutée, pour ne pas changer le patch contre-relu.

