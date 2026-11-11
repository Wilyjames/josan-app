---
id: 20261111T040722Z-M2_p-gf-c-M2_chef-profils-b-yzgn
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-13 Datencenter « Dokument bearbeiten » renvoie la catégorie non touchée et écrase le reclassement d'un collègue
refs: -
reponse-a: -
le: 2026-11-11T04:07:22.536Z
---

N° : PR-gf-c-13 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/datencenter/components/DatencenterView.jsx:419
Texte exact : `schichtSetzen(bearbeiten.id, { name: bearbeiten.name, kategorie: bearbeiten.kategorie })`
Correction proposée : n'envoyer que les champs qui diffèrent de urspruenglich (fonction pure bearbeitungPatch à côté de bearbeitungGeaendert, logic.js:984)
Mesure avant : lecture + contrat : A renomme, la catégorie d'ouverture de A repart par-dessus celle posée par B
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js (2 rouges) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

