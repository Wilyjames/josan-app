# I154o · erfunden-experte-1219 rouge sur la tête nue — BESOIN COMPTE 1 (banc du compte 1)

**Constat** : sur `reprise/pose-1218-n-essai` @ 5dbbb3f378, sans patch, `src/modules/v2/ansicht/lage/__tests__/erfunden-experte-1219.test.jsx`
échoue 1 fois sur 3, en UTC comme à Berlin. Le cas en échec est ③ « echte_daten AUS : le rendu de 65399fc859, à l'octet ».

**Cause** (lue sans rien lancer d'autre que ce banc) : le premier octet différent est au caractère 1663.
- La base 65399fc859 rend « Stornos stehen in „Schichten prüfen“ » et `<span class="v2e-leise" data-v2l-gesamt="">nicht gelesen · Prognose`.
  C'est 0f091c6ddc (C LANGUE) et a131179421 (NULL-STATT-0), posés **sans clé** à cette date.
- La tête rend « « Schichten prüfen » » et `<span class="v2e-leise">0 · Prognose`. Depuis `49c6f42301` (REPRISE, V2LageVoll (6)),
  ces deux lignes sont sous `fix:lage_voll_c1_1219`, et clé AUS donne l'écran d'avant (d5ad28b54b).
- `49c6f42301` a adapté `liste-karte-1219` (C1_NACH_BASIS vidé) mais pas ce banc. Sa carte ③ ne pose pas la clé fix, qui est donc
  AUS, alors que sa base porte les deux écarts.

**Correctif** (`01-erfunden-fix-c1-an.patch`, 1 fichier, +3 −1, à poser par le compte 1) : dans ③, la carte reçoit
`"fix:lage_voll_c1_1219": "an"`. La tête rend alors les deux lignes de la base, et le reste reste comparé à l'octet pour chaque
valeur d'echte_daten. Aucun fichier servi n'est touché.

**Bancs** (chaque fichier lancé seul, `--maxWorkers=1`, UTC et Europe/Berlin) :
- tête 5dbbb3f378 + ce patch : `erfunden-experte-1219` passe 3/3 ;
- tête + ce patch + `besoins/I154n/lage-f12/01-lage-f12-sous-cle.patch` : les deux s'appliquent ensemble avec `git apply`,
  `erfunden-experte-1219` passe 3/3 et `lage-f12-aus-octet` 3/3.

**Rückweg** : `git apply -R 01-erfunden-fix-c1-an.patch`.
