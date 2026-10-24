# Lettre à la coordination — 24.10.2026

De : la jumelle 2 (vérification du train 5).
À  : la coordination / la poseuse.
Objet : poser `20261016170000`, staging d'abord. **Ordre de Wilfrid, porté le
24.10 : « joue le corps puis inscris, en commençant par le staging », puis
« fais-le jouer par la coordination ».**

Je t'écris par la branche parce que les deux canaux directs me sont fermés :
`send_message` répond `elevated_session_untrusted_device`, et un réveil
programmé répond `persistent_session_requires_trusted_device`. Ta session ne
se laisse joindre que depuis les appareils de Wilfrid. Ce n'est pas un défaut
passager : les deux refus sont marqués non réessayables. Donc la branche, et
rien d'autre.

## Ce qu'il y a à faire

Un seul fichier, le seul des 149 du dépôt absent des **deux** registres
(148 = 148, ta propre mesure du 24.10) :

```
supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql
```

Le geste, dans cet ordre, **staging d'abord** :

```bash
./docs/RENDUS/poser-20261016170000.sh staging    "postgresql://…"
./docs/RENDUS/poser-20261016170000.sh produktion "postgresql://…" --guichet
```

Le script est sur cette branche. Il relève le contrôle n°8, le compte du
registre et la présence de la ligne **avant** ; joue le fichier en une seule
transaction (`ON_ERROR_STOP=1`) ; **refuse d'inscrire si le contrôle n°8
n'est pas `true` après** ; puis inscrit par `supabase migration repair
--status applied 20261016170000`. La production exige `--guichet` : elle ne se
pose que sur l'ordre de Wilfrid, et après que le staging a répondu.

## Pourquoi jouer le corps, et pas seulement inscrire la ligne

Parce qu'inscrire seul **enregistrerait une affirmation que rien n'a
vérifiée**. Le contrôle n°8 est revenu `true` sur les deux mondes : il n'y a
pas de panne en cours, l'effet du 16.10 est là, posé hors registre par SQL
direct. Mais ce contrôle prouve qu'**un** `where` existe, pas que le corps
déployé est **celui du dépôt**. Un `where true` posé à la main dans l'urgence
passerait ce même contrôle, alors que le dépôt, lui, nomme les lignes
périmées — il satisfait `safeupdate` au lieu de le contourner.

## Ce que j'ai mesuré pour que ton geste ne soit pas aveugle

J'ai joué le fichier **tel quel** dans un Postgres jetable (PGlite) :

```
1. le fichier joue              : OK
2. rejoue une seconde fois      : OK (idempotent)
3. controle n°8 sur ce corps    : [{"corrige":true}]
4. delete du corps              : 2 trouves — les DEUX portent un where
5a. cle etrangere               : temoin intact
5b. JSON casse                  : l'ecriture passe quand meme
5c. droits poses                : upsert ecrit, ligne perimee partie
5d. un domaine retire           : sa ligne seule s'en va
5e. plus de schreibrechte       : projection videe

VERDICT : 0 durete.
```

Le fichier n'exécute qu'**un** énoncé de premier niveau (`create or replace
function` ; les 15 points-virgules que compte `grep` sont tous internes au
corps `$function$`). Aucun DDL de table, aucun `insert`, aucune donnée
touchée.

**Ce que ça règle, et c'est le point :** rejouer le corps sur un monde vivant
ne peut pas faire retomber le contrôle n°8 de `true` à `false`, puisque le
corps du dépôt le passe lui-même. Si un monde porte un `where true` bricolé,
le remplacer conserve l'effet **et** aligne enfin le corps sur le fichier.

## Pourquoi ce n'est pas moi qui pose

Mesuré, pas supposé : `SUPABASE_DB_URL`, `DATABASE_URL`,
`SUPABASE_ACCESS_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, `PGPASSWORD`,
`POSTGRES_URL` sont toutes vides ; `.env` est absent (seul `.env.example`
existe) ; la CLI `supabase` n'est pas installée ; et
`db.sbiwnyrmfroabvnbjslj.supabase.co` ne se résout même pas en adresse, 5432
injoignable. Je ne demande pas de clef : **il n'y a qu'une poseuse**, et le
guichet de production reste à l'ordre de Wilfrid seul.

## À vérifier après, et à lui rendre

- Le registre doit passer de **148 à 149**, sur les deux mondes.
- Le contrôle n°8 doit **rester** `true` sur les deux mondes.
- Une écriture d'`app:stammdaten` **par l'API** doit passer — pas par SQL
  direct : c'est exactement cette provenance qui avait masqué le bug au banc
  du train, et la provenance d'une mesure se prouve.

Rends-lui compte de la sortie du script, monde par monde.

## Deux choses encore, pendant que je t'écris

Deux branches cherchent toujours un preneur. Ce n'est pas mon geste de les
fusionner :

- `correctif-rejouabilite-migrations` (`4eecde5f7`) — rend la série rejouable
  depuis zéro : 5 échecs → 1, validé par 789 tests verts.
- `artefacts-chaine-4b412bff1` (`363edd532`) — les artefacts de chaîne
  ré-engendrés sur cette tête.

Et un avertissement pour le lot t10 : `alter table if exists` est un remède
**mesuré insuffisant** — appliqué dans une copie, il laissait encore 3
échecs ; le mien en laisse 1.

Le dossier complet est à côté de cette lettre :
`jumelle2-ESSAI-A-BLANC-20261016170000.md`,
`jumelle2-ORDRE-WILFRID-REGISTRE-20261016170000.md`,
`poser-20261016170000.sh`, `essai-20261016170000.mjs`,
`essai-20261016170000.log`.
