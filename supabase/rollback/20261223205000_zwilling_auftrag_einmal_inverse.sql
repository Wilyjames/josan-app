-- Inverse de 20261223205000_zwilling_auftrag_einmal.sql. Avant : éteindre la clé du client. Les ordres restent, seules les marques de réservation partent.
drop function if exists public.zwilling_auftrag_abschliessen(uuid, uuid, boolean, jsonb);
drop function if exists public.zwilling_auftrag_reservieren(uuid, int);
alter table public.zwilling_auftraege
  drop column if exists reserviert_marke, drop column if exists reserviert_von, drop column if exists reserviert_bis, drop column if exists reserviert_mal;
