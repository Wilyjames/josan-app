-- Inverse von 20261224022200 : die beiden Tagebücher melden nicht mehr, die Liste ist wieder die von 20261224019300, die Lesung geht. Die Fristen des Servers, die DIESE Migration verbunden hat (Kommentar der Funktion), sind wieder gelöst. Kein Wert wird angefasst. Noch einmal ausführbar.
do $$
declare
  t text;
begin
  foreach t in array array['betriebswerte_verlauf', 'standardwerte_verlauf'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_97_zwilling_einstellung_ein on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_neu on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_weg on public.%I', t);
  end loop;
end $$;
create or replace function public.zwilling_einstellung_tabellen()
returns text[] language sql immutable set search_path = '' as $$
  select array['zwilling_frist', 'zwilling_soll', 'zwilling_regler_soll', 'zwilling_profilziel_soll', 'zwilling_schwelle_zahl', 'zwilling_stufe5', 'zwilling_autonomie',
               'zwilling_selbststaendigkeit', 'zwilling_ablauf_stufe', 'zwilling_schutz_regler', 'netz_motor_stufen', 'netz_motor_einstellungen', 'netz_signal_schwellen'];
$$;
do $$
declare
  g record;
  v_text text := obj_description(to_regprocedure('public.zwilling_einstellung_spuren_1225()'), 'pg_proc');
begin
  if v_text is null or to_regprocedure('public.zwilling_f2b_greffen_liste()') is null then return; end if;
  for g in select * from public.zwilling_f2b_greffen_liste() loop
    if strpos(v_text, btrim(g.marke)) > 0 then perform public.zwilling_f2b_entgreffen(g.fn, g.motiv, g.neu, g.marke); end if;
  end loop;
end $$;
drop function if exists public.zwilling_einstellung_spuren_1225();
create or replace function public.zwilling_frist_wirkt_int(p_art text, p_element text, p_hier int, p_einheit text,
                                                           p_projekt text default null, p_profil text default null)
returns int language sql stable security definer set search_path = '' as $$
  select case when p_hier is null then null
              else greatest(1, round(public.zwilling_frist_wirkt_num(p_art, p_element, p_hier::numeric, p_einheit, p_projekt, p_profil)))::int end;
$$;

