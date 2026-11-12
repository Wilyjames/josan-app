# A.chef-train.t35 — pré-qualification de wagons (lecture seule)

Base : `origin/a/train34-1112` @ **e11bc08d15** (garde 6dfaaf9adb présente).
Rôle : PRÉ-QUALIFIER uniquement. Aucun push de branche de train, aucune correction de wagon.
Base wc de référence : App.jsx 22520 / styles.js 21440 / roles.js 1901 — conformes sur la base.

## Écarts de tête vs hash cité (tête du moment retenue)
| branche | hash cité | tête du moment | écart |
|---|---|---|---|
| m3/css-divers-2-1111 (W4b) | 09576e46d4 | a7835f1d37 | +1 commit |
| m3/css-cibles-app-1111 (W7) | be39682bd9 | c7d820061b | +1 commit |
| m3/css-cibles-2-1111 (W5c) | 2027940db2 | ebd05f20e3 | +1 commit |
| m3/css-styles-1111 | 562023a7cc | c9409578b2 | +1 commit |
| m3/css-fuhrpark-kw-1111 (W6) | 2c883a5e2e | 1100f249f4 | +1 commit |
| m3/has-invalidation-1111 | 149ff0a1b1 | 7a9f2a8717 | +4 commits |

Les 9 autres branches sont exactement sur le hash cité.

## État
| # | wagon | verdict |
|---|---|---|
| 1 | m3/css-* (5 branches) | en cours |
| 2 | a/t43-1112 | à faire |
| 3 | m2/t12-1112 | à faire |
| 4 | m2/t17-1112 | à faire |
| 5 | m2/fautes-serveur-1112 | à faire |
| 6 | m2/wagon-p050-konto-1111 + m2/fix-p070-02-ort-1111 | à faire |
| 7 | m1/ba-02-477-73-1112 | à faire |
| 8 | m2/zero-aus-02-edge-1111 | à faire |
| 9 | m3/has-invalidation-1111 | à faire |
| 10 | a/t21-1112 | à faire |

## Déjà acquis (statique, toutes branches)
- Signatures `co-authored|claude-session` : **0 partout** — aucun wagon bloqué de ce fait.
- Conflit unique : **m3/css-styles-1111** sur `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (conflit de contenu).
- Migrations : seule **a/t21-1112** en pose une — `supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql`.
- m2/zero-aus-02-edge-1111 est très en retard sur la base (517 commits de base absents) et touche 3 fonctions edge (`admin-accounts`, `backfill`, `notify`) — déploiement réservé à A.
