# RUECKWEG-FICHES : les deux bancs de fiches qui restaient rouges (C2-RUECKWEG-FICHES, lot I85), 19.12.2026

Branche : `reprise/c2-rueckweg-fiches-1219`, depuis `reprise/pose-1218-n-essai` @ **c66236039a**.
Seules des fiches `docs/schalter/*.md` changent, aucun code : l'app est identique à l'octet.
`node scripts/zwilling-fichen-index.mjs` relancé : `fichenIndex.json` inchangé (l'index ne lit que la clé et le mot « Rückweg » dans l'en-tête).
Paie : aucun fichier de paie ouvert. Aucune fiche de clé de paie touchée.

## (a) c2-fichen `pruefen --check`

| Fiche | Propriétaire (git log) | Défaut sur n | Fait |
|---|---|---|---|
| `concept-v2-bestaetigung-verantwortlich-1219.md` (F37) | compte 2, Rückweg complété par C (723d616907) | **aucun sur n** : déjà corrigée dans la pose n | rien |
| `concept-v2-audit-12-1219.md` | compte 2 (2dec4196a6) | Rückweg : ni « app identique » ni « ce qui reste en base » | corrigée ici (vrai : moteur pur, aucune écriture, aucune migration) |
| `concept-v2-auftrag-ein-fakt-1219.md` (A17) | compte 2 (6aa6923afe) | Profil en français ; Rückweg sans « app identique » ; pas de valeurs par défaut | corrigée ici : Profil en allemand, mêmes lecteurs ; « app identique » ; « aucune valeur à poser », source `voreinstellung.js` `MANUELL` |
| `concept-v2-neuberechnen-1219.md` | compte 2 (9b3f90e410) | Rückweg sans « app identique » | corrigée ici |
| `fix-planspiel-namen-recht-1219.md` (A39), `fix-quellen-widerspruch-1219.md` (A20), `fix-schluss-veraltet-1219.md` (A16) | **compte 1** (REPRISE 663250e52f, fd2eaef39e) | Empfehlung, Rückweg (app identique, base), valeurs par défaut, Lohn/Projekte | **patch `01-fiches-fix-compte1.patch`**, non posé sur la branche. BESOIN COMPTE 1 |

## (b) `rueckweg-16-6-1219` : la fiche `concept:v2_modell_1218`

- Propriétaire du défaut : **compte 2**. F56 PROFIL-DOUBLE (`54f7db240a`, fusion n°70) a gardé la ligne Profil de la l. 14 et retiré celle du haut. Or le banc lit le Profil dans les 8 premières lignes.
- Corrigé ici : la même ligne Profil, unique, remontée en l. 3. Aucun mot changé.

## (c) Toutes nos fiches c2

- `pruefen.mjs --check --dir` sur **65 fiches** `-1219` : les 50 de la pose n, plus les 15 qui ne sont pas encore dans n, prises sur la tête c2 la plus récente de chacune.
  - Exemples : alarm-vorrang (c2-corrige-delta-n), zugang, banc-croise, perf, zwei-tabs-c2, kontinuitaet-experte, zugang-c1, pilot-p3…
- Résultat : **0 défaut sur les fiches c2**, après les corrections ci-dessus et le patch 02.
- Restent seulement les 3 fiches `fix-*` du compte 1 : patch 01.
- `alarm-vorrang-1219` (compte 2, `reprise/c2-corrige-delta-n-1219` @ a463b2d3c3, pas dans n) : il lui manquait « app identique ». Patch `02-alarm-vorrang-c2-corrige-delta-n.patch`, à poser sur cette branche ou à la fusion (`git apply --check` OK).

## Bancs : chaque fichier seul, `--maxWorkers=1`, UTC et Europe/Berlin, `grep -E 'failed|skipped|:: *$'` vide quand vert

| Banc | Pose n c66236039a (avant) | Branche (après) | Branche + patch 01 |
|---|---|---|---|
| `src/modules/v2/__tests__/rueckweg-16-6-1219.test.js` | **15/16** (modell_1218) | **16/16** · 16/16 | — |
| `scripts/c2-fichen/__tests__/pruefen.test.js` | **6/7** (6 fiches en défaut) | 6/7 (restent les 3 fiches du compte 1) | **7/7** · 7/7 |
| `src/modules/v2/propagation/__tests__/a17-auftrag-ein-fakt-1219.test.js` (lit la fiche A17) | — | 8/8 · 8/8 | — |

Build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`) : 192 assets, 0 hôte réel. `bank.supabase.co` est le nom factice de la liste de blocage.

## BESOIN COMPTE 1

1. Fusionner `reprise/c2-rueckweg-fiches-1219` (4 fiches, dont `concept-v2-modell-1218.md` pour rueckweg-16-6).
2. `git apply docs/plan-1217/compte2/besoins/rueckweg-fiches/01-fiches-fix-compte1.patch`. Ce sont tes fiches A16, A20 et A39 :
   - on y ajoute « Empfehlung: an » avec la raison ;
   - on y ajoute au Rückweg « app identique » et « rien en base » ;
   - on y ajoute les valeurs par défaut et « Lohn/Projekte : manuell » ;
   - après quoi `pruefen --check` = 0 défaut.

   Si tu ne recommandes pas « an » pour l'une d'elles, change seulement ce mot.
3. Patch 02 : quand `reprise/c2-corrige-delta-n-1219` entre dans une pose.
