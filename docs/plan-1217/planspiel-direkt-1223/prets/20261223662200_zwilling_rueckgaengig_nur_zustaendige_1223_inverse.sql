-- ZURÜCK zu 20261223662200 : die zwei Funktionen wieder wortgleich wie nach 662000. VOR der Umkehr von 662000 laufen lassen.
do $do$
declare v_def text;
begin
  v_def := pg_get_functiondef('public.zwilling_ja_garde(public.zwilling_auftraege,text)'::regprocedure);
  execute replace(v_def, $r$begin
  if a.status = 'ausgefuehrt' and p_nach in ('rueckgaengig', 'rueckgaengig_laeuft') and auth.uid() is not null and public.zwilling_ja_zustaendige_an() and not public.zwilling_rueck_darf(a) then   -- 662200
    raise exception '%', public.zwilling_ja_satz(a.ablauf, a.schritt, a.geste) using errcode = '42501';
  end if;
  if auth.uid() is null or p_nach not in$r$, $r$begin
  if auth.uid() is null or p_nach not in$r$);
  v_def := pg_get_functiondef('public.zwilling_ja_zeile(public.zwilling_auftraege)'::regprocedure);
  execute replace(v_def, $r$    when a.status = 'ausgefuehrt' and auth.uid() is not null and public.zwilling_ja_zustaendige_an()   -- 662200
    then (select jsonb_build_object('darf_rueckgaengig', d.x) || case when d.x then '{}'::jsonb else jsonb_build_object('entscheidet', public.zwilling_ja_satz(a.ablauf, a.schritt, a.geste)) end from (select public.zwilling_rueck_darf(a) x) d)
    else '{}'::jsonb end;$r$, $r$    else '{}'::jsonb end;$r$);
end
$do$;
drop function if exists public.zwilling_rueck_darf(public.zwilling_auftraege);
