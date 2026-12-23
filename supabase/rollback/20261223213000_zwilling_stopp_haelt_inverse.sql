-- Retour de 20261223213000 (jamais joué d'office) : les trois corps d'hier au caractère. Un ordre retenu garde son état et son délai ; vernetzung_tick d'hier le reprend. Aucune ligne effacée.
do $z5$
declare r record;
begin
  for r in select * from (values ('public.vernetzung_tick()', 'd28697f8b2d4f6a0126416314c3072db', 'da646351e488adc5c8a27eb13200143c'), ('public.zwilling_auftrag_nein(uuid,text)', '624fbd6266ac051f5fca9b65b6e49079', 'cd6d57c64fd6d0d5295f8837d923a47e'),
                                 ('public.zwilling_bereich_stopp_aufheben(text,text)', 'a354cd3d22546fcd151f71f948f45b52', '6dac4ff5f8a92ccf53495c3fdd9c9df3')) x(f, alt, neu) loop
    -- 20261223160000 (RECHTE-1223, avant ou après celle-ci) pose sa garde DANS zwilling_bereich_stopp_aufheben : ses trois passages, mot pour mot, sont ôtés avant de juger, jamais du corps lui-même
    if coalesce((select md5(replace(replace(replace(p.prosrc, E'  perform public.planspiel_tief_garde();   -- RECHTE-1223\n', ''), 'if public.planspiel_tief_zu(ich) then', 'if public.zwilling_regler_leitung(ich) is distinct from ''chefin'' then'),
         'ich, coalesce(public.zwilling_regler_leitung(ich), ''chefin''))', 'ich, ''chefin'')')) from pg_proc p where p.oid = to_regprocedure(r.f)), '') not in (r.alt, r.neu) then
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

-- ④ dans le corps EXISTANT, quel qu'il soit (celui d'hier ou celui de 20261223160000) : la garde des droits reste, droits et propriétaire aussi. Déjà fait : rien.
do $z5$
declare
  v_def text := pg_get_functiondef('public.zwilling_bereich_stopp_aufheben(text,text)'::regprocedure);
  v_alt text := $r$  if public.zwilling_schirm_an() then perform public.zwilling_stopp_halten(); end if;   -- Z5 1223 : l'heure du Stopp est notée avant qu'il disparaisse
  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
  if public.zwilling_schirm_an() then perform public.zwilling_stopp_halten(); end if;   -- Z5 1223 : chaque ordre reprend avec le délai qui lui restait
$r$;
  v_neu text := $r$  delete from public.zwilling_bereich_stopp s where s.domaene = d;
  get diagnostics v_n = row_count;
$r$;
begin
  if position(v_alt in v_def) = 0 and position(v_neu in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then raise exception 'inverse 20261223213000 : zwilling_bereich_stopp_aufheben a un autre texte que prévu — rien n''est écrit' using errcode = '55000'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z5$;

drop function if exists public.zwilling_stopp_halten();
alter table public.zwilling_auftraege drop column if exists gehalten_am;
