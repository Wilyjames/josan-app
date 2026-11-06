# PREUVE · relecture adverse du HOTFIX Schicht, côté serveur (LAUF 4)

Cible : `coord/hotfix-schicht-rpc`, au-dessus de 44bf4ae53 :
- **e1039fd77** (patch-id --stable `fbad6ce3afdf9f1cd2fabb73d6819e464db84c7b`, conforme) ;
- **303c0f97f** (tête ; patch-id --stable depuis 44bf4ae53 : `b1338932ffc7ff2a0140b471e37814aa7cdcebc4`, conforme).

Fichier : `supabase/migrations/20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql`.
Tout a été mesuré en PGlite : aucune connexion à la prod ni au staging, aucune donnée réelle.

## VERDICTS SÉPARÉS

- **CLIENT (44bf4ae53) : ACCEPTÉ**, inchangé (PREUVE-HOTFIX.md), sous les deux mêmes
  conditions : « Plan senden » de la semaine en cours avant ou avec le déploiement, et pas
  de `v2:write_to=tables` sur un appareil de MA tant que 150600 n'est pas posée.
- **RPC (e1039fd77 + 303c0f97f) : ACCEPTÉ**. Il n'y a pas de bloquant : la migration ne
  dégrade rien, ne fait qu'ajouter des refus, et la table `zuweisungen` est vide en prod
  (audit E3), donc tout ceci est latent. Reste **un majeur** (R-M1) : l'en-tête promet
  « même par un appel API direct », c'est faux, et la correction doit suivre avant que les
  écritures passent par les tables.

## Chiffres

| Mesure | Résultat |
|---|---|
| patch-id e1039fd77 / tête | conformes aux deux annonces ✔ |
| Banc du lot à la tête 303c0f97f + mes 8 cas Q | **34/34** |
| Banc du lot seul à e1039fd77 | 21/21 |
| Mes cas de contournement B1 à B3 (tête) | 3/3 verts : ils constatent, ils n'exigent pas |
| 40 bancs sentinelles des migrations (has_function_privilege, security definer, search_path, pg_proc) | **40 fichiers, 588 cas verts** |
| Mutants SQL | **17 tués / 18** (S1 à S16 sur e1039fd77, S17 et S18 sur la tête) ; **S12 survit** |
| Corps hors filtre | `woche_bestaetigen` : diff = 1 condition + 1 `revoke … from public, anon` ; `rpc_schicht_antwort` : diff = 1 bloc de 6 lignes. Rien d'autre ✔ |
| SECURITY DEFINER + `search_path = public, pg_temp` | sur les 3 fonctions ✔ (mutant S14 tué) |
| Grants | juge : révoqué pour public, anon et authenticated, service_role seul (S13 tué) ; `woche_bestaetigen` : authenticated et service_role (un `revoke` from public, anon en plus) ; `rpc_schicht_antwort` : identique à l'original (service_role) ✔ |
| DELETE / écriture de données | aucun DELETE ; le juge est STABLE et ne fait que lire ✔ |
| Rejeu ×2 | ✔ (banc du lot, `zweimal`) |
| Rollback | dans l'en-tête : blocs 3) et 4) de 20260717100001, puis `drop` du juge. Ce sont bien les seules définitions antérieures (vérifié dans toutes les migrations jusqu'à a1f95e4a4) ✔ |
| merge-tree vs a1f95e4a4 / 0da52d588 | propre ×2 |
| merge-tree vs coord/ma-erreichbarkeit | les 2 conflits du client seulement (hooks.js, audit-schirm-rendu) ; aucun conflit SQL |
| Coût (PGlite, Q8) : 105 Schichten (15 blocs × 7), `state:wa` à 2 001 clés, `plan:week` de 12,4 Ko | **156 ms** en 105 appels unitaires, **93 ms** en une seule requête (≈ 0,9 à 1,5 ms par Schicht) |

## schicht_bestaetigen délègue-t-elle vraiment ?

**Oui.** Il n'existe qu'une définition, à `20260717100001:233`, en `language sql` :
`select public.rpc_schicht_antwort(p_zuweisung_id, 'bestaetigt', null, p_request_id, 'schicht_bestaetigen')`.
Aucune migration ultérieure ne la recrée. Celles qui la citent (a01 `20261026100000`,
`20261027001100`, `20261105010300`) ne touchent que les droits ou les commentaires. Mon cas
B1 confirme : `schicht_bestaetigen` sur une Schicht non envoyée renvoie
**42501 « Schicht noch nicht gesendet »**, et le statut reste `offen`.

