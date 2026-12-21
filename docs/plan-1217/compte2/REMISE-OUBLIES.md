# Remise C2-LOTS-OUBLIES — 21.12.2026

Ordre du Chef (21.12) : retrouver les lots finis depuis ~1,5 semaine qui ne sont pas allés en production.

## Fait
- Relevé : `docs/plan-1217/compte2/LOTS-OUBLIES-1221.md` — toutes les branches distantes (comptes 1, 2, 3, z1/*, m*/, a/*), commits depuis le 10.12 touchant src/ ou supabase/ : 462 branches, 734 commits, 313 branches avec commits hors prod.
- Réglages du Planspiel / autopilot / Stufe 1–5 / Einstellen / Sollwerte : TOUT est déjà en prod (mêmes patchs du 16.12, migrations 20261214* posées, selbst D1/D2/D4 renumérotées).
- Seul vrai oubli avec effet : D-3 de 7db8f52805 → `c2/oublies-p1-1221` @defc4560d8, PRÊT, CONTROLE-OK, base ea05d52206 (COORD2 : posé dans la prochaine fournée).
- Écartés avec preuve : alarm_vorrang (remplacé par gfSofort, destinations.tsv:347) ; app_stand_relais_1220 et v2_lage_schnell3_1220 (mesurés sans gain, destinations.tsv:290 et :338) — pas de p2 ; demo_netzverlauf (fictif).
- Voisins prévenus : EINGESTELLT (voreinstellung.js en prod mais non branché, voulu), VIVANT (puls.js remplace pulsLive, frein « plus de boucle » déjà en prod), INTERIEURS (rollen-inventar sans effet, refusé par eux).

## Reste
- Rien à réintégrer. Aucune migration à poser.
- Travail NEUF possible (pas un oubli) : brancher v2/gedaechtnis/voreinstellung.js (clé concept:v2_gedaechtnis_1216).

## Méthode pour refaire le relevé
`git branch -r --no-merged <prod>` ∩ têtes ≥ 10.12 ; `git rev-list --no-merges --since=2026-12-10 <branches> ^<prod> -- src supabase` ;
`git patch-id --stable` contre `git log --no-merges --since=2026-11-25 -p <prod>` ; `git apply --check -R` dans un worktree de la prod ;
part des lignes ajoutées présentes dans le même fichier ; puis croiser avec `controle/destinations.tsv` (verdicts mesurés).
