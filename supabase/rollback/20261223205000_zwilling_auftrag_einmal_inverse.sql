-- Inverse de 20261223205000_zwilling_auftrag_einmal.sql. Avant : éteindre la clé du client. Les ordres restent, seules les marques de réservation partent.
drop function if exists public.zwilling_auftrag_einmal_abschliessen(uuid, uuid, boolean, jsonb);
drop function if exists public.zwilling_auftrag_einmal_reservieren(uuid, int);
drop function if exists public.zwilling_stopp_haelt(public.zwilling_auftraege);
alter table public.zwilling_auftraege drop column if exists reserviert_marke, drop column if exists reserviert_mal;
-- reserviert_von et reserviert_bis servent aussi à 20261223420000 (P3) si elle est posée : elles restent alors
do $z5$ begin
  if to_regprocedure('public.zwilling_auftrag_reservieren(uuid)') is null then
    alter table public.zwilling_auftraege drop column if exists reserviert_von, drop column if exists reserviert_bis;
  end if;
end $z5$;