## Parité JS ↔ SQL (`schichtFreigegeben && zelleSichtbar`)

| Cas | Parité | Note |
|---|---|---|
| Matrice du lot (7 états d'envoi × 2 jours × 7 jours) | ✔ | |
| Égalité `stand.am` = envoi | ✔ visible des deux côtés (S2 tué) | |
| Jour passé à Berlin (dimanche = encore en cours) | ✔ (S3, S4, S15 tués) | |
| **Changement d'heure** (KW 43, dimanche 25.10, `stand.am` à 22:30Z et 01:30Z, `heute` = 24, 25 et 26.10) | ✔ (Q5) | |
| Index 16 (`stand`) | ✔ (S16 tué ; conforme à `packWeek`, woche.js) | |
| Nom de case ≠ nom de la fiche | ✔ (Q1) : le client juge aussi la Freigabe sous le nom de session | |
| Majuscules non ASCII (Özgür Şahin) | ✔ en PGlite (C.UTF-8) (Q3) | dépend du ctype de la base de prod |
| **NBSP dans le nom** | ✗ : SQL 0/7, JS 6/7 (Q2) | `\s` de Postgres n'attrape pas U+00A0 ; le serveur est plus strict |
| **Valeur `state:wa` non ISO** (`ts|canal`, `true`, objet) | ✗ : SQL 0/7, JS 7/7 (Q4) | le serveur est plus strict ; **le client, lui, montre tout**, y compris ce qui est daté après l'envoi (`amVergleich` rend null, donc visible) |
| **`wochenplan_versand` plus récent que le KV** | ✗ : SQL 7/7, JS 6/7 (Q6) | le serveur confirme une Schicht que le client cache (voir R-m1) |
| Clé `ohne:` dans state:wa, ligne `ohne:<tag>` du miroir du tour 8 | ✔ jamais confirmable (Q7) | |
| `state:wa_ohne` (mae 150500) | ignoré des deux côtés | 150500 n'ajoute qu'une ligne de matrice d'écriture, sans purge. Une cellule orpheline à l'envoi compte comme « envoyée » au client ET au serveur : parité, mais contraire à l'esprit de m1 (mae) |

## Constats

### Majeur

**R-M1 · Le juge ne ferme que la porte RPC : un UPDATE direct confirme quand même.**
`20260717000005_rls.sql:404-414` (`zuweisungen_update` : le MA sur sa propre ligne) et
`20260717100001:82-89` (trigger de colonnes : la famille « status » est ouverte au MA).
Scénario B2 (tête 303c0f97f) : un MA authentifié fait, via PostgREST,
`update public.zuweisungen set status='bestaetigt' where id=<Schicht non envoyée>`. Résultat
**affected=1, statut `bestaetigt`**. L'en-tête de 150600 (« même par un appel API direct »)
est donc faux. Ce défaut est latent (zuweisungen = 0 ligne en prod, et le client passe par
les RPC). Deux corrections possibles :
(a) un trigger `BEFORE UPDATE OF status` sur `zuweisungen` qui, pour un rôle client et
`new.status = 'bestaetigt'`, applique `schicht_bestaetigbar_fuer_ma` et lève 42501 ;
(b) retirer la famille « status » au rôle mitarbeiter, ce qui force le passage par les RPC.
La (a) est la plus locale. Non bloquant pour ce déploiement.

### Mineur

- **R-m1 · Deux sources d'envoi, `greatest()`** (lignes 98 à 105). Une ligne
  `wochenplan_versand` plus récente que la valeur KV (ligne de backfill 20260912210000, ou
  `now()` du miroir quand la valeur est illisible) rend confirmable une Schicht que le
  client cache (Q6). Le cas est rare. Correction possible : quand le KV porte une clé,
  prendre le KV ; sinon prendre la table.
- **R-m2 · Valeurs non ISO dans `state:wa`** (Q4). Le serveur refuse (sûr) ; le client
  montre et confirme tout, y compris le daté-après-envoi. C'est à mesurer en lecture seule
  sur la prod (`state:wa` : part des valeurs qui ne sont pas un horodatage ISO).
- **R-m3 · NBSP** (Q2). La normalisation SQL (`btrim` puis `\s+`) diffère de `clean()`.
  ma-erreichbarkeit a réglé le même point par une regexp littérale ; c'est à reprendre ici.
- **R-m4 · Mutant S12 survivant.** Quand `plan:week:<tag>` ou le bloc manque, le juge rend
  `false` (correct), mais aucun banc ne le fixe.
- **R-m5 · Ordre du juge et de l'idempotence** (`rpc_schicht_antwort`). Le juge passe AVANT
  le gate d'idempotence. Le rejeu d'une requête déjà appliquée, sur une Schicht devenue
  cachée entre-temps (réestampée), rend 42501 au lieu de `bereits_verarbeitet`. Sans
  conséquence côté client (`rpcAntwort` journalise et continue).
- **R-m6 · Coût.** Chaque appel relit et parse `state:wa` et `plan:week` (sous-transactions
  `exception`). C'est négligeable à cette taille (≈ 1 ms par Schicht). Sur une semaine de
  prod plus grosse (plan:week de plusieurs centaines de Ko), le coût croît linéairement.
  Un cache par appel de `woche_bestaetigen` (lire une fois, passer au juge) est possible
  plus tard.

## Refus et pendeln sur une Schicht cachée : mon avis

Constat (B3) : sur une Schicht jamais envoyée, `schicht_ablehnen` et `schicht_pendeln`
passent (statuts `abgelehnt` puis `pendeln`).
Avis : **les bloquer aussi quand la semaine n'a JAMAIS été envoyée (①)**. La règle 558 dit
que rien n'existe pour le MA avant « Plan senden » : un refus ou un « vielleicht » sur une
Schicht qu'il ne peut pas voir est une réponse sans objet. Elle trompe la Dispo (un refus
compté dans le board) et, pour un refus, elle bloque le renvoi (AUD-D05-G2-008 : une Schicht
refusée n'est plus envoyée).
En revanche, **laisser refus et pendeln ouverts au cas ② (datée après l'envoi)** : l'homme
a reçu la version précédente, il peut légitimement la refuser ou hésiter avant le renvoi.
Seule la confirmation doit attendre la nouvelle version. Concrètement, dans
`rpc_schicht_antwort` : pour `abgelehnt` et `pendeln`, exiger ① seul (un envoi existe),
sans ②. Ce n'est pas bloquant, et c'est à faire trancher par Wilfrid, puisque c'est hors de
l'ordre du 06.11.

## Fichiers

- `zz-relecture-rpc-pglite.test.js` : mes cas Q1 à Q8 (parité, DST, NBSP, non ISO, table
  plus récente, ohne:, coût) ; sorties dans `rpc-q.txt`.
- `zz-relecture-rpc-bypass-pglite.test.js` : B1 à B3 (schicht_bestaetigen refusé, UPDATE
  direct accepté, refus et pendeln acceptés) ; sorties dans `rpc-b.txt`.
- `mutsql.sh` et `mutants-sql.txt` : le harnais et les 18 résultats.

| Mutant SQL | Tués |
|---|---|
| S1 filtre ôté de woche_bestaetigen | 1 |
| S2 égalité stand.am = envoi cachée | 1 |
| S3 jour courant traité comme passé | 3 |
| S4 exception « jour passé » ôtée | 3 |
| S5 sans stand → refus | 10 |
| S6 KV ignoré | 9 |
| S7 table ignorée | 2 (dont mon Q6, qui documente R-m1) |
| S8 table : toute semaine | 1 |
| S9 least au lieu de greatest | 1 |
| S10 sans lower() | 9 |
| S11 sans envoi → oui | 11 |
| **S12 semaine KV absente → oui** | **0 (survit)** |
| S13 juge ouvert à authenticated | 1 |
| S14 search_path ôté | 1 |
| S15 lundi en UTC | 3 |
| S16 index 15 au lieu de 16 | 7 |
| S17 bloc de rpc_schicht_antwort neutralisé (tête) | 3 |
| S18 juge appliqué aussi au refus et au pendeln (tête) | 2 |
