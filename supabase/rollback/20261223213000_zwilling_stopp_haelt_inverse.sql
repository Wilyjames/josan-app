-- Retour de 20261223213000 (jamais joué d'office) : les trois corps d'hier au caractère. Un ordre retenu garde son état et son délai ; vernetzung_tick d'hier le reprend. Aucune ligne effacée.
do $z5$
declare r record;
begin
  for r in select * from (values ('public.vernetzung_tick()', 'd28697f8b2d4f6a0126416314c3072db', 'da646351e488adc5c8a27eb13200143c'), ('public.zwilling_auftrag_nein(uuid,text)', '624fbd6266ac051f5fca9b65b6e49079', 'cd6d57c64fd6d0d5295f8837d923a47e'),
                                 ('public.zwilling_bereich_stopp_aufheben(text,text)', 'a354cd3d22546fcd151f71f948f45b52', '6dac4ff5f8a92ccf53495c3fdd9c9df3')) x(f, alt, neu) loop
    if (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure(r.f)) is distinct from r.alt and (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure(r.f)) is distinct from r.neu then
      raise exception 'inverse 20261223213000 : % porte un corps inconnu — rien n''est écrit', r.f using errcode = '55000';
    end if;
  end loop;
end
$z5$;

CREATE OR REPLACE FUNCTION public.vernetzung_tick()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $z5fn$
declare
  n int := 0;
begin
  if not public.vernetzung_ausfuehrer_an() then return 0; end if;
  update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now();
  get diagnostics n = row_count;
  return n;
end;
$z5fn$;

CREATE OR REPLACE FUNCTION public.zwilling_auftrag_nein(p_id uuid, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $z5fn$
declare
  s text;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  select status into s from public.zwilling_auftraege where id = p_id;
  return public.vernetzung_auftrag_schritt(p_id, array['vorschlag', 'wartet_ja', 'einspruch_frist'],
    case s when 'einspruch_frist' then 'einspruch' when 'vorschlag' then 'verworfen' else 'abgelehnt' end, p_grund, null);
end;
$z5fn$;

CREATE OR REPLACE FUNCTION public.zwilling_bereich_stopp_aufheben(p_domaene text, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $z5fn$
declare
  ich uuid;
  d text := btrim(coalesce(p_domaene, ''));
  g text := nullif(btrim(coalesce(p_grund, '')), '');
  v_n int;
begin
  if not public.zwilling_bereich_stopp_an() then raise exception 'Stopp je Bereich ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung startet einen Bereich wieder' using errcode = '42501';
  end if;
  if d in ('lohn', 'paie') then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if d not in ('verw', 'plan', 'terrain', 'res', 'komm', 'netz', 'geld', 'ln', 'projekte', 'notation') then raise exception 'Unbekannter Bereich' using errcode = '22023'; end if;
  if g is not null and char_length(g) > 300 then raise exception 'Grund zu lang (höchstens 300 Zeichen)' using errcode = '22023'; end if;
  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
  if v_n > 0 then
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', 'stopp:' || d, jsonb_build_object('gestoppt', true), jsonb_build_object('gestoppt', false), g, ich, 'chefin');
  end if;
  return jsonb_build_object('bereich', d, 'gestoppt', false, 'neu', v_n > 0);
end;
$z5fn$;

drop function if exists public.zwilling_stopp_halten();
alter table public.zwilling_auftraege drop column if exists gehalten_am;
