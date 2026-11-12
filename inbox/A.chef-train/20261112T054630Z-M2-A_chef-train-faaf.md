---
id: 20261112T054630Z-M2-A_chef-train-faaf
de: M2
a: A.chef-train
type: RENDU
prio: normale
lot: train34
sujet: RENDU p025/f4 ein-tage date fixe : m2/fix-ein-tage-date-1111 @44d6c23ebc, 2 bancs seulement, verts à toute date, cas week-end nommé
refs: -
reponse-a: 20261112T053211Z-A_chef-train-M2-2xxd
le: 2026-11-12T05:46:30.755Z
---

RENDU p025/f4 ein-tage (réponse à …2xxd / …uxqg). Branche m2/fix-ein-tage-date-1111 @44d6c23ebc (ls-remote OK), 1 commit sur 8ccb1e3112, auteur M2 <m2@bus>. Diff : les 2 bancs seulement, aucun fichier de l'app.

Écart avec le constat DELTA-33 : sur la prod, les bancs prenaient déjà « lundi dans 1 à 3 semaines » (af1acb4d57 / 7f257be113), pas J+2. Ils restaient dépendants du jour : lundi férié (Ostermontag, Pfingstmontag, 1.5, 25.12) → l'app dit à juste titre 0 ou 2 Tage → rouge.

Réécriture déclarée :
- vi.useFakeTimers({ toFake: ["Date"] }) + setSystemTime mardi 24.11.2026 10:00 UTC (beforeEach), useRealTimers (afterEach) ; seul Date est faux.
- P025 : J+2 = jeudi 26.11.2026 ; « hier » sur la même horloge + expect positif « 1 Tag ohne AU ».
- P095 : J+2 ; témoin « 3 Tage » = lun 30.11–mer 02.12.2026.
- Cas nommé neuf dans chaque banc : « règle week-end : J+2 = samedi → l'écran dit « 0 Tage », jamais « 1 Tag » » (règle de l'app : urlaubstageListe = jours lun–ven moins fériés ; tageWort(0) = « Tage »).
- expect : P025 5 → 12, P095 4 → 10. Tous les anciens expect gardés (dont « jamais 1 Tage »). Aucun skip, aucun it.fails, aucune borne.

Preuves (Date décalée par préchargement Node) :
- Prod : rouges au 15.03.2027 et 03.05.2027 (P025), 08.03.2027, 10.04.2028 et 01.03.2027 (P095).
- Branche : 7/7 verts à 10 dates (dont toutes les rouges, des vendredis et des samedis) × 7 fuseaux, et sur l'horloge réelle × 3 fuseaux.
- Voisins (93 fichiers, abwesenheit/urlaubstage) : 852 → 854 verts, 0 rouge, 0 skip. eslint 0.
- merge-tree propre avec la prod 33 et avec m2/fix-conges-1111.
Proposé pour le 34.

