-- Inverse de 20261224018400 : la valeur d'avant revient là où celle de la migration vaut encore ; portes et suivi fermés ; le journal reste. Rejouable.
do $$
declare r record;
begin
  if to_regprocedure('public.geldwert_schreiben(text, numeric, text, integer, uuid)') is null then return; end if;
  for r in select distinct on (g.schluessel) g.* from public.geldwert_verlauf g where g.von is null and g.zurueck_am is null and g.grund = 'Anordnung des Chefs, 25.12.2026' order by g.schluessel, g.id desc loop
    if r.vorher is not null and public.geldwert_jetzt(r.schluessel) = r.nachher then perform public.geldwert_schreiben(r.schluessel, r.vorher, 'Migration zurückgenommen', null, null); end if;
    update public.geldwert_verlauf set zurueck_am = now(), grund = grund || ' (zurückgenommen)' where id = r.id;
  end loop;
end
$$;
drop trigger if exists trg_97_geldwerte_1225 on public.app_state;
-- le Fuhrpark n'avait pas de valeur à lui : le miroir s'en va, les Stammdaten valent. Une valeur venue du Fuhrpark reste.
do $$
declare r record;
begin
  if to_regprocedure('public.geldwerte_spiegeln()') is null then return; end if;
  for r in select * from (values ('verbrauch_auto', 'verbrauchAuto'), ('verbrauch_bus', 'verbrauchBus')) x(k, f) loop
    update public.app_state s set value = jsonb_set(s.value::jsonb, array['einstellungen', r.f], 'null'::jsonb)::text, version = coalesce(s.version, 0) + 1, updated_at = now()
     where s.key = 'state:fuhrpark' and s.value::jsonb #>> array['einstellungen', r.f] is not null
       and not exists (select 1 from public.geldwert_verlauf g where g.schluessel = r.k and g.grund in ('Bisher im Fuhrpark eingestellt', 'Im Fuhrpark eingestellt'));
  end loop;
end
$$;
drop function if exists public.tg_geldwerte_1225();
drop function if exists public.geldwerte_spiegeln();
drop function if exists public.geldwerte_lesen();
drop function if exists public.geldwert_setzen(text, numeric, text);
drop function if exists public.geldwert_zurueck(bigint);
drop function if exists public.geldwerte_darf(uuid);
drop function if exists public.geldwert_schreiben(text, numeric, text, integer, uuid);
drop function if exists public.geldwerte_messen();
drop function if exists public.geldwert_jetzt(text);
drop function if exists public.geldwert_zahl(text, numeric, numeric);
