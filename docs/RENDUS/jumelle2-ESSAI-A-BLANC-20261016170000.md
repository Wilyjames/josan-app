# 20261016170000 : essai à blanc avant la pose — 0 dureté

Ordre de Wilfrid (24.10) : « joue le corps puis inscris, en commençant par le
staging ». Ce conteneur ne peut PAS joindre les mondes (mesuré, pas supposé) :

```
SUPABASE_DB_URL / DATABASE_URL / SUPABASE_ACCESS_TOKEN /
SUPABASE_SERVICE_ROLE_KEY / PGPASSWORD / POSTGRES_URL  — toutes vides
.env absent (seul .env.example existe) ;  CLI supabase absente
getent hosts db.sbiwnyrmfroabvnbjslj.supabase.co → aucune adresse
TCP 5432 → injoignable (serrure réseau)
```

Alors j'ai fait tout ce qui ne dépend pas des clefs : **jouer le fichier TEL
QUEL dans un Postgres jetable (PGlite), lui faire passer son propre contrôle
n°8, et exercer le déclencheur.** Voici la mesure.

```
1. le fichier joue              : OK
2. rejoue une seconde fois      : OK (idempotent)
3. controle n°8 sur ce corps    : [{"corrige":true}]
4. delete du corps              : 2 trouve(s)
   1) porte un where : delete from public.app_state_bereich_override where bereich is not null…
   2) porte un where : delete from public.app_state_bereich_override o where not exists ( select 1 from jsonb_each(v_re…
5a. cle etrangere, temoin intact: [{"bereich":"temoin","droles":["x"]}]
5b. JSON casse, ecriture passee : [{"bereich":"temoin","droles":["x"]}]
5c. droits poses                : [{"bereich":"buero","droles":["admin","chef"]},{"bereich":"lohn","droles":["chef"]}]
5d. buero retire, lohn maj      : [{"bereich":"lohn","droles":["chef","vize"]}]
5e. plus de schreibrechte       : []

VERDICT : le fichier se joue, se rejoue, passe le controle n°8, et le
declencheur fait ce que l en-tete annonce. 0 durete.
```

Ce que ça règle, et ce que ça ne règle pas :

- **Ça règle le risque de ma recommandation.** Rejouer le corps sur un monde
  vivant ne peut pas faire retomber le contrôle n°8 de `true` à `false` : le
  corps du dépôt le passe lui-même (ligne 3), et aucun de ses deux `delete` ne
  reste sans `where` (ligne 4). Donc si un monde portait un `where true` posé
  à la main dans l'urgence, le remplacer par le corps du dépôt conserve l'effet
  ET aligne le corps sur le fichier.
- **Ça ne règle pas** la question de ce que porte réellement le corps déployé :
  seul un `pg_get_functiondef` sur le monde le dit. C'est pour ça que le script
  ci-dessous relève le contrôle n°8 AVANT et APRÈS, et refuse d'inscrire la
  ligne si l'après n'est pas `true`.

Le déclencheur a bien les quatre comportements que l'en-tête annonce : une clef
étrangère ne touche à rien (5a), un JSON cassé ne bloque pas l'écriture (5b),
l'upsert écrit et les lignes périmées s'en vont — `temoin` disparaît en 5c,
`buero` en 5d —, et « plus de droits du tout » vide la projection ligne par
ligne nommée (5e).

## Le geste, prêt à jouer — staging d'abord

`poser-20261016170000.sh` (à côté de ce fichier) fait exactement les trois pas,
dans l'ordre, et s'arrête de lui-même si le second échoue :

```bash
./poser-20261016170000.sh staging    "postgresql://…"
./poser-20261016170000.sh produktion "postgresql://…" --guichet
```

Il relève le contrôle n°8, le compte du registre et la présence de la ligne
avant ; joue le fichier en une seule transaction (`--single-transaction`,
`ON_ERROR_STOP=1`) ; **refuse d'inscrire si le contrôle n°8 n'est pas `true`
après** ; puis inscrit par `supabase migration repair --status applied
20261016170000`, ou, si la CLI manque, par un `insert … on conflict do nothing`
dans `supabase_migrations.schema_migrations`. La production exige `--guichet` :
elle ne se pose que sur l'ordre de Wilfrid.

Une réserve sur le repli SQL : il n'écrit que `version` et `name`, pas
`statements`. `repair` est la voie propre ; le repli est là pour le cas où la
CLI manque, et il suffit à ce que le contrôle « dépôt 149 ↔ registre 149 »
dise vrai.

Après la pose, il reste UN geste que ni le script ni moi ne pouvons faire :
une écriture d'`app:stammdaten` **par l'API**, pas par SQL direct — c'est
exactement cette provenance qui avait masqué le bug au banc du train.
