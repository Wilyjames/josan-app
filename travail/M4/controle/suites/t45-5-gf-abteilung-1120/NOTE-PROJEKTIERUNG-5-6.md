# Lot T45.5 (GF par Abteilung) — tranches 5 et 6 (M6.projektierung)

- Tête : m6/t45-5-gf-abteilung-1120 @3858760959 — tree f438287945923a6e05d5f63f15b35378951e805e (1re ligne des deux logs). La passe commencée sur be7814a9e7 a été arrêtée à la demande de M6 (verdict CTRL vsbm), journaux partiels jetés.
- Script passe-finale.sh (identique), dist adresses fausses, --maxWorkers=2, une tranche à la fois, journaux écrits hors du bus puis copiés. 20.11.2026, 23:24Z → 00:10Z environ.
- Tranche 5 : 9722 tests verts, 0 rouge ; 1110 fichiers verts ; 1 refusé = src/__tests__/profils-1111/verw-c-sondes.rouge.test.js (garde de lanceur, attendue hors piège).
- Tranche 6 : 10144 tests verts, 0 rouge ; 1110 fichiers verts, 0 en échec.
- Bilan : 0 défaut du lot, 0 hérité, 0 rouge de charge.
- node_modules : celui de mon worktree habituel (lié), package.json du lot intact.
