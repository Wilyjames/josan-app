# C2-F55-RESTE (I66) — 19.12.2026 · les restes de F55 (migration 20261219503600) sur la pose n

Branche `reprise/c2-f55-reste-1219`, depuis la **pose n e1a1bffb40 + cherry-pick de e5598fdc15**. La fusion de F55
(e5598fdc15) dans la pose n ne s'applique plus : 10 conflits, dont du code d'app (`KriseVerantwortlich.jsx`, `c2-403/scan.mjs`)
et les registres générés. La pose n contient déjà la migration 503600 et c4631e4c39 (compte 1). Conflit du cherry-pick :
g6 SANS_AUCH → liste de la pose n (19) + `20261219503600_v2_chat_ereignis.sql`.

## Déjà là (non refait)
- (c) `ereignisse-r10-pglite` adapté à 503600 (F55 e5598fdc15) : 16/16.
- g6 SANS_AUCH contient 503600 (F55, réappliqué par le cherry-pick).
- `concept-reste-1213-pglite` ① (compte 1, c4631e4c39, SPAETER=[503600]) : vérifié seulement, 7/7.

## Ajouté
- `planspiel1215/lesen/signale.js` `EREIGNIS_ALT` + `chat_problem` (einsatzleiter, projektmanager) sous la clé
  `zwilling:chat_ereignis_1219` (`NUR_MIT_CHAT_EREIGNIS`, `SCHALTER.chatEreignis`, AUS → « aus »), même façon que
  sperrpause/panne sous concept_reste. Pas dans `EREIGNISSE` : rien de neuf à l'écran. Banc `signale.test` : le dernier corps
  de `zwilling_ereignis_profile` est 503600 (corps d'hier + le bras chat_problem) ; ROUGE avant, vert après.
- t12 : entrée `read_from|zwilling:chat_ereignis_1219` dans `docs/schalter/ETAT-CIBLE.json` (null = AUS, fiche
  `docs/schalter/zwilling-chat-ereignis-1219.md`) ; ROUGE avant, vert après.
- g6 N3 : `zwilling_chat_ereignis_an()` (née par 503600, laissée par son inverse, comme les autres gardes `*_an()`) nommée
  dans BLEIBEN. ROUGE avant (30 restées contre 29 nommées), vert après. L'audit la classe « à trancher (g6 N3 BLEIBEN) ».

## Vérifications
- Chaque banc seul, `--maxWorkers=1`, UTC ET Europe/Berlin, grep `failed|skipped|:: *$` vide : ereignisse-r10-pglite 16/16,
  planspiel signale.test 27/27, t12-etat-cible-pglite 6/6, concept-reste-1213-pglite 7/7, g6-inverse-gardes-1204-pglite 10/10.
  Les 29 bancs qui lisent `signale.js` (UTC) : 28 verts. `v2/anschluss/lot6-konvergenz-1218` est rouge aussi sur la pose n
  e1a1bffb40 intacte (préexistant, non touché).
- `node scripts/migrations-pose-n/audit.mjs --base HEAD --rejouer` (identique à reprise/dossier-migrations-pose-n-1218) :
  avant, 1 défaut (ETAT-CIBLE zwilling:chat_ereignis_1219) ; après, 0 défaut (code 0).
- Build factice, les 6 `VITE_SUPABASE_*` à faux : 160 assets, seul hôte `faux.supabase.co`.
