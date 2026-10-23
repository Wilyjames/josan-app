# TRAIN 4 — marche de pose (23.10.2026, préparée par la session cloud de reprise)

> **Précondition : le dernier commit de `origin/t4-corrections` doit porter
> `TRAIN-4/suite-complete.txt` VERT nommant la tête `bd56ec5ea`.** Tant que ce
> fichier n'y est pas, on ne pose pas (rejeux des shards 1-2 en cours à l'écriture
> de cette page). La session cloud le pousse et écrit « SUITE VERTE bd56ec5ea »
> dans la conversation.

## La tête

- **`bd56ec5ea`** sur `origin/t4-corrections` = `7334b6b6e` (tête du coordinateur)
  + 44 rouges levés (3 commits : famille du plan, ordre du Tausch, les douze divers)
  + la chaîne LAUF-4 rejouée et committée (Gate Sweep 38/38 rot 0, kontrollen point
  fixe, portes 0/0, banc 192/192, netzsperre 5/5).
- AUCUN code applicatif n'a changé depuis `7334b6b6e` sauf : les 3 classes CSS
  Kraftstoff (déjà dans 7334b6b6e), le retrait du bloc O4_STAMM_REFUS d'i18n.js
  (idem), et les registres régénérés PAR L'OUTIL. Les 44 corrections sont à
  95 % des réécritures de prémisses de bancs avec leurs sources.

## Les gestes, dans l'ordre (arbre de pose `Temp\josan-train2`)

```
git fetch origin t4-corrections
git status                   # l'arbre doit être PROPRE
# vérifier la preuve :
git show origin/t4-corrections:docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-4/suite-complete.txt
```

1. **Rollback écrit d'abord** : `npx wrangler rollback` (build) ; pour chaque
   migration, la phrase qui la défait est dans son fichier.
2. **Build + pose des deux mondes** : `pose-train.ps1 bd56ec5ea beide`
   (le script générique : il refuse si l'arbre n'est pas sur la tête ou pas propre).
3. **Migrations, staging d'abord** : `pose-migrations.mjs bd56ec5ea staging`
   puis `pose-migrations.mjs bd56ec5ea produktion`. Les TROIS du train 4 :
   - `20261023002000` (O4, la source inventée) — existe en DOUBLE identique sur
     deux branches fondues : le script saute ce qui est déjà au registre et le dit ;
   - `20261023030000` (index `app_state.key`) — SANS `concurrently` (vérifié) ;
   - `20261023040000` (garde `schreibrechte` : seuls master et chefin la changent —
     nécessaire, mot de Wilfrid 34d7d9a81).
4. **notify** : `supabase/functions/notify/index.ts` porte la coupe à 160
   (ABW-NOTIF-FZ-TUEV-DOPPELT-01). Si le fichier diffère de ce que le train 3 a
   déployé (sha 78d7f7bc8), redéployer : `pose-notify-gen.ps1 bd56ec5ea staging`
   puis `… produktion`. Un redéploiement à l'identique est sans danger.
5. **Sondes après pose** : `sonde-staging-sante.mjs`, `sonde-apres-pose-prod.mjs`
   (santé, commit/s, rollback 0, requêtes longues 0, bundle servi conforme au
   build local).
6. **Journal** : « POSE FAITE » dans COORDINATION.md avec l'heure réelle et les shas.

## Incident de course, dit plutôt que caché

La première course des shards sur cette machine cloud a porté UN faux rouge
(shard 1 : `v10.das-datum-stand-auf-der-karte` en timeout à 20 s sous charge —
7/7 vert rejoué seul en 5 s) et un shard tué par une coupure de conteneur
(shard 2, rc=143). Les shards 3 (9 485 verts) et 4 (9 698 verts) sont verts du
premier coup. Les shards 1 et 2 sont REJOUÉS proprement sur `bd56ec5ea` ;
`suite-complete.txt` porte les comptes du rejeu, pas ceux de l'incident.
