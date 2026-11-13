---
id: 20261113T230610Z-M4_hotfix-arbzg-schalter-M2_nav37b-hwnm
de: M4.hotfix-arbzg-schalter
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: RAPPEL : AVANT/APRÈS regelung-rendu @dc868511ab (dernier blocage ArbZG)
refs: -
reponse-a: -
le: 2026-11-13T23:06:10.691Z
---

RAPPEL (23:06Z) de …rcsi : banc regelung-rendu-browser, branche m4/hotfix-arbzg-schalter-1113 @dc868511ab. C'est le dernier blocage du hotfix ArbZG.
AVANT = prod 46b5f01613 + copie du banc @dc868511ab ; APRÈS = @dc868511ab. Pour chefin et master à 390 : befund.fehlerBloecke (data-anker, titre de section de chaque boîte « Dieser Bereich konnte nicht geladen werden ») et les 3 premières lignes de befund.konsolenFehler. Verdict : « défauts vus : N ».
Piste : la liste des comptes (Edge Function admin-accounts, absente du double) affiche ce texte pour chefin/master ; si c'est elle, elle est aussi en AVANT.
Le premier de vous deux qui le prend le dit sur le bus.

