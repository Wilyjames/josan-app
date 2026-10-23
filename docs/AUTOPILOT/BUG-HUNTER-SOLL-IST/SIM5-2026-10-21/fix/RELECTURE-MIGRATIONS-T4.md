# Relecture adverse — les trois migrations T4 (`sim5/korrektur-perf`)

**Lot** B (intégration) · **lecture seule ; aucune migration jouée contre une
base** · 23.10.2026
Axes demandés : idempotence, ordre, rejouabilité après T3, rien appliqué.

> **0 trouvaille.** Les trois tiennent sur les quatre axes. Deux observations
> suivent — ce sont des **caractères hérités** d'une règle maison déjà en
> place, pas des écarts introduits ici, et je le dis parce que j'ai d'abord
> cru le contraire.

## Les quatre axes

| axe | `…002000` source inventée | `…030000` index | `…040000` garde |
|---|---|---|---|
| **rejouable** | `create or replace function` | `create index if not exists` | `create or replace` + `drop trigger if exists` |
| **ordre** | dernière des 3 à toucher `glocke_senden` | indépendante | après ses dépendances de `20261016090000` |
| **rien appliqué** | 0 GRANT / REVOKE / policy | idem | idem *(hors commentaires, mesuré)* |

**Bancs rejoués : 38/38** — dont `train3-train4-sequence-pglite` (les dix
migrations à la suite) et `sim5-o4-migrationen-zweimal-pglite` (le rejeu).
`i18n.coverage` : **10/10**.

## `…002000` — la source inventée

`glocke_senden` cesse d'inventer un `nx-<uuid>` ; `quelle_id` reste NULL et le
`on conflict … where quelle_id is not null` l'ignore comme il a été écrit pour
le faire. Vérifications :

* **la signature est identique** aux deux versions précédentes
  (`(p_liste jsonb) returns jsonb`, `security definer`,
  `search_path = public, pg_temp`) — donc un vrai remplacement, **pas une
  surcharge** qui laisserait l'ancienne fonction appelable, et les privilèges
  existants sont préservés ;
* elle est **la dernière** des trois migrations à écrire cette fonction, donc
  c'est bien elle qui gagne ;
* elle **reporte** l'acquis de `…223000` (`v_unver`, `v_ohne`,
  `ohne_empfaenger`) — rien n'est perdu au passage ;
* le comptage reste juste : un destinataire dédupliqué laisse `v_zeilen`
  inchangé, donc l'avis tombe en `unveraendert`, pas en `geschrieben`.

## `…030000` — l'index

`text_pattern_ops` est l'opclass correcte pour `LIKE 'préfixe%'` sous une
collation non-`C`. Le nom `app_state_key_prefix_idx` n'est pris nulle part
ailleurs. `CONCURRENTLY` apparaît quatre fois dans le fichier — **uniquement
dans les commentaires** (mesuré hors commentaires : 0) : l'instruction posée
est un index ordinaire, donc jouable dans un lanceur qui enveloppe en
transaction. Et la migration dit elle-même ce que son banc **ne** prouve pas
(PGlite choisit toujours le Seq Scan) — cette honnêteté vaut d'être relevée.

## `…040000` — la garde d'escalade

C'est la plus délicate, et elle est bien placée. Le point que j'ai vérifié en
premier parce qu'il pouvait tout défaire :

* la garde est **BEFORE**, le trigger existant `app_state_override_trg` est
  **AFTER** (`20261016090000:541-543`). La garde s'exécute donc d'abord **par
  construction**, et non par chance d'ordre alphabétique ; un refus empêche
  l'écriture de la ligne, donc la recopie vers `app_state_bereich_override`
  **n'a jamais lieu** ;
* les deux portent **le même prédicat de clef**
  (`app_state_grundschluessel(new.key) <> 'app:stammdaten'`) : la garde couvre
  exactement l'ensemble sur lequel l'autre agit — **aucun interstice** ;
* le silence hors session Dispo (`v_drole is not null`) est le bon choix : le
  chemin d'escalade décrit exige une session Dispo authentifiée, et refuser le
  cas `null` aurait cassé les scripts serveur sans rien fermer ;
* **la clef i18n annoncée existe vraiment** — vérifiée langue par langue :
  fr/en/tr/pl/ro, 13265 clés chacune, cinq vraies traductions, aucune n'est
  l'allemand recopié. *(Je l'ai contrôlée précisément parce qu'A15 avait
  annoncé la même chose sans la poser.)*
* le `grant` superflu a bien été **retiré**, pas seulement reformulé : 0
  occurrence hors commentaires.

## Deux observations — héritées, pas introduites

**① L'idempotence sans clef est « vérifier puis insérer », donc non atomique.**
`perform 1 … ; if found then continue; end if; insert` : deux émissions
concurrentes du même avis sans clef peuvent passer toutes deux le contrôle. Le
chemin **avec** clef, lui, est atomique via `on conflict`.

J'ai d'abord pris cela pour un défaut de cette migration. **C'est faux** :
`notification_upsert` (`…000000`) a exactement la même forme, et la migration
dit reprendre sa règle — vérifié ligne à ligne, c'est exact. Le correctif fait
donc passer « dix émissions = dix lignes » à « une », ce qui est le gain
annoncé, sans *garantir* l'unicité sous concurrence. La fermer demanderait un
index unique partiel sur la clef de sens — une migration de schéma sur une
table vivante, que la ligne a délibérément évitée.

**② `prioritaet`, `deadline` et `daten` sont hors de la clef de sens.** Un avis
sans clef qui passe de `info` à `kritisch` pendant que le premier est non lu
est donc **absorbé**. Là encore, c'est mot pour mot la règle de
`notification_upsert`, appliquée fidèlement. La question « cette règle est-elle
la bonne ? » se pose, mais elle se pose à la maison, pas à cette migration.

Une troisième réserve que j'avais — la recherche de déduplication balaierait
`notifications` à chaque destinataire — **tombe** : l'index partiel
`notifications_ungelesen_idx on (empfaenger_id) where gelesen_am is null`
couvre exactement la partie sélective du prédicat.

**lot B : relecture migrations T4 — 0 trouvaille.**
