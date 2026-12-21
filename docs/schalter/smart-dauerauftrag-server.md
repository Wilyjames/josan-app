# Interrupteur `smart.dauerauftrag_server` — les ordres permanents préparés par le serveur

État 12.11.2026 · M2.smart-f4 · PLAN SMART 1112, chantier CH12.
Migration `20261112420400_smart_dauerauftrag_server.sql` (numéro M2, à relire et poser par A.mig).
**Défaut : AUS** (clé absente). Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["smart.dauerauftrag_server"]` (lue par `public.smart_dauerauftrag_server_an()` côté serveur, par `readFromKarte()` côté client).

- **AUS** (absente, ou toute valeur autre que `ein`) :
  - les RPC du compte (`smart_dauerauftraege_lesen`, `smart_dauerauftrag_setzen`, `smart_vorbereitungen_lesen`, `smart_vorbereitung_antworten`) refusent `42501` ;
  - `smart_dauerauftraege_vorbereiten()` (le Takt pg_cron) rend `0` et n'écrit rien ;
  - le client n'appelle rien : l'onglet Heute de l'assistant est **octet pour octet** celui d'hier (les ordres restent sur l'appareil, `src/lib/assistent/dauerauftraege.js`).
- **EIN** (`'ein'`) :
  - chaque compte actif lit/pose SES ordres sur le compte (20 en cours au plus) ;
  - toutes les 15 min, pour chaque ordre `aktiv`, la dernière échéance passée (heure de Berlin) depuis la pose et depuis la dernière préparation donne **une** ligne `smart_vorbereitungen` « `wartet_auf_ja` » (jamais en double, jamais rattrapée en série) ;
  - l'onglet Heute montre le bloc « Vom Server vorbereitet » : `Ja, vorbereiten` (la préparation passe à `ja`, puis la phrase va dans la conversation où le geste demande encore son oui), `Nein`, et `Auf dem Konto sichern` (copie les ordres de l'appareil sur le compte ; rien n'est retiré de l'appareil).

**Aucune écriture métier sans oui** : la préparation et la réponse n'écrivent que dans `smart_vorbereitungen` (banc : empreinte de toutes les autres tables publiques identique).

## Droits

Rien n'est retiré à personne. Les deux tables sont neuves, RLS active **sans aucune policy**, aucun droit de table à `anon`/`authenticated` : seules les RPC `security definer` y touchent, chacune limitée à `auth.uid()` d'un profil actif. La préparation est réservée à `service_role` (pg_cron).

## Compter avant / après (LECTURE SEULE)

```sql
begin read only;
select (select value->>'smart.dauerauftrag_server' from public.app_config where key = 'read_from') as schalter;
select stand, count(*) from public.smart_dauerauftraege group by 1 order by 1;
select stand, count(*) from public.smart_vorbereitungen group by 1 order by 1;
select count(*) as wartet_seit_mehr_als_7_tagen from public.smart_vorbereitungen
 where stand = 'wartet_auf_ja' and faellig_am < now() - interval '7 days';
select jobname, schedule, active from cron.job where jobname = 'smart-dauerauftraege';   -- si pg_cron
rollback;
```

## Allumer / éteindre (agent de déploiement seulement)

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"smart.dauerauftrag_server":"ein"}'::jsonb where key = 'read_from';
-- AUS (retour immédiat : portes 42501, Takt à 0 ; les lignes restent, rien n'est effacé)
update public.app_config set value = value - 'smart.dauerauftrag_server' where key = 'read_from';
```

Le Takt peut rester planifié à AUS (il rend 0). Pour l'arrêter tout à fait (coordination seulement) : `select cron.unschedule('smart-dauerauftraege');`.

## Bancs

- `src/__tests__/smart-srv/dauerauftrag-pglite.test.js` — vrai Postgres (PGlite), monde team-t2k : AUS, vendredi 15 h Berlin → une préparation « wartet_auf_ja », aucune autre table écrite, oui unique, pause, heure d'été/hiver, compte voisin, anon, inactif, migration additive. Rouge sans la migration (`M_ROT=1`).
- `src/modules/assistent/__tests__/vorbereitungen-server.test.jsx` — onglet Heute : AUS identique, EIN monté, liste, gestes.
