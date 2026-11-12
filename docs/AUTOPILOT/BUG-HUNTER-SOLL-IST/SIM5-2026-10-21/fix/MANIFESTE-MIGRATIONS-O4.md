# MANIFESTE DES MIGRATIONS O4 — pour le train 3

**O4 — paie et administration · branche `sim5/korrektur-o4` · 23.10.2026**
Banc : `src/__tests__/sim5-o4-migrationen-zweimal-pglite.test.js` — **10 / 10**.
Preuve intégrale : `evidence/MANIFESTE-MIGRATIONS/vert.txt`.

> **Rien n'est appliqué. `supabase/functions/` n'est jamais déployé.** Ce
> manifeste décrit ce que les fichiers FERAIENT, mesuré sur PGlite — pas ce
> qu'ils ont fait sur une base réelle, où ils n'ont jamais tourné.

---

## 1. Elles sont CINQ, pas quatre

La demande relayée en nomme quatre : `20261022220000`, `221000`, `224000` et
`20261023000000`. **Il en manque une : `20261022223000`** — le maillon 3, celui
qui *compte* et *nomme* les destinataires (`ohne_empfaenger`, `unveraendert`,
et le motif estampillé avant la réclamation). C'est la plus substantielle des
cinq ; la laisser hors du manifeste l'aurait fait entrer au train sans
description. La clause ⑨ du banc la garde nommément.

| # | migration | ce qu'elle change | taille |
|---|---|---|---|
| 1 | `20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql` | retire la clef étrangère `baustellen_loeschungen_baustelle_id_fkey` ; recommente la colonne | 80 l. |
| 2 | `20261022221000_sim5_push_uhr_ticken_ohne_stau.sql` | `push_uhr_ticken` : garde anti-chevauchement **avant** le verrou de ligne | 189 l. |
| 3 | `20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql` | `glocke_empfaenger`, `glocke_senden`, `push_faellige_beanspruchen` : N émises = N arrivées, et un refus se nomme | 308 l. |
| 4 | `20261022224000_sim5_push_probe_geht_sofort.sql` | `push_probe_anfordern` : l'essai part tout de suite | 105 l. |
| 5 | `20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql` | `notification_upsert` : une seule règle de longueur, idempotence sur le sens | 169 l. |

**L'ordre des noms est l'ordre d'application** (clause ⑩) : les horodatages
sont strictement croissants, donc le classement lexicographique de Supabase
suffit. Aucune n'a besoin d'être déplacée à la main — contrairement à la paire
`20260912160000` / `20260912180000` du dépôt, que le banc maison doit
réordonner.

---

## 2. Dépendances — mesurées, pas supposées

Chacune de mes cinq **remplace** un objet qu'une migration antérieure a créé.
Aucune ne crée de table, de type, d'index ni de colonne. La dernière
définition antérieure, relevée par recherche sur tout le dossier :

| ma migration | objet remplacé | sa dernière définition AVANT moi |
|---|---|---|
| 1 · `220000` | table `baustellen_loeschungen` (sa contrainte) | `20260912230000_j1_journale_und_audits.sql` |
| 2 · `221000` | `push_uhr_ticken(boolean)` | `20260925090000_push_kette_zustellung.sql` |
| 3 · `223000` | `glocke_empfaenger`, `glocke_senden` | `20261010110000_w532_glocke_tabellen.sql` |
| 3 · `223000` | `push_faellige_beanspruchen` | `20260925090000_push_kette_zustellung.sql` |
| 4 · `224000` | `push_probe_anfordern(text,text,text)` | `20260925090000_push_kette_zustellung.sql` |
| 5 · `20261023000000` | `notification_upsert(…9 paramètres)` | `20260925090000_push_kette_zustellung.sql`, **l.172** (celle qui porte `p_vor_start` — pas celle de `20260724100000`) |

**Entre elles, une seule dépendance d'ordre :** la n° 4 (`push_probe_anfordern`)
appelle `public.push_uhr_ticken(true)`, dont la n° 2 remplace le corps. Les deux
ordres fonctionnent — `create or replace` d'une fonction n'invalide pas ses
appelants, et PostgreSQL résout l'appel à l'exécution — mais **l'ordre des noms
donne le bon résultat sans y penser** : 221000 avant 224000. Les trois autres
sont indépendantes entre elles.

**Aucune ne dépend de `supabase/functions/`**, et réciproquement : le changement
de `notify/index.ts` (`slice(0,120)` → `slice(0,160)`) est *cohérent* avec la
n° 5 mais ne lui est pas nécessaire — la n° 5 coupe elle-même côté serveur, ce
qui est précisément son objet (clause ④bis du banc FZ-TUEV).

---

## 3. Idempotence — rejouée, pas promise

Protocole du banc, sur PGlite : on charge le dépôt **sans** mes cinq, on relève
les droits, on applique les cinq **une fois**, puis **une seconde fois de
suite**, et on relève tout de nouveau.

