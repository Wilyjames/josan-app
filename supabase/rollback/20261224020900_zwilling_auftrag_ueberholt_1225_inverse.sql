-- Inverse de 20261224020900_zwilling_auftrag_ueberholt_1225 : zwilling_auftrag_aufraeumen revient à 20261223140000. Les ordres rangés gardent leur raison (aucune donnée supprimée).
create or replace function public.zwilling_auftrag_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_e int := 0;
  n_w int := 0;
  v_start timestamptz;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'ersetzt'),
         grund = 'Automatisch zurückgezogen: Ein neuerer Auftrag für dieselbe Sache ist offen.'
   where a.id in (select d.id from public.zwilling_auftrag_doppelt() d);
  get diagnostics n_e = row_count;
  select min(s.erste_am) into v_start from public.zwilling_auftrag_sicht s;   -- avant la première observation : rien n'est jugé
  if v_start is not null then
    with leben as (
      select a.geste, max(s.zuletzt_am) am from public.zwilling_auftrag_sicht s join public.zwilling_auftraege a on a.id = s.auftrag_id group by a.geste
    ), alt as (
      select a.id, coalesce(s.zuletzt_am, greatest(a.erstellt_am, v_start)) seit, a.geste
        from public.zwilling_auftraege a left join public.zwilling_auftrag_sicht s on s.auftrag_id = a.id
       where a.status in ('vorschlag', 'wartet_ja') and a.stufe in (2, 3) and not public.zwilling_blockaden_lohn(a.ablauf)
         and a.schluessel !~ '^(ereignis|v2dossier):'   -- la suite d'un Ablauf ou un dossier V2 : décidés par une personne, aucun passage ne les redit
         and exists (select 1 from leben l where l.geste = a.geste)
    )
    update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'),
           grund = 'Automatisch zurückgezogen: Der Anlass besteht nicht mehr.'
      from alt
     where alt.id = a.id
       and ((alt.seit < p_jetzt - interval '5 days' and exists (select 1 from leben l where l.geste = alt.geste and l.am > p_jetzt - interval '48 hours'))
         or (alt.seit < p_jetzt - interval '14 days' and exists (select 1 from leben l where l.am > p_jetzt - interval '48 hours')));
    get diagnostics n_w = row_count;
  end if;
  return jsonb_build_object('ersetzt', n_e, 'fakt_weg', n_w);
end;
$$;
revoke all on function public.zwilling_auftrag_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_aufraeumen(timestamptz) to service_role;
drop function if exists public.zwilling_auftrag_ueberholt(timestamptz);
