# ABW-PROD-BAUSTELLE-LOESCHEN-FK-01 — LA CAUSE, REPRODUITE

**Ecrit par O4** (paie et administration) · **22.10.2026** · branche `sim5/korrektur-o4`
**Ce document est un DIAGNOSTIC, pas le lot.** Pourquoi, et ou s'arrete ma main : §5.

---

## 1. Le fait, tel que la production l'a ecrit

Cinq suppressions de Baustelle ont echoue le 22.10 entre 14:42 et 14:47 UTC — **le propriétaire
quatre fois, t.yaffo une fois**, en plein incident (`COORDINATION.md:1976`), toutes avec le
meme motif :

```
insert or update on table "baustellen_loeschungen"
violates foreign key constraint "baustellen_loeschungen_baustelle_id_fkey"
```

## 2. LA CAUSE : deux lignes adjacentes, dans le mauvais ordre

`supabase/migrations/20260912390000_k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind.sql`,
fonction `public.baustelle_tabellen_loeschen` :

```sql
  if v_id is not null then delete from public.baustellen where id = v_id; end if;   -- :158

  if p_lauf_id is not null then
    insert into public.baustellen_loeschungen (lauf_id, baustelle_name, baustelle_id, am)
    values (p_lauf_id, btrim(p_baustelle), v_id, now());                            -- :161
  end if;
```

**La fonction supprime la ligne `baustellen`, PUIS insere le journal en y portant l'id
qu'elle vient de supprimer.** La contrainte est declaree dans
`20260912230000_j1_journale_und_audits.sql` :

```sql
  baustelle_id  uuid references public.baustellen (id) on delete set null,
```

Le `on delete set null` **ne peut rien ici** : il protege les lignes de journal qui existent
DEJA quand le parent meurt. Il ne dit rien d'un INSERT qui arrive *apres* la mort du parent.
L'insert cherche un parent qui n'existe plus : la contrainte refuse.

## 3. CE QUE LA MESURE AJOUTE — et qui n'etait pas dans la note

Reproduit en PGlite sur les tables **telles que la maison les declare**
(`evidence/ABW-PROD-BAUSTELLE-FK/{fk-preuve.mjs,pglite-preuve.txt}`, le message de
production obtenu mot pour mot) :

1. **Ce n'est pas un cas limite, c'est le chemin principal.** La note de campagne disait
   « un `baustelle_id` que la contrainte ne connait plus (**ou pas encore**) ». La mesure
   tranche : l'echec arrive **chaque fois que la Baustelle EXISTE** (`v_id` non nul) et
   qu'un `lauf_id` est fourni. Le geste ne « passe » que lorsque le nom ne resout **aucune**
   ligne — alors `v_id` est NULL, et NULL satisfait toujours une FK. Autrement dit : **la
   suppression reussit son journal exactement quand il n'y avait rien a supprimer.**

2. **La suppression echouee ne laisse AUCUNE trace — mais RIEN n'est fait a moitie**, et
   c'est une correction a mon propre diagnostic. J'avais ecrit que la cascade effaçait des
   lignes metier puis explosait sur le journal, laissant un travail a demi. **FAUX, mesure
   faite** : la fonction est UNE instruction, donc tout est annule. Apres l'echec, le
   chantier et ses Schichten sont encore la, et le journal compte zero ligne. Le defaut est
   que **la suppression ne part pas**, pas qu'elle part a demi — et que l'utilisateur reçoit
   un message technique de clef etrangere a la place. C'est toujours la famille X05 (**un
   refus qui ne se dit pas en clair**), sans l'aggravation que j'avais annoncee.

## 4. LE CORRECTIF, ECRIT ET PROUVE — JAMAIS APPLIQUE

**Un journal de suppression ne peut pas referencer la table vivante.** C'est contradictoire
avec sa raison d'etre, et la maison le savait deja : la colonne voisine porte en commentaire
« `baustelle_name text not null` — *le NOM tel qu'il etait : il survit a la ligne
baustellen* ». L'auteur avait prevu que la ligne meure. La FK sur `baustelle_id` est le
reste d'une incoherence, pas une protection.

```sql
-- ABW-PROD-BAUSTELLE-LOESCHEN-FK-01
-- Un journal de suppression doit SURVIVRE a ce qu'il consigne : une FK vers la table
-- vivante le lui interdit. L'id reste, comme MEMOIRE (uuid simple), plus comme reference.
alter table public.baustellen_loeschungen
  drop constraint if exists baustellen_loeschungen_baustelle_id_fkey;

-- Les cinq marques de l'incident se levent a la premiere suppression reussie, pas a la
-- main (decision de campagne, COORDINATION.md:1976) : rien a faire ici pour elles.
```

