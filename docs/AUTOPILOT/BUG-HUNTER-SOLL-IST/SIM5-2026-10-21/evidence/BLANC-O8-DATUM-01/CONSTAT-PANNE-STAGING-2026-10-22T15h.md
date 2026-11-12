# BLANC-O8-DATUM-01 — mesure non aboutie, panne constatée côté Supabase staging

Train Unterkunft, 2026-10-22 ~15h00-15h05 (Europe/Berlin), compte
`p-rolle-unterkunft`, `sim5/kap-12-unterkunft`.

## Ce qui s'est passé

Le script `scripts/sim5/chap12-blanc-o8-datum.mjs` a échoué au geste de
changement de langue (`.mbt-lang .jw-knopf` jamais visible, timeout 8 s) —
voir `MESURE-2026-10-22T14-54-57-078Z.json`. Trois diagnostics rejoués
immédiatement après (jetables, détruits, aucune capture de personne) ont
montré la vraie cause : la page restait bloquée sur l'écran de démarrage
**« JOSAN COCKPIT WIRD GELADEN »** plus de 40 secondes, jamais atteinte la
coque applicative (`.mainbar-tools` : 0 élément).

Le journal réseau du dernier diagnostic (requêtes ≥400, aucun masquage) :

```
503 …/rest/v1/profiles?select=role,drole,mitarbeiter_id,email,aktiv&id=eq.87d8cc12-…
503 …/rest/v1/app_state?select=value,version&key=eq.app:demoglobal
503 …/rest/v1/app_state?select=value,version&key=eq.plan:index
503 …/rest/v1/app_config?select=value&key=eq.read_from
```
(répétés plusieurs fois, 12 occurrences en 20 s d'observation).

## Lecture

Ce n'est PAS un écart applicatif, et ce n'est PAS (ou plus seulement) le
« build qui flotte » noté dans le compte-rendu précédent (REPRODUCTION-
2026-10-22T14-34/39-…json) : la lecture de base `profiles` (qui dit À QUI
le compte appartient) et `app_state`/`app_config` (qui chargent la maison)
rendent 503 depuis Supabase lui-même, pour ce compte, à cet instant — avant
même toute question de rôle, de plan ou de Baustelle. Une page qui ne
reçoit jamais son profil ne peut atteindre AUCUN écran, donc ni
ABW-PLAN-UNTERKUNFT-KASTEN-01 ni BLANC-O8-DATUM-01 ne peuvent être
retestés proprement dans cette fenêtre.

## Décision

Aucune conclusion tirée ni dans un sens ni dans l'autre pour
BLANC-O8-DATUM-01 (reste BLANC, cause mise à jour) ni pour
ABW-PLAN-UNTERKUNFT-KASTEN-01 (reste l'écart ouvert routé à O3, inchangé).
Pas de nouvelle tentative en boucle serrée ; à rejouer à une prochaine
reprise, une fois `profiles`/`app_state` de nouveau servis sans 503.

## Correction (17 h 05 locale) — ce n'est PAS une panne générique isolée

Lu après coup (message du coordinateur cloud, 16 h 20, puis
COORDINATION.md entrées 16 h 35-16 h 57) : cette fenêtre correspond
exactement à **ABW-CPU-SIGNAL-FANOUT** (pose CPU 15 h 40, retour arrière
16 h 20, pooler Postgres saturé par un fanout de relecture par onglet) et
à son résidu post-rollback, déjà escaladé conjointement par S1-bureau et
S1-ma (16 h 43-16 h 57 : mêmes deux requêtes `profiles`/`app_state`
bloquées, sur des comptes et rôles différents, sans décroissance). Mon
propre relevé ci-dessus (503 explicites, 14 h 54-14 h 59 UTC) et un second
contrôle en lecture seule à 17 h 01-17 h 05 locale (APRÈS le gel 17 h 00 de
le propriétaire : `build_servi` toujours `index-DDW1eYaE.js`, mêmes deux requêtes
encore pendantes 7-16 s sans réponse, cette fois sans 503 explicite) sont
désormais ajoutés comme corroboration sur COORDINATION.md (entrée 17 h 05,
troisième compte/rôle indépendant). Pas de geste supplémentaire sur le
navigateur avant signal explicite de la coordination.
