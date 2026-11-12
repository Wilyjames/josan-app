# ABW-STAGING-NOTIFICATIONS-LANGSAM-01 — la policy de la cloche appelle sa fonction une fois par ligne

**O4 · 22.10.2026 · branche `sim5/korrektur-o4` · famille push A19, maillon 2**

> ⚠ **CE LOT NE LIVRE AUCUNE MIGRATION, ET C'EST VOULU.** La cause est le texte
> d'une **policy**, c'est-à-dire un **droit**, et mon interdit est explicite :
> « tu ne touches à AUCUN droit ». Je livre donc la **mesure** et le **texte
> prêt à coller** (§6) pour qui porte ce périmètre. Ce que je peux prouver sans
> rien toucher, je le prouve ; ce que je ne peux pas écrire, je ne l'écris pas.

---

## 1. D'où vient ce lot, et ce que le dépôt en dit vraiment

**Écrit, donc opposable** — `COORDINATION.md:563-570` :

> les timeouts du staging existent « depuis le 21.10 à 08:29 UTC » et « leurs
> contextes nomment l'abonnement Realtime, la policy d'ÉCRITURE d'`app_state`
> (`app_state_schreibbar`, qui dépasse son budget *during startup*) et
> **`notifications`** »

avec, pour la campagne, une règle que ce lot applique à la lettre :

> « une écriture SIM5 qui ne passe pas au staging doit d'abord être départagée
> d'un **timeout de la policy** avant d'être écrite comme défaut de l'app »

**Relayé seulement** (session pair, non relisible par moi) : « notifications
85 ms ». Je ne m'appuie pas dessus ; la cause ci-dessous est lue dans le dépôt
et mesurée.

## 2. La cause

`public.eigene_meldungs_kanaele()` (`20260912200000`, l. 118) est
`language sql **stable** security definer`. Elle fait **trois** lectures de
`public.profiles` et **une** jointure sur `public.mitarbeiter`, pour rendre les
canaux du compte connecté (`konto:…`, `dispo:…`, `ma:…`, `global`).

La policy `notifications_select_an` l'appelle **nue** :

```sql
using (an is not null and an = any (public.eigene_meldungs_kanaele()))
```

PostgreSQL ne replie en constante que l'`IMMUTABLE`. Une fonction `STABLE`
appelée nue dans un `using` est **réévaluée à chaque ligne**.

## 3. Le chiffre

Mesuré en PGlite, lecteur **`banc_leser`, non superutilisateur** — sans quoi la
RLS serait contournée et le banc ne mesurerait rien. La fonction d'essai compte
ses propres appels par une séquence (`stable` ne peut pas écrire ; `nextval`,
si).

| forme | 50 lignes | 500 lignes | coût estimé (500) |
|---|---|---|---|
| `an = any (f())` — **celle de la maison** | **50 appels** | **500 appels** | 356,1 |
| `an in (select unnest(f()))` | **2 appels** | **2 appels** | 27,7 |

**O(n) contre O(1).** Et le plan le dit aussi : `Filter: (an = ANY (f()))`
d'un côté, `hashed SubPlan` de l'autre.

## 4. Pourquoi la maison ne l'avait pas corrigé — la vraie trouvaille

Le réflexe de la maison est d'envelopper : `(select auth.uid())`,
`(select public.authorize('dateien.write'))`,
`(select public.eigene_mitarbeiter_id())`. **Ce réflexe ne compile pas ici.**

```sql
using (an = any ((select public.eigene_meldungs_kanaele())))
--> ERROR:  operator does not exist: text = text[]
```

`= any ((select …))` est lu comme `ANY(sous-requête)` : Postgres attend des
**lignes** du type élément, reçoit un `text[]`, et refuse. Le wrapper habituel
était **inapplicable tel quel** — il faut passer par `unnest`. Un correctif
qu'on croit évident et qui ne compile pas est exactement ce qui fait abandonner
une optimisation. Clause ③ du banc.

## 5. L'ampleur : ce n'est pas un oubli isolé

**Neuf** policies sur **six** tables appellent cette fonction, **17 fois par
ligne** au total (plusieurs `qual` la citent deux fois ; deux policies la
portent dans leur `using` **et** dans leur `with check`) :

