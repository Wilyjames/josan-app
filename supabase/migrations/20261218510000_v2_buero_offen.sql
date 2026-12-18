-- ============================================================
-- V2 · BÜRO (fenêtre P, 18.12.2026, Lot « Büro / Strategie ») — le lecteur des étapes ouvertes de TOUT le bureau,
-- pour le scénario « Was bleibt liegen, wenn im Büro jemand fehlt? » (concept 11.2, E1-423).
-- CLÉ concept:v2_zwilling_echt_1218 (read_from, AUS par défaut) : AUS → 55000, rien n'est lu.
-- zwilling_buero_offen_lesen() : STABLE, LECTURE SEULE (aucune écriture : ni klingel, ni spiegeln — contrairement à
--   zwilling_fakten_lesen qui ne rend que MES faits et écrit). Garde zwilling_buero_garde (bureau seulement : 42501 sinon).
--   Rend : les profils du bureau avec leurs comptes (id, nom : visibles par tout profil du bureau) et leur Vertretung
--   (zwilling_vertretung, réglée au niveau du PROFIL) ; les faits ouverts (zwilling_fakten.offen) avec le LIBELLÉ DE LEUR
--   LIGNE DE CATALOGUE (zwilling_katalog.eintrag — jamais le titre libre du fait ni ses données, qui peuvent porter un nom,
--   un motif ou un montant), leur échéance, leur gravité, les profils de la ligne (zwilling_zeile_profile) et l'inhaber.
--   PAIE : le profil « lohn » n'est pas rendu, et aucun fait dont la ligne ou l'inhaber touche « lohn » n'est rendu.
--   Aucune absence n'est lue : l'absence est le CHOIX du scénario, fait à l'écran.
-- Aucune table neuve, aucune fonction existante redéfinie. Inverse : supabase/rollback/20261218510000_v2_buero_offen_inverse.sql.
-- ============================================================
create or replace function public.v2_zwilling_echt_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_zwilling_echt_1218' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_zwilling_echt_an() from public, anon, authenticated;
grant execute on function public.v2_zwilling_echt_an() to service_role;

create or replace function public.zwilling_buero_offen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_zwilling_echt_an() then raise exception 'Büro-Zwilling (echte Daten) ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_buero_garde();
  return jsonb_build_object(
    'profile', coalesce((select jsonb_agg(jsonb_build_object(
        'profil', u.b,
        'konten', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', coalesce(nullif(btrim(p.name), ''), '—')) order by coalesce(nullif(btrim(p.name), ''), '—'), p.id)
                              from public.profiles p where p.id = any (public.zwilling_profil_konten(u.b))), '[]'::jsonb),
        'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = u.b and v.vertretung is distinct from 'lohn'))
      order by u.o)
      from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
     where u.b <> 'lohn'), '[]'::jsonb),
    'offen', coalesce((select jsonb_agg(jsonb_build_object(
        'id', z.id, 'titel', coalesce(nullif(btrim(k.eintrag), ''), 'Offener Punkt ohne Katalogzeile'), 'frist', z.frist, 'schwere', z.schwere,
        'profile', to_jsonb(public.zwilling_zeile_profile(k.profile)), 'inhaber', to_jsonb(z.inhaber), 'domaene', k.domaene)
      order by z.frist nulls last, z.erste_am, z.id)
      from public.zwilling_fakten z
      left join public.zwilling_katalog k on k.id = z.katalog_id
     where z.offen
       and not ('lohn' = any (z.inhaber))
       and not ('lohn' = any (coalesce(public.zwilling_zeile_profile(k.profile), '{}'::text[])))), '[]'::jsonb),
    'tag', (now() at time zone 'Europe/Berlin')::date,
    'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_buero_offen_lesen() from public, anon;
grant execute on function public.zwilling_buero_offen_lesen() to authenticated, service_role;

comment on function public.zwilling_buero_offen_lesen() is
  'V2 Büro (18.12, fenêtre P) : faits ouverts de tout le bureau + profils, comptes, Vertretung ; lecture seule ; bureau seulement ; sans paie ; clé concept:v2_zwilling_echt_1218.';
