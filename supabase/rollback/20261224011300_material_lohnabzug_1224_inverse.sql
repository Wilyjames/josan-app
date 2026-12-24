-- Inverse von 20261224011300. Die Vorschläge des Materials gehen verloren : sind welche da, braucht es das ausdrückliche Ja
-- (set local josan.material_lohnabzug_inverse_erlaubt = 'ja'). Was der Lohn schon bestätigt hat, steht in seinem eigenen Schlüssel und bleibt.
do $$
begin
  if to_regclass('public.material_lohnabzuege') is null then return; end if;
  if coalesce(current_setting('josan.material_lohnabzug_inverse_erlaubt', true), '') <> 'ja' and exists (select 1 from public.material_lohnabzuege) then
    raise exception 'material_lohnabzuege ist nicht leer' using errcode = '55000';
  end if;
end $$;
drop function if exists public.material_abzuege_bestaetigt();
drop function if exists public.material_lohnabzug_zurueckziehen(text, text, text);
drop function if exists public.material_lohnabzug_vorschlagen(jsonb);
drop function if exists public.material_lohnabzug_liste();
do $$ begin if to_regclass('public.material_lohnabzuege') is not null then drop function if exists public.material_lohnabzug_zeile(public.material_lohnabzuege); end if; end $$;
drop function if exists public.material_lohnabzug_entscheid(text);
drop function if exists public.material_lohnabzug_verlust(text);
drop function if exists public.material_lohnabzug_material();
drop table if exists public.material_lohnabzuege;
do $$ begin if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'material_lohnabzuege'; end if; end $$;