| table | policy | appels |
|---|---|---|
| `dateien` | `dateien_select_eigenes_portrait` | dans un `EXISTS` |
| `interne_post` | `interne_post_select` | 2, dont un `EXISTS` |
| `interne_post_empfaenger` | `interne_post_empfaenger_insert` | `EXISTS` (check) |
| `interne_post_empfaenger` | `interne_post_empfaenger_lesung` | 1 |
| `interne_post_empfaenger` | `interne_post_empfaenger_select` | 2, dont un `EXISTS` |
| `nachricht_lesungen` | `nachricht_lesungen_eigene` | 2 |
| `notification_quittungen` | `notification_quittungen_eigene` | 1 |
| **`notifications`** | **`notifications_select_an`** | **1 — le sujet** |
| `profilbilder` | `profilbilder_schreiben` | `using` + `with check` |

Les cas en `EXISTS` corrélé sont **pires** : une fois par ligne extérieure
**et** par ligne du balayage intérieur.

⚠ **Je me suis trompé une fois sur ce tableau**, et l'erreur est gardée dans le
banc : je comptais comme « enveloppées » les cinq policies dont le texte
contient `( SELECT …` — mais ce `SELECT` est un `EXISTS`, ou l'enveloppe d'une
**autre** fonction. `eigene_meldungs_kanaele()` y est nue elle aussi. Le compte
réel est **zéro enveloppée sur neuf**. J'avais aussi estimé 13 occurrences : il
y en a **17**.

## 6. Le texte prêt à coller — pour qui porte le périmètre des droits

**Vérifié** : appliqué comme migration jetable par-dessus tout le schéma de la
maison, ce texte **passe sans erreur**, et la clause ① du banc **rougit** (elle
mesure justement la forme nue).

```sql
-- ABW-STAGING-NOTIFICATIONS-LANGSAM-01 — la cloche n'appelle plus ses canaux
-- une fois par ligne. MÊME périmètre, MÊMES lignes visibles : seule l'ÉVALUATION
-- change (une fois par requête au lieu d'une fois par ligne).
-- Le wrapper habituel « (select f()) » ne compile pas pour un tableau
-- (text = text[]) : d'où `in (select unnest(...))`, qui donne un SubPlan haché.
drop policy if exists notifications_select_an on public.notifications;
create policy notifications_select_an on public.notifications
  for select to authenticated
  using (an is not null and an in (select unnest(public.eigene_meldungs_kanaele())));
```

Les autres policies du §5 se corrigent de la même façon, mais **une à une** :
celles en `EXISTS` demandent de sortir l'appel de la sous-requête, ce qui
n'est pas une substitution mécanique. Je ne les livre pas en bloc.

> ⚠ **Cette phrase disait « les HUIT autres », et c'était faux** — voir le §7,
> qui remesure avec le vrai critère : **six** autres portent un appel nu, car
> deux des neuf sont déjà entièrement enveloppées. Je corrige la phrase ici
> même plutôt que de laisser le §7 contredire le §6 : un lecteur pressé lit
> le premier chiffre qu'il croise, et celui-là était le mien.

## 7. Ce que ce lot prouve — et ce qu'il NE prouve pas

`src/__tests__/sim5-abw-notifications-rls-je-zeile-pglite.test.js` — **9
clauses, 9 vertes.**

- ① la policy installée (lue dans `pg_policies`, pas dans un fichier) appelle
  la fonction nue, là où sa voisine `notifications_select` enveloppe son
  `auth.uid()` ;
- ② l'inventaire des neuf policies et des 17 appels, **avec** la limite de son
  propre motif, écrite dans la clause ;
- ③ le wrapper naïf est refusé (`text = text[]`), la forme `unnest` passe ;
- ④ le compte : 50/50, 500/500 contre 2/2 ;
- ⑤ les deux plans ;
- ⑥ **aucun droit ne change** — sur les vraies lignes de `notifications` et
  pour deux comptes, les deux prédicats rendent la même chose **ligne à
  ligne**, et le compte voit bien quelque chose sans voir tout ;
