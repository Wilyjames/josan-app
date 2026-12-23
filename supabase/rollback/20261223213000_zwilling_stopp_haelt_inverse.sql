-- Retour de 20261223213000 (jamais joué d'office) : les trois corps d'hier au caractère. Un ordre retenu garde son état et son délai ; vernetzung_tick d'hier le reprend. Aucune ligne effacée.
do $z5$
declare r record;
begin
  for r in select * from (values ('public.vernetzung_tick()', 'd28697f8b2d4f6a0126416314c3072db', 'da646351e488adc5c8a27eb13200143c'), ('public.zwilling_auftrag_nein(uuid,text)', '624fbd6266ac051f5fca9b65b6e49079', 'cd6d57c64fd6d0d5295f8837d923a47e')) x(f, alt, neu) loop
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

-- 24.12.2026 : ce retour enlève SES deux lignes du corps d'aujourd'hui, au lieu de reposer celui du 23.12. ; la garde posée depuis par 20261223661000 reste.
do $z5$
declare
  v_def text := pg_get_functiondef('public.zwilling_bereich_stopp_aufheben(text,text)'::regprocedure);
  v_von text := $r$  if public.zwilling_schirm_an() then perform public.zwilling_stopp_halten(); end if;   -- Z5 1223 : l'heure du Stopp est notée avant qu'il disparaisse
  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
  if public.zwilling_schirm_an() then perform public.zwilling_stopp_halten(); end if;   -- Z5 1223 : chaque ordre reprend avec le délai qui lui restait
$r$;
  v_nach text := $r$  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
$r$;
begin
  if position('zwilling_stopp_halten' in v_def) = 0 then return; end if;   -- déjà ainsi
  if (length(v_def) - length(replace(v_def, v_von, ''))) / length(v_von) <> 1 then
    raise exception 'inverse 20261223213000 : public.zwilling_bereich_stopp_aufheben(text,text) porte un corps inconnu — rien n''est écrit' using errcode = '55000';
  end if;
  execute replace(v_def, v_von, v_nach);
end
$z5$;

drop function if exists public.zwilling_stopp_halten();
alter table public.zwilling_auftraege drop column if exists gehalten_am;