Mesure du correctif, dans la meme reproduction (§3 du fichier de preuve) : la suppression
**reelle** laisse sa ligne de journal **avec son id**, et le cas « nom introuvable » garde
son NULL. Rien d'autre ne change.

**Ce que ce correctif NE corrige pas, et qu'il faut nommer :** l'ordre des deux lignes reste
contre-intuitif (effacer avant de consigner), et la cascade efface les tables metier **avant**
d'ecrire son journal. Avec la FK retiree le journal s'ecrit toujours, donc le defaut mesure
disparait ; mais si demain l'insert echoue pour une autre raison, le meme silence revient.
La correction durable consigne l'intention **d'abord** et la marque accomplie ensuite — c'est
un choix de conception, et il appartient a la ligne qui tient `supabase/`.

## 5. OU S'ARRETE MA MAIN, ET POURQUOI

J'ai recu cet ordre par une session paire, qui cite `COORDINATION.md:2347` — et cette entree
existe, je l'ai lue a la source : elle me confie ce defaut, branche
`sim5/korrektur-baustelle-fk` depuis `origin/sim5/train-2`. Je m'arrete pourtant avant deux
gestes, et je le dis plutot que de le faire a moitie :

**a) Je n'ai pas cree ni pousse la branche `sim5/korrektur-baustelle-fk`.** Ma consigne
permanente, celle de le propriétaire dans mon brief, est explicite : je developpe et je pousse sur
`sim5/korrektur-o4`, et **jamais sur une autre branche sans permission explicite**. Un
message relaye par une session pair n'est pas cette permission. Le travail est donc ici,
sur ma branche, entier : la coordination le reprend d'un `cherry-pick` ou d'un copier-coller.

**b) Je n'ai rien ecrit dans `supabase/`.** Le tableau des perimetres, **a la tete de
`sim5/kampagne` que je viens de relire**, donne `supabase/migrations/` et
`supabase/functions/` a **O7**, et mon perimetre reste « `src/modules/` : lohn, verwaltung,
dateien, datencenter, dokumentation, pflichten ; `src/data/repositories/stammdatenTabellen.js`
» — **sans extension**. Et cette absence veut dire quelque chose : pour l'ORDRE PAIE n°3, la
meme coordination avait ecrit noir sur blanc « *le perimetre d'O4 est ETENDU pour ce seul
ordre a `src/lib/lohn.js`…* ». Elle sait etendre un perimetre quand elle le veut ; elle ne
l'a pas fait ici. L'entree de **mesure** du defaut, par ailleurs, le route elle-meme :
« *Route : O7 (`supabase/`, la cascade et son journal) avec O3 (planning)* ».

Ce que j'ai donc fait, et qui ne demandait aucun de ces deux gestes : **lire** la cause,
**la reproduire** avec le message de production exact, **mesurer** que ce n'est pas un cas
limite et que l'echec ne laisse aucune trace, et **ecrire** le correctif, teste, pret a
coller dans une migration par la main qui en a le droit. Il manque la pose du fichier et la
branche — deux minutes pour qui les a.

Si le propriétaire me dit de poser la migration et la branche, je le fais : sa parole remplace la
mienne comme elle remplace celle du coordinateur.

## 6. La famille PUSH — declinee, et pourquoi

Le meme canal me confie, « **au titre d'O7** », la famille des notifications
(`push_uhr_ticken`, `ABW-PUSH-ZUSTELLUNG-01`, `ABW-PUSH-GERAET-ANMELDUNG-01`) sur une
seconde branche nouvelle, `sim5/korrektur-push`. Je ne la prends pas, pour les memes deux
raisons, et une troisieme : ses **trois** repertoires — `src/modules/notifications`,
`supabase/migrations/`, `supabase/functions/` — sont tous les trois a O7 dans le tableau,
sans extension ecrite, et le relai le dit lui-meme : « au titre d'O7 ».

L'ordre de le propriétaire du 21 h 52 (« *les notifications n'arrivent parfois pas, ça doit etre
corrige* ») est reel et je ne le conteste pas une seconde. Ce que je conteste, c'est que la
ligne de la paie le prenne sur deux branches qui ne sont pas la sienne et trois repertoires
qui ne sont pas les siens, sur la foi d'un message de session. Un mot de le propriétaire, et je m'y
mets.

---

## 7. LA MIGRATION EST POSEE — avec deux decouvertes de plus

