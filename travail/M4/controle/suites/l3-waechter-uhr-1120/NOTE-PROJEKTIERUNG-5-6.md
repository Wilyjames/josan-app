# Lot L3 (Wächter-Uhr) — tranches 5 et 6 (M6.projektierung)

- Tête : m6/l3-waechter-uhr-1120 @fc7d8170ae — tree 492e2a883e1c9af706de80947e668005e1442e2b (1re ligne des deux logs). Écart avec 3858760959 : 15 fichiers, +121 / −14 (migration 20261120233000, banc t44-l3, chaîne LAUF 4) ; aucun fichier d'app, package.json intact.
- Script passe-finale.sh (identique), dist adresses fausses, --maxWorkers=2, une tranche à la fois, journaux écrits hors du bus puis copiés. 21.11.2026, 00:36Z → 01:23Z environ.
- Tranche 5 : 9720 tests verts, 0 rouge ; 1110 fichiers verts ; 1 refusé = src/__tests__/profils-1111/verw-c-sondes.rouge.test.js (garde de lanceur, attendue hors piège).
- Tranche 6 : 10146 tests verts, 0 rouge ; 1110 fichiers verts, 0 en échec.
- Bilan : 0 défaut du lot, 0 hérité, 0 rouge de charge.

## Nom du paquet — à ne pas comparer tel quel
Mon build rend dist/assets/index-BnO2P6ms.js, pas index-Ccg612Db.js (celui de la prod selon la DEMANDE).
Mon dist est bâti avec les adresses FAUSSES de la passe (prod.invalid / bank.supabase.co, clés « faux ») : ces valeurs entrent dans le paquet, donc son empreinte diffère par construction.
Je ne peux donc ni confirmer ni infirmer « le paquet ne change pas » depuis ma fenêtre ; la preuve revient à un build aux adresses de pose (M6). Constat utile malgré tout : le lot ne touche aucun fichier sous src/ hors bancs.
