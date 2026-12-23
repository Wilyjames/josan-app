-- Inverse de 20261223158000. Avant : les ordres relevés pas encore partis redeviennent une question Ja / Nein (rien n'est effacé).
do $zu$
begin
  if to_regprocedure('public.zwilling_plafonds_gesten()') is not null then
    update public.zwilling_auftraege set status = 'wartet_ja', stufe = 3, einspruch_bis = null, entschieden_von = null, entschieden_am = null
     where stufe = 4 and status in ('einspruch_frist', 'faellig') and geste = any (public.zwilling_plafonds_gesten());
  end if;
end
$zu$;
drop function if exists public.zwilling_auftrag_hebung_halt(uuid, text);
drop function if exists public.zwilling_auftraege_heben(text[]);
drop function if exists public.zwilling_plafonds_gesten();