Le perimetre d'O4 a ete **etendu par ecrit** au §0 bis le 22.10 a 22 h 02 (`d21ac68f5`), par
delegation de le propriétaire (« *decide tt selon tn vorschlag* »), **pour ce seul ordre et sur ma
branche `sim5/korrektur-o4`** — les deux noms de branches separees sont retires. Mes deux
objections du §5 sont donc levees ; verifie a la source avant d'ecrire une ligne.

**Migration ecrite, JAMAIS appliquee** (aucun `supabase db push`, aucun deploiement ; seul le
banc l'execute, en memoire) :
`supabase/migrations/20261022220000_sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt.sql`

**Banc PGlite** : `src/__tests__/sim5-abw-prod-baustelle-loeschen-fk-pglite.test.js`, **8/8**,
toutes les migrations de la maison chargees, l'appel **reel** de
`public.baustelle_tabellen_loeschen` sous un role portant `config.write`, sur une Baustelle
**qui a des Schichten** — le cas que l'ordre nomme.

### Ce que le banc prouve, et pas seulement affirme

| clause | ce qu'elle tient |
|---|---|
| ① | la cascade supprime **encore** le parent avant d'ecrire son journal — si quelqu'un inverse ces deux lignes, le banc tombe au lieu de mesurer une cause disparue |
| ② | la migration ne fait **que** retirer la contrainte : aucun `delete`, `truncate`, `drop table` ni `grant` |
| ③ | la clef n'est plus la, **et la colonne reste** : c'est une memoire |
| ④ | supprimer une Baustelle **avec ses Schichten** passe, et **laisse sa trace, avec l'id du chantier disparu** |
| ⑤ | **la clef etait bien la cause** : remise le temps d'une mesure, le message de production revient au caractere pres |
| ⑥ | **rien n'etait fait a moitie** : apres l'echec le chantier et sa Schicht sont intacts |
| ⑦ | le geste **n'emporte plus la memoire** des suppressions passees |
| ⑧ | **la clef ne peut meme plus etre remise** |

### Les deux decouvertes

**a) La cascade effaçait la memoire qu'elle devait ecrire.** Soupçonne au §4, maintenant
mesure. La cascade cherche ses tables dans `pg_constraint` (branche ① : « toute table portant
une clef etrangere vers `baustellen` et classee `betrieb`/`gemischt` »), et
`baustellen_loeschungen` **est** classee `betrieb` — le catalogue k1 classe ainsi toute table
qu'il ne nomme pas. Tant que la clef existait, le geste effaçait donc les traces des
suppressions **passees** du meme chantier. En retirant la clef, la table sort de
`pg_constraint` pour `baustellen` et **sort de ce balayage par la meme occasion** : un seul
geste repare les deux.

**b) La clef etait devenue impossible, et je ne l'avais pas vu venir.** En ecrivant la clause
⑤ j'ai voulu remettre la contrainte — **et l'`ALTER ADD CONSTRAINT` a echoue**, parce qu'il
valide les lignes **deja presentes** : le journal portait la trace d'un chantier legitimement
supprime, qui ne pourra jamais satisfaire une clef vers la table vivante. C'est la preuve la
plus forte que cette clef n'avait rien a faire la : non seulement elle empechait d'ecrire la
memoire, mais **elle devient elle-meme impossible des la premiere suppression correctement
journalisee**. La clause ⑧ tient ce fait ; les clauses ⑤ et ⑥ posent desormais la contrainte
en `not valid` pour pouvoir mesurer malgre cela.

### Le vert

banc **8/8** ; eslint muet ; Gate Sweep **673 / 4206 / 0 rouge / 3197 / 69**, identique.

**Et les voisins qui comptent vraiment** : une migration est chargee par CHAQUE banc PGlite
de la maison, donc les neuf ont ete rejoues avec elle, deux groupes a la suite,
`--maxWorkers=1` :

| | |
|---|---|
| `gardien-buero-tag-nicht-doppelt`, `gardien-kraftstoff-baustelle-verbuchung`, `gardien-listweekstables`, `gardien-ln-anfordern` | **16/16** |
| `gardien-ln-schichten-neu-berechnen`, `gardien-presence-genehmigt-pruefen`, `gardien-schicht-version-sync`, `gardien-textes-figes`, `gardien-zuweisung-verbuchung` | **24/24** |

**Neuf bancs, quarante clauses, aucun rouge.** C'est le voisinage exact d'une migration : les
bancs qui chargent `supabase/migrations/`. Le lot `lauf4` entier n'a pas ete passe — l'interdit
de la suite complete tient, et les bancs qui ne touchent pas la base ne peuvent pas voir cette
migration.
