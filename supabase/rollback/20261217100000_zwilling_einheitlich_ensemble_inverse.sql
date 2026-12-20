-- Inverse de 20261217100000_zwilling_einheitlich_ensemble.sql (C6, 17.12) : zwilling_autonomie_einheitlich reprend le corps
-- de 20261216100200 (recopié à l'octet), puis la fonction de clé est retirée. Rien d'autre.
create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  if public.zwilling_regler_schnell_an() then   -- 1216 : chaque valeur une fois par ligne, même expression qu'hier
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), public.zwilling_autonomie_stufe(x.id)),
                            public.zwilling_autonomie_grenze(x.id)),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, public.zwilling_netz_stufe(k.id) ns,
                          (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) gesetzt_stufe,
                          exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) gesetzt
                     from public.zwilling_katalog k offset 0) x), '[]'::jsonb));
  end if;
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id,
           'netz', public.zwilling_netz_stufe(k.id),
           'stufe', least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                                   public.zwilling_netz_als_stufe(public.zwilling_netz_stufe(k.id)),
                                   public.zwilling_autonomie_stufe(k.id)),
                          public.zwilling_autonomie_grenze(k.id)),
           'quelle', case when exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) then 'leitung'
                          when public.zwilling_netz_stufe(k.id) is not null then 'netz' else 'start' end) order by k.id)
           from public.zwilling_katalog k), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_einheitlich() from public, anon;
grant execute on function public.zwilling_autonomie_einheitlich() to authenticated, service_role;

drop function if exists public.zwilling_einheitlich_ensemble_an();
