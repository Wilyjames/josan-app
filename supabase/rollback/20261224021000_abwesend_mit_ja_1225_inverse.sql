-- INVERSE de 20261224021000_abwesend_mit_ja_1225 : la liste à deux pas, le passage du serveur d'avant, le plafond d'avant et le niveau d'avant (gardés dans zwilling_plafonds_vorher).
create or replace function public.zwilling_fund_neu_gesten()
returns text[] language sql immutable set search_path = '' as $$
  select array['ln.ln.anfordern.lnAnfordern', 'pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen'];
$$;
revoke all on function public.zwilling_fund_neu_gesten() from public, anon, authenticated;
grant execute on function public.zwilling_fund_neu_gesten() to service_role;

do $tick$
declare v text; a constant text := $z$  if public.stufe4_bereich_haelt('plan') then return jsonb_build_object('lauf', 'stopp'); end if;
  if public.zwilling_planung_an() and public.zwilling_auto_fehlt('D1.app.abwesenheitAbgleich', 'app.abwesenheitAbgleichen') then return jsonb_build_object('lauf', 'frage'); end if;   -- 20261224021000$z$; b constant text := $z$  if public.stufe4_bereich_haelt('plan') then return jsonb_build_object('lauf', 'stopp'); end if;$z$;
begin
  if to_regprocedure('public.abwesenheit_abgleich_ticken(timestamptz)') is null then return; end if;
  v := pg_get_functiondef('public.abwesenheit_abgleich_ticken(timestamptz)'::regprocedure);
  if position('20261224021000' in v) = 0 then return; end if;
  if position(a in v) = 0 then raise exception 'abwesenheit_abgleich_ticken : unerwarteter Text, nichts geändert'; end if;
  execute replace(v, a, b);
end $tick$;

do $zu$
declare v_id constant text := 'D1.app.abwesenheitAbgleich'; d jsonb; s jsonb; v_da boolean;
begin
  if to_regclass('public.zwilling_plafonds_vorher') is null or to_regclass('public.zwilling_ablauf_deckel') is null then return; end if;
  select true, p.vorher into v_da, d from public.zwilling_plafonds_vorher p where p.art = 'deckel' and p.id = v_id;
  if not coalesce(v_da, false) then return; end if;
  select p.vorher into s from public.zwilling_plafonds_vorher p where p.art = 'stufe' and p.id = v_id;
  if s is not null then update public.zwilling_ablauf_stufe x set stufe = (s ->> 'stufe')::int where x.ablauf_id = v_id; end if;
  if d is null then delete from public.zwilling_ablauf_deckel x where x.ablauf_id = v_id;
  else
    update public.zwilling_ablauf_deckel x set deckel = (d ->> 'deckel')::int where x.ablauf_id = v_id;
    update public.zwilling_ablauf_stufe x set stufe = (d ->> 'deckel')::int where x.ablauf_id = v_id and x.stufe > (d ->> 'deckel')::int;
  end if;
  delete from public.zwilling_plafonds_vorher p where p.id = v_id;
end $zu$;
