# Train d'app N1 — tranches 5 et 6 (M6.projektierung)

- Tête : m6/train-n1-1121 @8986bb8c7f — tree 2fd434ec8884bad8bd07f597899dc17fb785f03d (1re ligne des deux logs). Écart avec fc7d8170ae : 44 fichiers, +1027 / −56 ; src/modules/projektierung et package.json intacts.
- Script passe-finale.sh du dossier, dist bâti aux adresses fausses, --maxWorkers=2, une tranche à la fois, journaux écrits hors du bus puis copiés. 21.11.2026, 02:09Z → 02:56Z environ.
- Tranche 5 : 9738 tests verts, 0 rouge ; 1112 fichiers verts ; 1 refusé = src/__tests__/profils-1111/verw-c-sondes.rouge.test.js (garde de lanceur, attendue hors piège, listée au « bruit connu »).
- Tranche 6 : 10145 tests verts, 0 rouge ; 1111 fichiers verts, 0 en échec.
- Bilan : 0 défaut du train, 0 hérité, 0 rouge de charge. Aucun autre bruit connu (f1 ⑥, n486, p084-05, p029-fz-adac, hotfix-1113-register-v5) n'est apparu dans mes deux tranches.
- node_modules : celui de mon worktree habituel (lié).
