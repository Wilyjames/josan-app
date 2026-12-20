-- Inverse de 20261217120500_vernetzung_wirkung.sql (VERNETZUNG V6). FICHIER GÉNÉRÉ par scripts/vernetzung/wirkung-bauen.mjs.
-- Rend à zwilling_auftrag_anlegen son corps de 20261217120400, puis retire vernetzung_wirkung_an. La table zwilling_ablauf_domaene reste.
create or replace function public.zwilling_auftrag_anlegen(p_geste text, p_ablauf text, p_schritt text, p_entwurf jsonb, p_stufe int,
                                                          p_schluessel text, p_einspruch_stunden int default 24)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_w int;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if btrim(coalesce(p_geste, '')) = '' or btrim(coalesce(p_schluessel, '')) = '' or char_length(p_schluessel) > 300 then
    raise exception 'Geste oder Schlüssel fehlt' using errcode = '22023';
  end if;
  if p_stufe is null or p_stufe < 2 or p_stufe > 4 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  if p_einspruch_stunden is null or p_einspruch_stunden < 1 or p_einspruch_stunden > 168 then raise exception 'Ungültige Frist' using errcode = '22023'; end if;
  v_w := (public.vernetzung_stufe(p_ablauf, p_schritt, null, null, null, 0) ->> 'wirksam')::int;
  if coalesce(v_w, 0) < p_stufe then raise exception 'Stufe zu hoch für diesen Schritt' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where schluessel = p_schluessel;
  if found then return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('neu', false); end if;
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
  values (p_schluessel, p_geste, p_ablauf, p_schritt, coalesce(p_entwurf, '{}'::jsonb), p_stufe,
          case p_stufe when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end,
          case when p_stufe = 4 then now() + make_interval(hours => p_einspruch_stunden) end, ich)
  returning * into a;
  return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('neu', true);
end;
$$;

drop function if exists public.vernetzung_wirkung_an(text);