```
① les cinq s'appliquent une première fois            sans erreur
② et une SECONDE FOIS DE SUITE                       sans erreur
③ et le second passage ne change RIEN :
   pg_get_functiondef(push_uhr_ticken)   identique entre les deux passages
   pg_get_functiondef(notification_upsert) identique
   le garde pg_try_advisory_xact_lock de 221000       toujours là
   ohne_empfaenger / v_unver de 223000                toujours là
   push_uhr_ticken(true) de 224000                    toujours là
   la clef étrangère que 220000 retire                ne revient pas (0)
```

**Pourquoi elles le sont, structurellement :** quatre sont des
`create or replace function` (idempotent par définition), la cinquième est
`alter table … drop constraint IF EXISTS` suivi d'un `comment on column`
(idempotent aussi). Aucune n'insère de donnée, aucune ne fait de `create table`
sans `if not exists`, aucune ne dépend de l'état antérieur des données.

**Un rejeu qui « passe » en abîmant le corps serait pire qu'une erreur** —
c'est pourquoi la clause ③ compare le texte de la fonction entre les deux
passages, et pas seulement l'absence d'exception.

---

## 4. Les droits — et là, je corrige ce que j'aurais répondu

On me demande de confirmer qu'**aucune ne donne ni ne retire un droit**. À la
lettre, **c'est faux, et le banc l'a trouvé avant moi.**

### a) Ce qui est vrai, et mesuré

Quatre relevés comparés **avant** et **après** l'application (puis après le
second passage) :

| relevé | source | résultat |
|---|---|---|
| privilèges et `security definer` de chaque fonction de `public` | `pg_proc.proacl`, `prosecdef` | **identiques** (④) |
| privilèges des tables et drapeau RLS | `pg_class.relacl`, `relrowsecurity` | **identiques** (⑤) |
| liste complète des policies | `pg_policies` | **identique** — et il y en avait > 20 à ne pas toucher (⑥) |
| liste des rôles | `pg_roles` | **identique** (⑦) |

C'est une mesure, pas un `grep grant` : un `grep` ne voit pas ce que Postgres
*fait*. En particulier, une fonction **nouvelle** en `security definer`
recevrait `EXECUTE` à `PUBLIC` par défaut — elle apparaîtrait ici comme une
**ligne de plus**. Il n'y en a pas : mes cinq ne font que remplacer des
fonctions existantes, et `create or replace` conserve propriétaire et
privilèges.

### b) Ce qui est faux dans la phrase, et que je ne masque pas

**`20261022221000` contient UN verbe de droit**, à sa dernière ligne :

```sql
revoke execute on function public.push_uhr_ticken(boolean)
  from public, anon, authenticated, service_role;
```

- C'est une **restriction**, jamais un octroi. **Aucune des cinq ne contient de
  `grant`** — vérifié fichier par fichier (clause ⑧).
- Elle est reprise **mot pour mot** de la migration d'origine dont j'ai dérivé
  le corps (`20260925090000`, **l.670** — vérifiée à la source), et mon propre
  commentaire le disait déjà sur place : « Les droits sont repris à l'identique
  de la migration d'origine ».
- Son **effet mesuré est nul** : `proacl` est identique avant et après
  (clause ④), parce que le droit était déjà retiré.
- La maison la pose comme **ceinture** : `create or replace` conserve les
  privilèges d'une fonction qui existe, mais si celle-ci devait un jour être
  créée à neuf, elle naîtrait avec `EXECUTE` à `PUBLIC`.

« Son effet est nul » et « il n'y a pas de verbe de droit » sont deux phrases
différentes, et **seule la seconde serait un mensonge**. La clause ⑧ fige
exactement un `revoke`, dans exactement ce fichier : un ajout futur la rendra
rouge.

**Asymétrie assumée :** `224000` ne reprend *pas* le `revoke` équivalent de
`push_probe_anfordern` (qui existe dans la source, l.758), parce qu'il tombait
hors de la plage de lignes dont j'ai dérivé le corps. Ce n'est pas un trou :
`create or replace` conserve le privilège déjà retiré, et la clause ④ le
mesure.

---

## 5. Ce que ce manifeste ne couvre pas

- **Les cinq migrations de le propriétaire** qui précèdent sur cette branche
  (`20261016090000`, `20261016091000`, `20261016150000`, `20261016170000`,
  `20261018110000`) : elles ne sont pas de moi, je n'en réponds pas, et les
  rejouer pour conclure sur leur compte serait parler à sa place. Le banc les
  charge comme décor, il ne les juge pas.
- **Le staging et la production.** Le banc tourne sur PGlite : il prouve qu'une
  migration se rejoue et ne touche aucun droit sur un schéma, **pas** qu'elle
  est sans effet sur des données réelles. Les trois réserves tiennent : rien
  d'appliqué, rien de déployé, aucun droit touché.
- **Les concurrences.** PGlite est une session unique : un chevauchement de
  deux applications simultanées n'est pas représentable, et je ne le prétends
  pas mesuré.