- ⑦ les canaux rendus sont exactement ceux de la maison, email minusculé
  compris ;
- ⑧ **qui paie** : `push_uhr_ticken` est `security definer`, donc elle
  contourne la RLS et **ne paie pas** ce coût ;
- ⑨ la fonction est bien `STABLE` et touche `profiles` trois fois,
  `mitarbeiter` une fois, par appel.

**Ce qu'il ne prouve pas** : les millisecondes. PGlite en mémoire ne donne pas
les temps d'un Postgres hébergé sous charge, et je n'ai pas accès au staging.
Le banc donne le **nombre d'appels**, qui est la cause ; les millisecondes sont
la conséquence, à relever là où elles ont été vues.

## 8. Deux défauts distincts, à ne pas confondre

Le maillon 1 (`ABW-PUSH-UHR-CRON-DAUER-01`) est l'**empilement du cron** : un
verrou de ligne pris avant sa garde. Celui-ci est la **lecture client** de la
cloche. `push_uhr_ticken` étant `security definer`, le cron ne paie pas la RLS,
et la cloche ne paie pas le verrou. **Un seul correctif ne suffit pas**, et
croire le contraire ferait déclarer la famille close à moitié.

## 9. Ce qui vaudra preuve

Rien n'est appliqué. Au staging, après application par qui en porte le
périmètre : le temps d'une lecture de `notifications` par un compte connecté,
avant et après, sur le même nombre de lignes — et la disparition de
`notifications` de la liste des contextes de timeout citée au §1.

---

## 7. CORRECTION DE MA PROPRE MESURE — « 0 enveloppée sur 9 » était faux

**23.10.2026.** En préparant la fusion du train 2 j'ai remesuré l'inventaire
avec le **vrai** critère, et il contredit ce que ce document affirmait.

**Ce que je mesurais, et pourquoi c'était faux.** Mon critère était une
expression régulière qui ne connaissait que l'enveloppe **scalaire**
`( SELECT f() )` — celle dont le §3 montre qu'elle ne compile pas pour une
fonction qui rend un tableau. Elle ne reconnaissait donc **aucune** autre
forme d'enveloppe, d'où le « 0 sur 9 ». Le document le disait honnêtement
pour la policy de la cloche (« cette clause ne détecterait pas le correctif
proposé ») — mais il en tirait un inventaire global qui, lui, était faux.

**Le vrai critère**, celui que PostgreSQL applique : un appel est évalué une
seule fois par requête s'il se trouve **dans un sous-`SELECT`** (InitPlan ou
`hashed SubPlan`), quelle que soit la forme d'écriture. Je remonte donc tous
les groupes de parenthèses qui entourent l'appel et je regarde si l'un d'eux
commence par `SELECT`.

**Les chiffres, remesurés sur `pg_policies` (PGlite, toutes les migrations) :**

| | policies citant la fonction | appels | enveloppés | **nus** | policies avec ≥1 appel nu |
|---|---|---|---|---|---|
| état de cette branche | 9 | 17 | **4** | **13** | **7** |

**Deux policies étaient DÉJÀ entièrement enveloppées** et je les comptais à
tort comme payantes : `dateien.dateien_select_eigenes_portrait` et
`interne_post_empfaenger.interne_post_empfaenger_insert`.

**Ce que cela change pour `BLANC-O4-PUSH-01`.** Il annonçait « les **huit**
autres policies ». C'est faux deux fois : il y en a **sept** qui portent un
appel nu (la cloche comprise), donc **six** autres qu'elle, et **douze**
appels nus à reprendre une fois la cloche traitée — pas huit policies.

**Ce qui ne change pas :** le mécanisme (§3), le fait qu'une fonction `STABLE`
nue est appelée une fois par ligne, les mesures ③ à ⑨ du banc, et le texte de
policy du §6 — c'est, au mot près, la forme que le propriétaire a retenue.

Je corrige plutôt que de laisser le chiffre : un inventaire faux fait croire
qu'un chantier est plus grand qu'il n'est, et le prochain qui s'y met
cherchera deux policies qui n'ont rien à se reprocher.
