-- =============================================================================
-- PLANSPIEL, DIREKT (C2-NICHT-GELESEN, 23.12.2026) — DIE ZAHLEN DER SIGNALE, für die ganze Stadt, in EINER Lesung.
-- Warum : `notifications` rend à chacun sa seule cloche (RLS), `zwilling_fakten` n'a pas de lecture directe, et
-- zwilling_fakten_lesen ne rend que MES faits (et écrit). La direction voyait donc soit rien, soit une part prise pour le tout.
-- Rend des NOMBRES seulement : par règle, les cas ouverts ; par type de Glocke, les messages des 30 derniers jours et le dernier instant.
--   Jamais un nom, un titre, un objet, un destinataire, un montant.
-- Mêmes faits que zwilling_fakten_lesen, réunis sur tous les profils du bureau (ouverts ; Kompass et assistants : vus depuis moins de 24 h).
--   `gesamt` : la règle a un fait d'ensemble (« 3 Belege offen ») ; `anzahl` est alors SON nombre, null s'il n'en porte pas.
-- STABLE, lecture seule, Geschäftsführung ou Administrator (42501 sinon). Aucune table neuve, aucune fonction redéfinie.
-- Inverse : supabase/rollback/20261223010000_planspiel_signale_zahlen_1223_inverse.sql
-- =============================================================================
create or replace function public.planspiel_signale_zahlen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.zwilling_darf_regeln(ich) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  return (
    with sicht as (
      select lower(case when z.quelle = 'kompass' then regexp_replace(z.id, '^kompass:', '') else z.id end) lid,
             coalesce(nullif(z.regel, ''), 'kette_schritt_wartet') regel, z.daten, z.frist, z.erste_am, z.id
        from public.zwilling_fakten z
       where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
         and (z.inhaber && public.zwilling_buero_profile()
              or (not z.geschuetzt and exists (select 1 from public.zwilling_katalog k
                    where k.id = z.katalog_id and public.zwilling_zeile_profile(k.profile) && public.zwilling_buero_profile())))
    ), je as (
      select s.regel, count(distinct s.lid) n,
             (array_agg(s.daten -> 'anzahl' order by s.frist nulls last, s.erste_am, s.id) filter (where s.lid ~ 'gesamt'))[1] g,
             bool_or(s.lid ~ 'gesamt') gesamt
        from sicht s group by s.regel
    )
    select jsonb_build_object(
      'faelle', coalesce((select jsonb_object_agg(j.regel, jsonb_build_object('gesamt', j.gesamt,
          'anzahl', case when not j.gesamt then to_jsonb(j.n) when jsonb_typeof(j.g) = 'number' then j.g else 'null'::jsonb end)) from je j), '{}'::jsonb),
      'meldungen', coalesce((select jsonb_object_agg(m.typ, jsonb_build_object('n', m.n, 'letzte', m.letzte))
          from (select n.typ, count(*) n, max(n.created_at) letzte from public.notifications n
                 where n.created_at > now() - interval '30 days' group by n.typ) m), '{}'::jsonb),
      'tage', 30, 'gelesen_am', now()));
end;
$$;
revoke all on function public.planspiel_signale_zahlen() from public, anon;
grant execute on function public.planspiel_signale_zahlen() to authenticated, service_role;
comment on function public.planspiel_signale_zahlen() is
  'Planspiel direkt (23.12.2026) : cas ouverts par règle et messages des 30 derniers jours par type, en nombres seulement ; Geschäftsführung ou Administrator ; lecture seule.';
