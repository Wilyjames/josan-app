# TRAIN 4 — BROUILLON DU MANIFESTE DES MIGRATIONS

**Écrit par korrektur-perf, SUR DEMANDE DU COORDINATEUR, en brouillon — l'intégration et la
version définitive restent au coordinateur**, sur le modèle de
`TRAIN-3/MANIFESTE-MIGRATIONS.md` (`origin/sim5/train-3-compo`, `46f89d200`).
Branche : `sim5/korrektur-perf`. Base : train 3, `d509bfd07`.

> **Rien n'est appliqué par ce brouillon.** Les fichiers sont ÉCRITS, sur des branches qui ne
> sont pas encore fusionnées ; leur pose appartiendra à la coordination principale, comme pour
> le train 3. Ce brouillon décrit ce que les fichiers FERAIENT, mesuré sur PGlite par leurs
> auteurs, pas ce qu'ils ont fait sur une base réelle.

Relevé par `git diff --name-status <merge-base(d509bfd07, branche)> <branche> --
supabase/migrations/`, **sur les dix branches dispatchées de ce train** (`sim5/korrektur`,
`-o1`, `-o3` à `-o8`, `-korrektur-perf`, `sim5/feature-istzeiten-zentral`) **et, par prudence,
sur les quatorze branches `sim5/korrektur-*` plus anciennes encore présentes au dépôt**
(`a16-stand`, `adresse-aus-text`, `chat-203`, `checkliste-a14`, `dokumentregel`,
`harnais-navigieren`, `kosten`, `kraftstoff-a8`, `kraftstoff-ohne-auto`, `liens`,
`plan-magazin-standard`, `r26`, `rechnungsausgang`, `s010`) : **zéro migration sur ces
quatorze-là**, elles sont d'un train antérieur. Un `diff` direct contre `d509bfd07` (sans
passer par le merge-base) montre à tort les migrations du train 3 comme « supprimées » sur les
branches qui ne les ont pas encore fusionnées — c'est un artefact de lecture, pas un retrait ;
le merge-base l'évite.

**Résultat : trois migrations, toutes NEUVES, aucune modifiée ni retirée.**

## 1. Les trois migrations, dans l'ordre d'application

L'ordre des noms est l'ordre d'application (horodatages strictement croissants).

| # | migration | ligne | ce qu'elle change | type |
|---|---|---|---|---|
| 1 | `20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql` | O4 (`sim5/korrektur-o4`) | `glocke_senden` : quand l'avis n'a pas d'identifiant, `quelle_id` reste NULL au lieu d'en inventer un (`'nx-' \|\| gen_random_uuid()`) ; l'idempotence porte alors sur le sens (destinataire, typ, titel, text, ziel, non lu, non retiré) — même règle que `notification_upsert` (`20261023000000`) ; le refus `ohne_empfaenger` nomme l'adresse et le titre au lieu du `nx-<uuid>` illisible | `create or replace function` |
| 2 | `20261023030000_sim5_app_state_key_pattern_idx.sql` | korrektur-perf | `create index if not exists app_state_key_prefix_idx on app_state (key text_pattern_ops)` — index pour le `like 'préfixe%'` de `getPraefix`, inutile sous la collation `C` de PGlite mais nécessaire sous une collation non-C (voir le banc jumelle du fichier) ; en-tête : pose manuelle en `concurrently` possible en production, hors transaction | `create index` |
| 3 | `20261023040000_sim5_schreibrechte_garde_escalade.sql` | korrektur-perf | déclencheur BEFORE neuf `app_state_schreibrechte_garde_trg`, posé À CÔTÉ du déclencheur existant `app_state_override_trg` : refuse (42501) un changement de `app:stammdaten` → `schreibrechte` par une session Dispo nommée autre que `master`/`chefin` ; passe sans session Dispo (service_role/SQL direct) et pour une écriture qui ne touche pas `schreibrechte` | `create or replace function` + `create trigger` |

**Toutes rejouables, mesuré par leurs auteurs :**
- **n° 1** : `create or replace function`, intrinsèquement idempotent ; rejouée par le banc
  partagé d'O4 (`sim5-o4-migrationen-zweimal-pglite.test.js`, étendu à SIX migrations pour ce
  train — 10/10, `pg_get_functiondef` identique entre les deux passages).
- **n° 2** : `create index if not exists`, rejouée deux fois dans
  `app-state-key-pattern-idx-pglite.test.js` (test④), sans erreur ni second index.
- **n° 3** : `create or replace function` + `drop trigger if exists` avant `create trigger`,
  rejouée **trois fois de suite** dans `schreibrechte-garde-escalade-pglite.test.js` (beforeAll
  ×2, puis le cas ⑦), sans erreur et sans changement de comportement.

**Aucune des trois ne crée de table, de type ni de colonne.** La n° 2 crée un INDEX (la seule
des trois à ajouter un objet persistant nouveau, hors fonctions/déclencheurs) ; aucune n'efface
de donnée.

## 2. Dépendances d'ordre : aucune entre les trois

Les trois migrations touchent des objets disjoints : la n° 1 une fonction de
`public.notifications` (`glocke_senden`), la n° 2 un index de `public.app_state`, la n° 3 un
déclencheur de `public.app_state` — et son déclencheur est posé **à côté** de l'existant
`app_state_override_trg`, pas en remplacement : aucune des trois n'appelle ni ne redéfinit un
objet qu'une autre touche. **Elles se posent dans n'importe quel ordre entre elles** ; l'ordre
des noms (déjà strictement croissant) suffit, comme pour le train 3.

