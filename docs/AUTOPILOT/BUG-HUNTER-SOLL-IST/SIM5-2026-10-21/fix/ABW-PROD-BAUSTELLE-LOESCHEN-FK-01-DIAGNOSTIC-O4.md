# ABW-PROD-BAUSTELLE-LOESCHEN-FK-01 — LA CAUSE, REPRODUITE

**Ecrit par O4** (paie et administration) · **22.10.2026** · branche `sim5/korrektur-o4`
**Ce document est un DIAGNOSTIC, pas le lot.** Pourquoi, et ou s'arrete ma main : §5.

---

## 1. Le fait, tel que la production l'a ecrit

Cinq suppressions de Baustelle ont echoue le 22.10 entre 14:42 et 14:47 UTC — **Wilfrid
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

2. **La suppression echouee ne laisse AUCUNE trace.** Dans le cas rouge, le journal compte
   **zero ligne**. L'utilisateur a demande une suppression, la cascade a deja efface des
   lignes dans les tables metier (la boucle `delete` tourne AVANT, l. 100-152), puis
   l'ecriture du journal explose — et il ne reste rien qui dise ce qui a ete tente. C'est la
   famille que je poursuis depuis X05 : **un refus qui ne se dit pas**, ici aggrave d'un
   travail a moitie fait.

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
permanente, celle de Wilfrid dans mon brief, est explicite : je developpe et je pousse sur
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

Si Wilfrid me dit de poser la migration et la branche, je le fais : sa parole remplace la
mienne comme elle remplace celle du coordinateur.

## 6. La famille PUSH — declinee, et pourquoi

Le meme canal me confie, « **au titre d'O7** », la famille des notifications
(`push_uhr_ticken`, `ABW-PUSH-ZUSTELLUNG-01`, `ABW-PUSH-GERAET-ANMELDUNG-01`) sur une
seconde branche nouvelle, `sim5/korrektur-push`. Je ne la prends pas, pour les memes deux
raisons, et une troisieme : ses **trois** repertoires — `src/modules/notifications`,
`supabase/migrations/`, `supabase/functions/` — sont tous les trois a O7 dans le tableau,
sans extension ecrite, et le relai le dit lui-meme : « au titre d'O7 ».

L'ordre de Wilfrid du 21 h 52 (« *les notifications n'arrivent parfois pas, ça doit etre
corrige* ») est reel et je ne le conteste pas une seconde. Ce que je conteste, c'est que la
ligne de la paie le prenne sur deux branches qui ne sont pas la sienne et trois repertoires
qui ne sont pas les siens, sur la foi d'un message de session. Un mot de Wilfrid, et je m'y
mets.
