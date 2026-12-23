-- Inverse de 20261223140000. La table zwilling_auftrag_sicht reste (aucune donnée supprimée) ; les ordres retirés gardent leur raison.
-- À jouer APRÈS l'inverse de 20261223142000 (elle appelle ces fonctions).
create or replace function public.zwilling_auftraege_lesen(p_status text[] default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(a) order by a.erstellt_am desc)
                     from (select * from public.zwilling_auftraege x where p_status is null or x.status = any(p_status)
                            order by x.erstellt_am desc limit 200) a), '[]'::jsonb);
end;
$$;
drop function if exists public.zwilling_auftrag_fehler_klaeren(uuid, text);
drop function if exists public.zwilling_auftrag_vorschlag_ja(uuid);
drop function if exists public.zwilling_auftrag_aufraeumen(timestamptz);
drop function if exists public.zwilling_auftrag_doppelt();
drop function if exists public.zwilling_auftraege_gesehen(text[]);
drop function if exists public.zwilling_blockaden_lohn(text);
drop function if exists public.zwilling_blockaden_schalter(text);
