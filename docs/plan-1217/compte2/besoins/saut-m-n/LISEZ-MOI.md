# besoins/saut-m-n — BESOINS COMPTE 1 (fichiers C1 : 581000 et son inverse), lot I118 C2-SAUT-EXERCE, 19.12.2026

Rien n'est appliqué. Preuves en PGlite seulement : `docs/plan-1217/compte2/audit/bancs-saut-m-n/saut-exerce-pglite.test.js.txt`,
relevés `…/saut-exerce-releves.txt`. Les deux besoins sont indépendants.

## 01 — inverse 581000 : garder la trace des retours interrompus (RISQUE)
- Fichiers : `01-inverse-581000-spur.patch` (sur `supabase/rollback/20261218581000_vernetzung_rueckgaengig_reservieren_inverse.sql`,
  `git apply --check` vert sur f07082ce10) ; `01-inverse-581000-spur.sql` = le fichier entier après la patch.
- **Constat (banc A, 9 ordres)** : les 4 ordres `rueckgaengig_laeuft` (posés comme le fait `zwilling_auftrag_rueckgaengig_reservieren`)
  redeviennent `ausgefuehrt`. Après l'inverse, `zwilling_auftraege` est **à l'octet** celle de m (même md5). Un retour interrompu est
  donc **indiscernable** d'un ordre jamais défait. Le re-aller ne le rend pas : `zwilling_auftraege` ≠ l'état d'avant l'inverse.
- **Pourquoi c'est un risque** : `reservieren` fait passer de `ausgefuehrt` à `laeuft` **avant** le geste de retour métier, et `abschliessen` ferme **après**.
  Un ordre resté `laeuft` a donc pu écrire son retour métier. Dans m, « Rückgängig » (`zwilling_auftrag_rueckgaengig`, depuis
  `ausgefuehrt`) redevient possible : le retour métier peut s'écrire **deux fois**. C'est le défaut F48, que 581000 corrige.
- **La patch** : avant le `update`, une table gardée `public.zwilling_auftraege_laeuft_vorher` (id, schluessel, status, gesichert_am ;
  RLS active, aucun droit, classe `system`, « nie löschen » comme 540200/550000/590000) reçoit les ordres `laeuft`. Le reste est inchangé :
  statut → `ausgefuehrt`, CHECK de m. Idempotente : `if not exists`, `on conflict do nothing`.
- **Preuve (banc A, EXERCE_INVERSE_581000)** : UTC, Berlin (Etc/GMT-1) et Berlin (`set timezone` en session), code 0 dans les trois.
  - `zwilling_auftraege_laeuft_vorher` : 4 lignes après l'inverse et après le re-aller.
  - Toutes les autres tables = m, comme sans la patch. Seule `tabellen_klassen` a +1 ligne : 588 au lieu de 587.
  - inverse ×2 = inverse ×1.
- **À trancher par C1** (hors patch) :
  - (a) faut-il plutôt mettre ces ordres à `fehler` ? Cela empêche « Rückgängig » dans m, mais le nom est faux ;
  - (b) le re-aller de 581000 doit-il relire la trace ? Cela touche la migration elle-même ; ce n'est pas proposé ici.

## 02 — 581000 : NOT VALID, puis VALIDATE dans une migration séparée (facultatif)
- Fichiers :
  - `02-581000-not-valid.patch` (sur la migration 581000 : `set local lock_timeout = '5s'` et `… not valid`, `git apply --check` vert) ;
  - `02-20261218581001_vernetzung_status_check_validieren.sql` et son `_inverse.sql`, une migration neuve à poser sous
    `supabase/migrations/` et `supabase/rollback/`.
- **Pourquoi en deux migrations** : dans une même transaction, le verrou ACCESS EXCLUSIVE de l'`add constraint` est gardé jusqu'au commit.
  Un VALIDATE dans 581000 même ne gagnerait donc rien.
- **Mesuré (banc V, PGlite, médiane de 3)** :

  | Lignes de `zwilling_auftraege` | ALTER du dépôt | `add … not valid` | `validate` | Inverse du dépôt (10 % `laeuft`) |
  |---|---|---|---|---|
  | 10 000 | 3 ms | 1 ms | 2 ms | 13 ms |
  | 100 000 | 19 ms | 1 ms | 18 ms | 134 ms |

  Verrous lus dans `pg_locks` : `add` = **AccessExclusiveLock**, `validate` = **ShareUpdateExclusiveLock**.
- **Preuve (banc P2)** : UTC et Berlin, code 0.
  - Après 581000 patchée, la contrainte n'est pas validée. Après 581001, elle est validée, avec la **même définition** que n du dépôt.
  - L'inverse rend la contrainte de m, validée.
  - Contenu des tables = le saut du dépôt. Seules les colonnes `now()` de `tabellen_klassen` et de `zwilling_projekte_deckel_vorher` diffèrent.
- **Avis** : le parcours dure environ 0,2 ms pour 1 000 lignes, et la table d'ordres est petite (clé `fix:vernetzung_rueckgaengig_1218` AUS).
  Le gain de NOT VALID est donc négligeable. Le vrai risque est **l'attente du verrou** derrière une longue transaction : toute la file de
  `zwilling_auftraege` bloque derrière l'ALTER. Si C1 ne prend qu'une ligne, prendre `set local lock_timeout = '5s'`.