Chacune dépend en revanche d'un objet du train 3 ou d'avant, jamais d'une autre migration de
CE train :
- n° 1 remplace le corps de `glocke_senden`, dont la dernière définition avant elle est
  `20261022223000` (train 3, O4) — **vérifié** : c'est la même fonction, dérivée mot pour mot
  de cette version-là, pas de l'originale (`20261010110000`).
- n° 2 et n° 3 touchent toutes deux `public.app_state`, posée par `20260717000000` (baseline) ;
  la n° 3 lit `public.app_state_drole()` et `public.app_state_grundschluessel()`, posées par
  `20261016090000`/`20260912130000` (train antérieur, non touchées ici).

## 3. Condition de pose (principale, train 3, §4) : aucune migration ne touche un GRANT, une policy RLS, roles.js côté SQL ou un droit de profil

Relevée par `grep` sur les trois fichiers (`grant`, `revoke`, `create/alter/drop policy`, `row
level security`, `security definer`, `app_state_bereich_standard`, `app_state_schreibmatrix`,
`owner to`), chaque occurrence lue — méthode identique au train 3 :

| migration | GRANT / REVOKE | policy / RLS | droit de profil (matrice serveur) | verdict |
|---|---|---|---|---|
| 1 · `20261023002000` (O4) | — (aucune occurrence dans le corps SQL) | — | — (`security definer`, comme la fonction qu'elle remplace ; `create or replace` garde les droits existants) | **libre** — confirmé par O4 (manifeste propre, §4 : `pg_proc.proacl`/`prosecdef`, `pg_class.relacl`/`relrowsecurity`, `pg_policies`, `pg_roles` identiques avant/après, clauses ④⑤⑥⑦ de son banc) |
| 2 · `20261023030000` (korrektur-perf) | — (aucune occurrence, zéro ligne de `grep`) | — | — | **libre** |
| 3 · `20261023040000` (korrektur-perf) | **aucune dans le corps SQL** — une première version en posait un (`grant execute` sur sa propre fonction), retiré avant cette livraison (T2, Istzeiten) : une fonction de déclencheur n'en a pas besoin, Postgres l'invoque pour son propre compte | — (le déclencheur neuf ne crée, ne change ni ne retire aucune policy ; le prédicat RLS existant `app_state_schreibbar` continue seul de juger l'écriture de la clé) | — (la fonction est `security definer`, comme le déclencheur-précédent `app_state_override_uebernehmen` du même fichier de départ ; aucun profil ne gagne ni ne perd un domaine — elle REFUSE un geste qu'un profil pouvait faire avant, elle ne lui en donne aucun) | **libre** — prouvé sur le TEXTE du fichier (cas ⑨ du banc), pas sur les privilèges par défaut de Postgres |

**Les trois sont donc libres au sens de cette condition : aucune n'a besoin d'un mot de
le propriétaire sur un droit de profil**, contrairement à la n° 7 du train 3 (QM/Nachfassen). La n° 3
RESSERRE un geste (elle ajoute un refus là où il n'y en avait aucun) plutôt que d'en ouvrir un ;
sa nature est inverse de celle des migrations de matrice du train 3, et c'est voulu : c'est une
garde de sécurité, pas une ouverture de fonctionnalité.

## 4. Retour en arrière, par migration

| migration | retour en arrière | ce qu'il restaure |
|---|---|---|
| 1 · `20261023002000` | rejouer `20261022223000` telle quelle (sa dernière définition avant elle) | `glocke_senden` reprend la clef inventée — **ramène les deux défauts qu'elle corrige** (dédoublement à chaque émission sans id, `ohne_empfaenger` illisible) ; aucune donnée à défaire, seulement un corps de fonction |
| 2 · `20261023030000` | `drop index if exists public.app_state_key_prefix_idx;` | retire l'index ; `getPraefix` retombe sur un `Seq Scan` complet de `app_state` pour tout `like 'préfixe%'` — le défaut exact mesuré par le point (15) |
| 3 · `20261023040000` | `drop trigger if exists app_state_schreibrechte_garde_trg on public.app_state; drop function if exists public.app_state_schreibrechte_garde();` | retire la garde ; `app_state_override_trg` continue seul, et le chemin d'escalade (un einsatzleiter/teamleiter s'accorde un domaine via `app:stammdaten` → `schreibrechte`) rouvre **exactement** comme avant cette migration |

Aucune des trois ne déplace ni n'efface de donnée ; les trois retours en arrière sont de simples
`drop`/rejeux symétriques, sans migration de données à écrire.

## 5. Ce que ce brouillon ne couvre pas

- **L'intégration et l'ordre de pose avec le reste du train 4** (code applicatif des lignes
  O1, O3, O5, O7, O8, Istzeiten) : hors du périmètre `supabase/migrations/` de cette demande,
  et hors de ma ligne.
- **Le staging et la production.** Les trois bancs cités tournent sur PGlite : ils prouvent la
  rejouabilité et l'absence de GRANT/policy/droit sur un schéma reproduit, pas un effet mesuré
  sur une base réelle, où aucune des trois n'a jamais tourné.
- **Une éventuelle fonction Edge à déployer avec ce train** (comme `notify/index.ts` l'a été
  pour le train 3) : vérifié par le même `git diff` (merge-base), sur `supabase/functions/` —
  **zéro changement sur les dix branches dispatchées**. Rien à déployer en plus des migrations
  pour ce train, à la date de ce brouillon.
