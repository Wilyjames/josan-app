-- =============================================================================
-- 20261224010700 · DER STATISTIKER SIEHT DIE PREISE DES MIETMATERIALS (A4, 24.12.2026 ; ja des Chefs, 18:44, Punkt 9 seiner Liste).
-- =============================================================================
-- Bisher (geld_sicht.material, 20261111109100) kommen die Mietpreise bei ihm nicht an : die Rentabilität sagte « Mietmaterial nicht
-- gemessen ». Das Recht material.miete_geld wäre zu weit : es öffnet auch Kaution, Mietschein und die Kaution-Glocke.
--  ① Ein eigenes, engeres Recht : material.miete_preis_lesen, vergeben an die Rolle statistiker und an niemanden sonst
--     (der Administrator bekommt von selbst jedes Recht ; er sah diese Preise schon).
--  ② Eine Lesetür : statistik_mietpreise_lesen() gibt je Mietvorgang NUR id, Preis und die Nebenkosten, die Kosten sind (Art und Betrag :
--     Lieferung, Abholung, Versicherung, Reinigung, Sonstiges). Keine Kaution, kein Mietschein, kein Vermieter, kein Text, keine Person.
--     Ohne das Recht : null, kein Fehler.
-- state:material, seine Lesematrix und alle anderen Profile bleiben, wie sie sind. Nichts wird geschrieben außer Katalog und Vergabe.
-- Wiederholbar : das Recht wird nur beim ersten Mal vergeben ; nimmt es der Administrator später weg, bleibt es weg.
-- Inverse : supabase/rollback/20261224010700_statistik_mietpreise_1224_inverse.sql.
-- =============================================================================
do $recht$
begin
  if not exists (select 1 from public.rechte_katalog where recht = 'material.miete_preis_lesen') then
    insert into public.role_permissions (rolle, permission) values ('statistiker', 'material.miete_preis_lesen') on conflict do nothing;
  end if;
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('material.miete_preis_lesen', 'sonder', 'Material', 'Mietmaterial: Preise in der Statistik',
     'Die Rentabilität rechnet mit den Mietpreisen und den Nebenkosten des Mietmaterials. Kaution und Mietschein bleiben verborgen. Nur lesen.',
     array['statistiker']::text[], array[]::text[])
  on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label, erklaerung = excluded.erklaerung,
    standard = excluded.standard, unentziehbar = excluded.unentziehbar;
end
$recht$;

create or replace function public.statistik_mietpreise_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
begin
  if not coalesce(public.hat_recht('material.miete_preis_lesen'), false) then return null; end if;
  select nullif(a.value::text, '')::jsonb -> 'miete' into v from public.app_state a where a.key = 'state:material';
  if jsonb_typeof(v) is distinct from 'array' then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', m.e -> 'id', 'preis', m.e -> 'preis', 'nebenkosten', coalesce((
             select jsonb_agg(jsonb_build_object('art', n.e -> 'art', 'betrag', n.e -> 'betrag') order by n.n)
               from jsonb_array_elements(case when jsonb_typeof(m.e -> 'nebenkosten') = 'array' then m.e -> 'nebenkosten' else '[]'::jsonb end) with ordinality n(e, n)
              where n.e ->> 'art' in ('lieferung', 'abholung', 'versicherung', 'reinigung', 'sonstiges')), '[]'::jsonb)) order by m.n)
      from jsonb_array_elements(v) with ordinality m(e, n)
     where jsonb_typeof(m.e) = 'object' and nullif(m.e ->> 'id', '') is not null), '[]'::jsonb);
end;
$$;
comment on function public.statistik_mietpreise_lesen() is
  'A4 24.12.2026 (Chef 18:44, Punkt 9) : Mietpreise und Nebenkosten ohne Kaution, nur mit material.miete_preis_lesen ; sonst null.';
revoke all on function public.statistik_mietpreise_lesen() from public, anon;
grant execute on function public.statistik_mietpreise_lesen() to authenticated, service_role;
