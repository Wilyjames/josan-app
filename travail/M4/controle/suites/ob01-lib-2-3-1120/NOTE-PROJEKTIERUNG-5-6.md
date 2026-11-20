# Lot ob01-lib-2-3 — tranches 5 et 6 (M6.projektierung)

- Tête : m6/ob01-lib-2-3-1120 @f07e6a4517 — tree e2ea5e993dbb325f08536c05f2098b8e7736196f (1re ligne des deux logs). Base 12edc8f7e8. Écart : 85 fichiers, +7921 / −4647, package.json intact.
- Script passe-finale.sh (identique), dist adresses fausses, --maxWorkers=2, une tranche à la fois, journaux écrits hors du bus puis copiés. 20.11.2026, 20:11Z → 20:58Z environ.
- Tranche 5 : 9722 verts, 0 rouge ; 1110 fichiers verts ; 1 refusé = verw-c-sondes.rouge (garde attendue hors piège).
- Tranche 6 : 10141 verts, 2 ROUGES ; 1108 fichiers verts.

## Les 2 rouges — DÉFAUTS DU LOT
Contre-épreuve des deux, rejoués seuls : ROUGES sur f07e6a4517 (2 / 20), VERTS sur la base 12edc8f7e8 (20 / 20). Ni hérités ni charge.

1. src/__tests__/v10.loi.test.js — « v10 · C1 ③c le document COMMITTE n'a pas derive de sa source ».
   WORTLAUT-ABDECKUNG a dérivé : ligne 45 « UNTERKUNFT, VERSION COMPLÈTE » attend 22, le calcul donne 23 (le lot ajoute un banc Unterkunft, st14-leerstand-eine-regel).
   Remède dit par le banc : `node scripts/v10/loi/wortlaut-abdeckung.mjs` puis committer le document (il n'écrit que ce document).

2. src/modules/assistent/__tests__/handbuch-deutsch-zuerst.test.js — « SMART-JA02 · Deutsch zuerst — EIN : seul le français répond … (« Nur auf Französisch verfügbar ») ».
   « la question ne doit toucher que du français : expected false to be true » — la question « Was ist der Rechnungsausgang? » touche maintenant aussi un manuel NON français.
   Le lot réécrit les manuels docs/handbuch/*.html (administrator, einsatzleiter, fuhrpark, geschaeftsfuehrung, …) : un manuel allemand porte désormais « Rechnungsausgang ». Le cas d'épreuve ne prouve donc plus rien.
   À juger : soit le mot est entré par erreur dans un manuel allemand, soit le banc doit prendre une autre question qui ne touche que le français.
