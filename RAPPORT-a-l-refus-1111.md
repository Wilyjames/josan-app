# RAPPORT — a/l-refus-1111 (A.l-refus, express)

Poste : les 55 refus Postgres « permission denied for table » des journaux prod (24 h).
Branche partie de la prod @ce9a01c266 (express 31q). Demande : bus v0g8 / copie vckg.

## Cause (une seule, pour les cinq tables)
Manifeste prod (`supabase/baseline/manifest-produktion.json`, section des GRANT) :

| table | anon | authenticated |
|---|---|---|
| role_permissions | - | SELECT (+ écriture) |
| app_config | - | SELECT (+ écriture) |
| rechte_katalog | - | SELECT |
| plan_wochen | - | SELECT, INSERT, UPDATE, DELETE |
| profiles | - | SELECT (+ écriture) |

Une policy RLS refusée rend des lignes vides, jamais 42501. Un 42501 sur ces tables vient donc
toujours d'une requête envoyée avec la clé anon, c'est-à-dire SANS session : supabase-js prend la
clé anon quand `getSession()` est vide. Personne n'est refusé parce qu'il est « un profil sans
GRANT » ou « un Mitarbeiter » : `authenticated` a SELECT sur les cinq tables.
Les salves (plusieurs tables à la même minute) collent avec une session qui meurt pendant que
l'écran charge (jeton de rafraîchissement refusé, deuxième onglet qui a déjà tourné le jeton → SIGNED_OUT),
ou une minuterie qui part après la déconnexion.
Banc de la cause : `l-refus-grants-manifest` (les vrais GRANT de la prod).

## Lecteurs : qui appelle, pourquoi c'est refusé, correction
Correction côté app seulement. **Aucune migration, aucun droit élargi ni retiré.**
La garde commune `sitzungDa(auth)` est dans `src/data/sitzungsPoll.js`. Elle demande la
session au moment même de la lecture. Sans session : aucune requête, l'état d'avant reste.
Client sans API d'auth (bancs, outils) : comme avant.

1. **rechte.js:60 (role_permissions) et :63 (rechte_katalog)**, appelés par `starteRechte` (supabase.js au boot).
   - Défaut : la relecture temps réel (minuterie `entprellen` de 2 s) partait même si la session était tombée entre-temps ; une session annoncée par l'événement mais déjà morte au moment de la lecture partait aussi.
   - Correction : la garde est posée dans `lesen` de `starteRechte`.
   - `rechteLaden` appelé seul ne change pas : `rechteSetzen` a toujours une session, et les bancs existants appellent `rechteLaden` sans session.
   - Neuf : `rechteKatalogLesen(supabase, spalten)` sert aux écrans (voir FAUTE ci-dessous).
2. **planung.js:131 (app_config read_from)**.
   - Défaut : sans session, backendFlag ne lit plus (K1-ABGEMELDET-POLL) et `appConfigZeilen()` rend `undefined`. La planung relisait alors app_config elle-même avec la clé anon. C'est la source vivante des refus app_config ; quelques-uns viennent aussi des tests anonymes d'A.
   - Correction : la garde est sur la même ligne (130). Sans session, le motif est « keine Sitzung » et le standard d'équipe vaut, comme pour toute lecture tombée.
3. **planung.js:637 (plan_wochen)**.
   - Défaut : `listWeeks` lance `listWeeksTables` EN PARALLÈLE, quel que soit le mode. Sans session, elle partait donc en anon.
   - Correction : la garde est sur la ligne 636 et rend `null` (même contrat que plan:index absent).
4. **backendFlag.js:178 (`leseReadFrom`, System-Health)**.
   - Défaut : la lecture partait sans demander la session.
   - Correction : sans session, elle lève « app_config: keine Sitzung », sans requête.
5. **backendFlag.js:62 et sitzungsPoll.js (le GET toutes les 5 min)** : déjà gardés depuis K1-ABGEMELDET-POLL (30.10). Pas de défaut trouvé. Un banc tient la garde (vert avant, vert après).

Les numéros de ligne cités (rechte.js:60/63, planung.js:131/637, backendFlag.js:62/178) n'ont pas bougé. Les imports sont ajoutés sur une ligne existante ou en bas du fichier.

## FAUTES chez d'autres propriétaires (non touchées)
- `src/modules/rechte/ModuleJeProfil.jsx:37` et `RechteMatrix.jsx:41` : `supabase.from("rechte_katalog")` est lu au montage, sans demander la session. Correction proposée : `rechteKatalogLesen(supabase, "<colonnes>")` (src/lib/rechte.js), qui rend `{data:null}` sans requête quand il n'y a pas de session.
- `src/AuthGate.jsx:603` (profiles, 1 refus) : le profil est lu avec `session.user.id` de l'état React, alors que le client a pu perdre la session. Correction proposée : `if (!(await sitzungDa(supabase.auth))) return;` avant la lecture.

## Bancs (src/__tests__/l-refus/)
- `l-refus-grants-manifest` : la cause, 5 tests.
- `l-refus-sitzung-da` : la garde commune, 4 tests.
- `l-refus-rechte` : rechte.js:60/63, 4 tests.
- `l-refus-planung` : planung.js:131 et :637, 4 tests.
- `l-refus-backendflag` : backendFlag.js:178 et :62, 4 tests.

| | rouges | verts |
|---|---|---|
| Avant (sources de la prod, mêmes bancs) | 10 | 11 |
| Après | 0 | 21 |

Les verts d'avant sont les contre-preuves, la cause et la garde de :62.

## Chiffres
Requêtes vouées au refus émises par ces lecteurs sans session : de 1 par lecteur et par chargement à 0.
Avec session : une lecture en plus de `getSession()` (mémoire, pas de réseau), aucune requête de plus.

## Migrations
Aucune.

## Fusion
La prod du train 32c (@145305cc56) est fusionnée par merge.
- Conflit dans src/lib/rechte.js, résolu en gardant les deux intentions : le filtre `rollen` de PR-ma-l-05 (interrupteur `rechte_ma_eigene`) et la garde de session dans `lesen`.
- Après la fusion, les lectures de rechte.js sont aux lignes 68 (role_permissions) et 71 (rechte_katalog). Le décalage vient de 32c.

Séries ciblées après la fusion : l-refus, plus les bancs de rechte.js, planung, backendFlag et démo. Résultat : 138 fichiers, 1983 tests verts, 3 « expected fail », 0 rouge.

Série large : arrêtée par la limite de 60 min, sans chiffre final. Rouges vus en route, tous aussi rouges sur ce9a01c266 sans ce changement : n339 ⑮bis, sceaux-morts ②, heritage ⑤, quelle-fehlt-lesematrix ④, mod-todo-1111, lauf4/kontrollen ⑦.

## POINT D'ARRÊT
Lot 1 vert, fusionné avec 32c, RENDU envoyé. Reste : la série large (RENDU suivant) et la suite des FAUTES 0rim et eaar.
