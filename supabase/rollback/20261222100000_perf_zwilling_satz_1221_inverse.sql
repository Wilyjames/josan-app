-- =============================================================================
-- INVERSE de 20261222100000_perf_zwilling_satz_1221 (C2-VITESSE, 22.12.2026). Rend les corps d'hier, à l'octet :
--   zwilling_selbststaendigkeit_lesen (20261219650000) et zwilling_autonomie_einheitlich (20261217100000),
--   puis retire les trois fonctions neuves. Rien d'autre (aucune table, aucune donnée). Idempotent.
--   Plus simple encore : laisser la migration et remettre read_from["perf:zwilling_satz_1221"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.zwilling_selbststaendigkeit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_global int;
  v_vorschau jsonb;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  v_global := coalesce(public.zwilling_selbst_wert('global'), 2);
  v_vorschau := public.zwilling_selbst_vorschau();
  return jsonb_build_object(
    'global', v_global,
    'version', (select max(s.version) from public.zwilling_selbststaendigkeit s where s.bereich = 'global'),
    'bereiche', (select jsonb_agg(jsonb_build_object('bereich', b.b, 'stufe', public.zwilling_selbst_wert(b.b),
                                                     'wirksam', coalesce(public.zwilling_selbst_wert(b.b), v_global),
                                                     'aktionen', coalesce(n.n, 0))
                                  order by b.o)
                   from unnest(array['planung', 'terrain', 'leistung', 'projekte', 'geld', 'ressourcen', 'konformitaet', 'kommunikation', 'ablaeufe', 'zentral'])
                        with ordinality b(b, o)
                   left join (select public.zwilling_selbst_bereich(k.id) b, count(*)::int n from public.zwilling_katalog k
                               where k.art = 'aktion' group by 1) n on n.b = b.b),
    'lohn', 1,
    'vorschau', v_vorschau,
    'jetzt', v_vorschau -> (v_global - 1),
    'darf', public.zwilling_selbst_darf(ich));   -- 650000 D1
end;
$$;

create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  if public.zwilling_einheitlich_ensemble_an() then   -- C6 1217 : Stufe et plafond de TOUT le catalogue en une requête (zwilling_autonomie_stufen, 120800)
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), x.stufe), x.grenze),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, public.zwilling_netz_stufe(k.id) ns, a.stufe gesetzt_stufe, (a.katalog_id is not null) gesetzt,
                          s.stufe, s.grenze
                     from public.zwilling_katalog k
                     left join public.zwilling_autonomie a on a.katalog_id = k.id
                     left join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id
                   offset 0) x), '[]'::jsonb));
  end if;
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

drop function if exists public.zwilling_selbst_vorschau_satz_1221();
drop function if exists public.zwilling_katalog_satz_1221();
drop function if exists public.perf_zwilling_satz_1221_an();
