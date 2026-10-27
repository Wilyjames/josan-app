-- =============================================================================
-- GLOCKE — LA PARITÉ KV ↔ TABLE DIT SES CAUSES (audit Welle 2, stade C, 27.10.2026)
-- =============================================================================
-- MESURÉ SUR LE STAGING (lecture seule, 27.10) : glocke_kv_paritaet() rendait
-- nur_kv 65 / nur_tabelle 239. Décomposé :
--   nur_kv 65      = 51 SANS DESTINATAIRE (an = ma:<ref> d'une personne sans
--                    compte : la table a une ligne PAR destinataire, elle ne
--                    peut pas les porter)
--                  + 14 JUMEAUX (même typ/titre/texte dans la table sous un
--                    AUTRE id : deux émetteurs du même avis, le serveur
--                    `dok-ablauf:<uuid>` et le client `dok-ablauf-ma:<ref>`)
--   nur_tabelle 239 = 107 ÉMIS PAR LE SERVEUR (absender_id null : le serveur
--                    n'écrit jamais le KV — attendu)
--                  + 132 émis par le client, non lus, absents du KV : retirés
--                    du KV seulement (journal notifications_zurueckgezogen),
--                    par des chemins qui réécrivaient state:notifv2 sans
--                    retirer la ligne (cascade, purge kw41, restauration,
--                    remise à zéro — corrigés dans la même livraison côté
--                    client).
-- Un critère de bascule fondé sur nur_kv/nur_tabelle bruts ne pouvait donc
-- jamais valoir 0. Cette version garde les deux comptes d'avant (même nom,
-- même sens) et AJOUTE leur décomposition ; la décision se prend sur
-- `nur_kv_echt` et `nur_tabelle_client`.
--
-- ROLLBACK : rejouer glocke_kv_paritaet de 20261026230400_glocke_ohne_kv.sql.
-- =============================================================================

create or replace function public.glocke_kv_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as materialized (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:notifv2' and public.kv_lesbar(a.value, 'liste')
  ), t as materialized (
    select quelle_id, bool_or(absender_id is not null) as vom_client
      from public.notifications
     where quelle_id is not null and zurueckgezogen_am is null and typ <> 'push_probe'
     group by quelle_id
  ), nk as materialized (
    select kv.eintrag_id, kv.daten,
           not exists (select 1 from public.glocke_empfaenger(kv.daten ->> 'an')) as ohne_empfaenger,
           exists (select 1 from public.notifications n
                    where n.zurueckgezogen_am is null and n.quelle_id is distinct from kv.eintrag_id
                      and n.typ = kv.daten ->> 'typ' and n.titel is not distinct from kv.daten ->> 'titel'
                      and n.text is not distinct from kv.daten ->> 'text') as zwilling
      from kv where not exists (select 1 from t where t.quelle_id = kv.eintrag_id)
  ), nt as materialized (
    select t.* from t where not exists (select 1 from kv where kv.eintrag_id = t.quelle_id)
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:notifv2' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'nur_kv', (select count(*) from nk),
    'nur_kv_ohne_empfaenger', (select count(*) from nk where ohne_empfaenger),
    'nur_kv_zwilling', (select count(*) from nk where not ohne_empfaenger and zwilling),
    'nur_kv_echt', (select count(*) from nk where not ohne_empfaenger and not zwilling),
    'nur_tabelle', (select count(*) from nt),
    'nur_tabelle_server', (select count(*) from nt where not vom_client),
    'nur_tabelle_client', (select count(*) from nt where vom_client))
$$;
revoke all on function public.glocke_kv_paritaet() from public, anon, authenticated;
