# HF2b — tranches 5 et 6 (M6.projektierung)

- Tête : m6/hf2b-freigabe-nur-ueber-1120 @f4a468097a — tree 8b40cc26b7f96ca1dad5ae9f1b3173ffd1677437 (1re ligne des deux logs).
- Script : passe-finale.sh (identique à celui de hotfix2-kont-1120-final), dist bâti avec les adresses fausses, --maxWorkers=2, une tranche à la fois, 20.11.2026 de 16:36Z à 17:25Z environ.
- Tranche 5 : 9715 tests verts, 0 rouge ; 1108 fichiers verts ; 1 fichier refusé = src/__tests__/profils-1111/verw-c-sondes.rouge.test.js (garde de lanceur, attendue hors piège — verdict dans la passe « piege »).
- Tranche 6 : 10118 tests verts, 0 rouge ; 1108 fichiers verts, 0 en échec.
- Bilan : 0 défaut du hotfix, 0 hérité, 0 rouge de charge.
- Remarque : les comptes diffèrent de HF3 (9722 / 10122) ; la répartition des fichiers entre tranches bouge quand des bancs s'ajoutent. À recouper avec le total des 8 tranches.
- node_modules : celui de mon worktree habituel (lié), même arbre de dépendances que pour HF2, HF1b et HF3.
