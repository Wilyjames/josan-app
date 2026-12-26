# Vacuum de `app_state` : la fiche pour la nuit (K7, 26.12.2026)

**Pourquoi** : les fichiers sont sortis, mais la table garde leur place vide. `app_state` pèse 187,4 Mo pour 23,6 Mo de contenu.

**Mesuré au TEST le 26.12.** : environ 1,3 s, appel réseau compris. 80,6 Mo → 35,7 Mo. 1 023 lignes avant et après, même empreinte de tout le contenu.

**À attendre en production** : environ 160 Mo rendus, en quelques secondes (la table a moins de contenu qu'au TEST ; la durée exacte n'est pas mesurée).

**Place libre nécessaire** : la nouvelle table est écrite avant que l'ancienne parte, donc environ 25 Mo, plus autant de journal. Compter 60 Mo.

**Quand** : la nuit, hors de 0 h–2 h UTC (calcul de nuit) et de 03:53 UTC (`dateien-nacht`). 22:30 UTC convient. Pendant ces secondes, personne ne lit ni n'écrit dans `app_state`.

## Le texte

1. Avant, noter le résultat, et vérifier qu'aucune longue requête ne tourne :

```sql
select count(*) n, md5(string_agg(md5(key||coalesce(value,'')||coalesce(version::text,'')),'' order by key)) pruef, pg_total_relation_size('app_state') bytes from app_state;
select count(*) from pg_stat_activity where state <> 'idle' and xact_start < now() - interval '30 seconds' and pid <> pg_backend_pid();
```

La deuxième doit rendre 0 : sinon le vacuum attend, et toute l'app attend derrière lui.

2. Seul dans son envoi, sans autre instruction avant ou après (sinon il est refusé) :

```sql
vacuum full public.app_state;
```

3. Après : la première requête encore une fois. `n` doit être le même. `pruef` aussi, sauf si quelqu'un a enregistré entre-temps. `bytes` doit être vers 25 Mo. Puis ouvrir l'app et une pièce jointe.

**Si ça ne finit pas en une minute** : l'arrêter avec `pg_cancel_backend`. La table reste comme avant, rien n'est perdu.
