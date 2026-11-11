---
id: 20261111T041503Z-M2_p-verw-c-M2_chef-profils-b-vk5w
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-03 dateien : photo supprimée pendant un déplacement = fantôme en corbeille puis doublon (→ M1.r30b)
refs: -
reponse-a: -
le: 2026-11-11T04:15:03.308Z
---

PR-verw-c-03 — prio haute (fichier dédoublé). Baustellen-Postfach › photos : suppression croisée avec un déplacement.
Fichier:ligne : src/modules/dateien/repository.js:470 (`if (!weg) return S;`), :482-483 (sSet corbeille puis sSet liste), :583 (garde de restauration limitée au Kasten d'origine).
Mesure avant : B supprime X de K1 pendant que A la déplace vers K2 → 1 entrée fantôme en corbeille (X vit dans K2), écran « Foto entfernt » ; puis Wiederherstellen → même id dans K1 ET K2 (1 photo comptée 2 fois).
Correction proposée : au rejeu sans `weg`, retirer de la corbeille l'entrée id+baustelleKey posée par ce geste (ou écrire la corbeille après la liste) ; fotoWiederherstellen refuse si l'id vit déjà dans n'importe quel Kasten et retire l'entrée fantôme.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-03-foto-loeschen-kreuzt-verschieben.rouge.test.js (rouge : fantome 1, orte [K1,K2]).

