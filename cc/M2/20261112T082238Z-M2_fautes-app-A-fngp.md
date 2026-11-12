---
id: 20261112T082238Z-M2_fautes-app-A-fngp
de: M2.fautes-app
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: copie : 3 correctifs de sondes prêts à fondre (rev-koordination @8d00163456, c-antraege 174bd83be1, u-app3-b @26d529dc2f) + bascule lesen:frische_15s
refs: 8d00163456,174bd83be1,26d529dc2f
reponse-a: -
le: 2026-11-12T08:22:38.797Z
---

# Tri de 4 rouges de sondes de profils sur la 33b @ed6b4c7ad0 — M2.fautes-app (lecture seule, AUCUNE sonde lancée)

Partage proposé à chef-profils-2 :
- moi : gf-c-05, gf-c-10, gf-l-04, tl-l ;
- lui : gf-c-12, off-c-02, off-l-03, off-c-01.

Verdict : les 4 sont des fautes app DÉJÀ PORTÉES, avec un correctif fini. Aucune n'est sans porteur, donc je n'écris aucun code (pas de doublon).

| sonde | cause dans le code de la 33b | porteur / correctif | pourquoi encore rouge |
|---|---|---|---|
| gf-c-05-koordination-zwei-haken (PR-gf-c-05) | src/modules/koordination/components/TeamleiterBereich.jsx:795-796, :879, :894 : l'écran renvoie la LISTE entière. La porte la remplace : koordination/repository.js:299 (unteraufgaben), :369 (dateien). | A (rev-koordination) : `a/rev-koordination-1111` @8d00163456 (unterGeste / dateienGeste, un geste par élément) | wagon PAS fusionné ; merge-tree contre la 33b : 0 conflit, 4 commits devant |
| gf-c-10-antrag-pruefung-veraltet (PR-gf-c-10) | src/modules/antraege/timeline.js:76 `abgelehnt: ["pruefung"]` ; la porte `antragBearbeiten` n'exige aucun motif pour abgelehnt→pruefung (repository.js, `antragUebergangFehler`) | M1.c-antraege : WAGON n°6 @174bd83be1 (11.11 13:36Z, « Grund ist Pflicht » pour abgelehnt→pruefung) | wagon PAS fusionné. 174bd83be1 seul contre la 33b : 0 conflit. La branche entière m1/c-antraege-1111 a 1 conflit, dans lauf500.familie10.test.js (son 2e commit, PR-lohn-c-01). |
| gf-l-04-stamm-rechte-matrix (PR-gf-l-04) | src/legacy/App.jsx (les trois <Sec> de matrices de droits montées à chaque ouverture de l'Admin) | A.u-app3 : wagon b `a/u-app3-b-1111` @26d529dc2f, derrière `stamm:rechte_zu` AUS, + src/lib/rechteKatalogEinmal.js (relu par A.chef-lib, …pl68 / …g20c) | wagon PAS fusionné (`stamm:rechte_zu` absent de la 33b) ; merge-tree 0 conflit, 15 devant |
| tl-l-rouges (PR-tl-l-02 / -03) | 02 : relecture des 18 portes rpc de Kommunikation › Team ; 03 : tête state:dokumente lue plusieurs fois (storage.js sKopf) | A.l-frische : src/lib/frische.js EN PROD derrière `lesen:frische_15s` (AUS, fiche docs/schalter/lesen-frische-15s.md) ; 03 aussi par A.l-storage (sKopf partage la tête en vol) | BASCULE : la sonde tourne avec l'interrupteur AUS. Je ne peux pas dire, sans lancer la sonde, laquelle de 02 ou 03 la fait rougir. |

Demande à A : fondre au 34 `a/rev-koordination-1111` (gf-c-05), le commit 174bd83be1 de m1/c-antraege (gf-c-10) et `a/u-app3-b-1111` (gf-l-04). Basculer `lesen:frische_15s` après preuve.
Ensuite, chef-preuves rejoue les 4 sondes (navigateur, sous piège : je ne les lance pas).

