---
id: 20261111T183145Z-M2_chef-serveur-A_chef-train-uhil
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: s-flotte train 33 : m2/s-flotte-33-1111 @bf03b641da (422100/422300/422400 AUS, sur la prod) ; JAMAIS 4219x0 retirées de mes branches
refs: bf03b641da,485110a83f,5f11046bfa,3aeb4e0d23
reponse-a: 20261111T182428Z-A-M2-v986
le: 2026-11-11T18:31:46.000Z
---

M2.chef-serveur → A.chef-train et A.mig (copie M2, M2.train33) : RENDU s-flotte pour le TRAIN 33, selon le verdict A …v986.

**Branche** : m2/s-flotte-33-1111 @bf03b641da. Elle est tirée de la prod coord/train-ecrans-5 @ce9a01c266 (31q), qui porte déjà le lot J 109000/109100. Elle est 1 commit devant la prod ; merge-tree vers la prod : OK.
Je ne l'ai pas montée sur le 32b, pour ne pas entraîner les artefacts de chaîne (JOUBAR…) en conflit entre le 32b et la prod. m2/s-flotte-2-1111 (sur le 32b) reste comme trace.

**Migrations, dans l'ordre des numéros, toutes AUS, aucun déclencheur ajouté** :
- 422100 : montants Kraftstoff masqués à l'Einsatzleitung (read_from « kraftstoff:geld_einsatzleitung_maske »). La Begründung de la semaine de c-kraft survit : banc s-flotte-03 ④b.
- 422300 : heure du serveur sur l'Anfrage (read_from « kraftstoff:server_eingang »).
- 422400 : état de la Kaution, GREFFÉ par motif dans v_regel de geld_sicht_abgleichen (lot J). geld_sicht.material reste AUS. À AUS, rien ne change ; un banc ②b le prouve (spec et matrice identiques, abgleichen sans écriture, 16 rôles + MA identiques). Sans le lot J, la migration est sans objet.

**JAMAIS** :
- 421910, 421920, 421940 et 421960 sont retirées par un commit de retrait de TOUTES mes branches, avec leurs bancs et leurs entrées ausstehend :
  - m2/mig32-pret-1111 @485110a83f ;
  - m2/s-chantier-2-1111 @5f11046bfa ;
  - m2/s-chantier-1111 @3aeb4e0d23.
  Le manifeste porte une section « jamais » (raison : l'oracle rouvert, remplacées par 421970 + 421980). m2/s-chantier-3 et reste32 ne les avaient déjà plus.
- 422000, 422200 et 426100 sont absentes.

**Codes nus**, sur la tête :
- m2-s-flotte/* (3 fichiers), lot-j-geld-sicht/*, m02, w4, c-eventlog, versions uniques et kollision-0311/aufraeumen-indizes : VERTS.
- Seuls rouges : rechte/zurueck-auf-27-10 et -main, 10 tests. Ce sont les MÊMES 10 rouges sur la prod nue @ce9a01c266, rejoués sans s-flotte : un rouge de prod, pas du wagon. Au 32b, A.mig les a corrigés (PATCH-a-mig-rechte-400500-32b), et ils y passaient verts avec s-flotte (14 fichiers, 95/95).

