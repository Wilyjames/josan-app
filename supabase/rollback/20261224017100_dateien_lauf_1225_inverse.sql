-- Rückweg zu dateien_lauf_1225. Er nimmt nur den Anruf weg, keine Datei : ausgelagerte Dateien VORHER zurückholen ('zurueck').
do $$
begin
  if exists (select 1 from public.kv_dateien_stand where ausgelagert_am is not null) then
    raise exception 'Es sind noch Dateien ausgelagert : zuerst kv_dateien_lauf_starten(''zurueck'', …)';
  end if;
end $$;
drop function if exists public.kv_dateien_lauf_starten(text, text, integer, boolean);
drop function if exists public.kv_dateien_lauf_nehmen(text);
drop function if exists public.kv_dateien_lauf_fertig(uuid, text[], jsonb);
drop table if exists public.kv_dateien_lauf;
delete from public.tabellen_klassen where tabelle = 'kv_dateien_lauf';
