# `read_from["bestaetigung.homonyme_getrennt"]` : PROPOSITION, NON POSÉE (AUS-07, M2.chef-serveur-2, 11.11.2026)

Constat : audit M2.audit-serveur AUS-07 (ancien AUDIT-BUSINESS K4 G43).
Banc : `src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js`, bloc « AUS-07 ». Il **prouve** le cas et décrit l'état d'aujourd'hui.
**Aucune migration, aucun interrupteur posé** (numéro 20261111429510 réservé, non utilisé).

## Ce qui a été mesuré
- La table `wochen_bestaetigungen` (20260912140000 l.355-371) **a** une colonne `mitarbeiter_id uuid` (nullable, indexée). Son unicité est `unique (woche_tag, namens_schluessel)` (l.369).
- **Personne n'écrit cette table directement.** C'est le miroir de `state:conf` et de `state:conf2` (KV). Elle est remplie par `uebernahme_bestaetigungen` / `_aenderungen` : dernière forme 20261103176500 l.400-450, déjà 20261031099520 l.52/78. Dans `src/`, aucun appel (`src/data/quellenRegister.js:381` seulement).
- **La source est clée par le NOM**, côté client : `wKey = (tag, name) => \`${tag}_${namensSchluessel(name)}\`` (`src/modules/bestaetigung/logic.js:57`). Cela fait 56 appels dans 22 fichiers de `src/`. Le client n'écrit **aucun** `maId` dans `state:conf`, et seulement des `sKey` (bloc/tag/pi) dans `conf2`.
- Le miroir retrouve `mitarbeiter_id` **par le nom** : `select m.id from mitarbeiter m where namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1`. Il ne regarde ni `aktiv` ni l'identité. Deux homonymes reçoivent donc **le même** `mitarbeiter_id`, au hasard (banc : une seule ligne, l'id de l'un des deux).
- Le chemin v2 par Schicht (`woche_bestaetigen` → `zuweisungen.mitarbeiter_id = eigene_mitarbeiter_id()`, 20261106150600) est, lui, **juste par identité**. Seule la confirmation de SEMAINE au KV (et son miroir) confond les homonymes.

## Pourquoi je ne migre pas
La correction demandée (un index unique partiel incluant `mitarbeiter_id`, et un trigger qui refuse sous interrupteur qu'une ligne d'un AUTRE `mitarbeiter_id` homonyme soit écrasée) serait **sans effet** :
- le miroir calcule le même `mitarbeiter_id` pour les deux homonymes, donc le trigger ne verrait jamais d'« autre » identité ;
- la clé KV est déjà commune : les deux homonymes écrivent **la même** entrée `state:conf`, avant même le serveur.

Elle serait aussi **risquée** :
- assouplir `unique (woche_tag, namens_schluessel)` casse les **10** clauses `on conflict (woche_tag, namens_schluessel…)` : 20260912140000 l.1236/1261/1295/1339, 20261031099520 l.63/90/128, 20261103176500 l.418/446/484. Le miroir lèverait alors une erreur 42P10 à chaque écriture de `state:conf`.

Une correction sûre exige donc d'abord **l'identité dans la source**.

## Proposition chiffrée (à arbitrer par A)
1. **Client** (rien n'est touché ici) : clé de semaine avec identité quand elle est connue, `\`${tag}_id:${maId}\``, et repli sur le nom pour les lignes historiques. À changer : `src/modules/bestaetigung/logic.js:57` (`wKey`) et ses 56 appels (22 fichiers, dont `bestaetigung/repository.js`, `rueck.js`, `befehle.js`, `einsatzsteuerung/planSenden.js`, `planStille.js`, `zeitbefund/*`, `durchfuehrung/*`, `notifications/*`, `legacy/App.jsx`). Lecture en double (`id:` puis le nom) pendant la transition. Aucune réécriture des données existantes.
2. **Serveur** (une migration, sous `read_from["bestaetigung.homonyme_getrennt"]`) :
   - le miroir (greffe de `uebernahme_bestaetigungen_aenderungen` et de `uebernahme_bestaetigungen`, motifs l.407-421 / 434-450) lit `mitarbeiter_id` depuis une clé `id:` ;
   - ajouter `create unique index … on wochen_bestaetigungen (woche_tag, mitarbeiter_id) where mitarbeiter_id is not null and source_key like 'conf:%_id:%'`, **sans** toucher à l'unicité existante. Les lignes `id:` portent un `namens_schluessel` distinct (`id:<uuid>`), donc l'unicité actuelle tient toujours ;
   - même traitement pour `bestaetigung_erinnerungen` (`unique (woche_tag, namens_schluessel, erinnert_am)`) et `bestaetigung_stufe(p_tag, p_name)`.
3. **Risques sur les données de prod** : aucun effacement ni réécriture. Les confirmations historiques des homonymes restent communes (on ne peut pas savoir a posteriori qui a cliqué). Le Verlauf et `event_log` peuvent aider si A veut les départager à la main.

## Comptage à faire par A (prod, LECTURE SEULE)
```sql
-- 1. homonymes actifs (même clé de nom)
select public.namens_schluessel(m.name) as nk, count(*) as n, array_agg(m.id order by m.id) as ids
  from public.mitarbeiter m
 where m.deleted_at is null and coalesce(m.aktiv, true)
 group by 1 having count(*) > 1 order by 2 desc, 1;

-- 2. confirmations de semaine qui les concernent (lignes partagées)
select w.woche_tag, w.namens_schluessel, w.mitarbeiter_id, w.bestaetigt_am, w.quelle
  from public.wochen_bestaetigungen w
 where w.namens_schluessel in (
         select public.namens_schluessel(m.name) from public.mitarbeiter m
          where m.deleted_at is null and coalesce(m.aktiv, true)
          group by 1 having count(*) > 1)
 order by w.woche_tag desc, w.namens_schluessel;
```
Si la requête 1 rend 0 ligne, le risque est nul aujourd'hui. Il ne devient réel qu'à l'embauche d'un homonyme, et la proposition peut alors attendre un lot client.
