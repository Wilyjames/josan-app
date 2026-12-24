-- INVERSE de 20261224007900 : la liste des ordres comme avant (SRV2, 24.12.2026).
do $do$
declare
  v_def text; v_n int; r record;
begin
  if to_regprocedure('public.zwilling_auftraege_lesen(text[])') is null or position('20261224007900' in pg_get_functiondef('public.zwilling_auftraege_lesen(text[])'::regprocedure)) = 0 then return; end if;
  v_def := replace(pg_get_functiondef('public.zwilling_auftraege_lesen(text[])'::regprocedure), E'\r', '');
  for r in select * from (values
    (1, $q$  if v_ja then
    select coalesce(jsonb_object_agg(jsonb_build_array(t.ablauf, t.schritt, t.geste)::text, jsonb_build_object(
             'd', public.zwilling_ja_darf_fuer(auth.uid(), t.ablauf, t.schritt, t.geste), 's', public.zwilling_ja_satz(t.ablauf, t.schritt, t.geste))), '{}'::jsonb) into v_wer
      from (select distinct a.ablauf, a.schritt, a.geste
              from (select * from public.zwilling_auftraege x where p_status is null or x.status = any(p_status)
                     order by x.erstellt_am desc limit case when p_status is null then 200 else 1000 end) a
             where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'fehler', 'ausgefuehrt')) t;
  end if;
  return coalesce((select jsonb_agg(public.vernetzung_auftrag_basis_1224(a) || case
                       when not v_ja then '{}'::jsonb
                       when a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'fehler')
                         then (select jsonb_build_object('darf_entscheiden', w.v -> 'd', 'entscheidet', w.v -> 's') from (select v_wer -> (jsonb_build_array(a.ablauf, a.schritt, a.geste)::text) v) w)
                       when a.status = 'ausgefuehrt'   -- zwilling_rueck_darf : qui a décidé, qui a créé le dossier, ou qui peut décider
                         then (select case when a.entschieden_von is not distinct from auth.uid() or (a.schluessel like 'v2dossier:%' and a.erstellt_von is not distinct from auth.uid()) or (w.v ->> 'd')::boolean
                                           then '{"darf_rueckgaengig": true}'::jsonb else jsonb_build_object('darf_rueckgaengig', false, 'entscheidet', w.v -> 's') end
                                 from (select v_wer -> (jsonb_build_array(a.ablauf, a.schritt, a.geste)::text) v) w)
                       else '{}'::jsonb end order by a.erstellt_am desc)
$q$,
     $q$  return coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(a) order by a.erstellt_am desc)
$q$),
    (2, $q$declare
  ich uuid;
  v_ja boolean := auth.uid() is not null and public.zwilling_ja_zustaendige_an();   -- 20261224007900 : les conditions de zwilling_ja_zeile, une fois
  v_wer jsonb := '{}'::jsonb;   -- 20261224007900 : (Ablauf, pas, geste) → qui décide ; la même réponse pour tous les ordres de ce geste
begin
$q$,
     $q$declare
  ich uuid;
begin
$q$)
  ) x(nr, alt, neu) order by nr loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224007900 : Stelle % steht % mal in zwilling_auftraege_lesen, erwartet 1 : nichts geändert', r.nr, v_n; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
  drop function if exists public.vernetzung_auftrag_basis_1224(public.zwilling_auftraege);
end
$do$;
