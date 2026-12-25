-- =============================================================================
-- 20261224021000 · Z4 (25.12.2026) — ABWESEND, ABER BESTÄTIGT EINGEPLANT : EINE FRAGE, KEIN STILLES SCHREIBEN. Après 20261224020700 et 20261224018100 ; clé planung:nur_einsatzleitung_1225.
-- ORDRE DU CHEF (25.12.) : par standard, la planification ne change jamais seule ; réglée exprès, elle peut.
-- CONSTAT : abwesenheit_abgleich_ticken (20261223147200) levait la confirmation au serveur, sans question, comme l'écran quand on ouvrait une semaine.
-- ICI : ① le serveur ne lève plus rien tant que l'Ablauf D1.app.abwesenheitAbgleich n'est pas réglé exprès à 4 ; l'app pose la question (src/lib/vernetzung/wirkung/abwesendMitJa1225.js).
--       ② le plafond de cet Ablauf suit le code, 1 → 4 (le geste a maintenant un exécuteur et un Rückgängig) ; un niveau que l'ancien plafond avait rabattu à 1 reprend le standard 3.
--       ③ un ordre de niveau 4 relit son fait avant d'écrire (liste de 20261224018100, un troisième pas).
-- Clé éteinte : ① comme hier. ② sous vernetzung:auto_max_1217. Aucun plan, aucune confirmation touchés ici. Rejouable.
-- INVERSE : supabase/rollback/20261224021000_abwesend_mit_ja_1225_inverse.sql · BANC : src/__tests__/planung-nur-einsatzleitung-1225/abwesend-mit-ja-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_fund_neu_gesten()
returns text[] language sql immutable set search_path = '' as $$
  select array['ln.ln.anfordern.lnAnfordern', 'pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen', 'pl.app.abwesenheitAbgleich.abwesenheitAbgleichen'];
$$;
revoke all on function public.zwilling_fund_neu_gesten() from public, anon, authenticated;
grant execute on function public.zwilling_fund_neu_gesten() to service_role;

do $tick$
declare v text; a constant text := $z$  if public.stufe4_bereich_haelt('plan') then return jsonb_build_object('lauf', 'stopp'); end if;$z$; b constant text := $z$  if public.stufe4_bereich_haelt('plan') then return jsonb_build_object('lauf', 'stopp'); end if;
  if public.zwilling_planung_an() and public.zwilling_auto_fehlt('D1.app.abwesenheitAbgleich', 'app.abwesenheitAbgleichen') then return jsonb_build_object('lauf', 'frage'); end if;   -- 20261224021000$z$;
begin
  if to_regprocedure('public.abwesenheit_abgleich_ticken(timestamptz)') is null then return; end if;
  v := pg_get_functiondef('public.abwesenheit_abgleich_ticken(timestamptz)'::regprocedure);
  if position('20261224021000' in v) > 0 then return; end if;
  if position(a in v) = 0 then raise exception 'abwesenheit_abgleich_ticken : unerwarteter Text, nichts geändert'; end if;
  execute replace(v, a, b);
end $tick$;

do $hoch$
declare v_id constant text := 'D1.app.abwesenheitAbgleich'; v_alt int;
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regclass('public.zwilling_ablauf_stufe') is null or to_regclass('public.zwilling_plafonds_vorher') is null
     or to_regprocedure('public.vernetzung_auto_max_an()') is null then return; end if;
  if not public.vernetzung_auto_max_an() then raise notice 'vernetzung:auto_max_1217 AUS : aucune donnée écrite'; return; end if;
  select d.deckel into v_alt from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id;
  if coalesce(v_alt, 0) >= 4 then return; end if;
  insert into public.zwilling_plafonds_vorher (art, id, vorher) values
    ('deckel', v_id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id)) on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene) values (v_id, 4, 'plan') on conflict (ablauf_id) do update set deckel = excluded.deckel;
  if exists (select 1 from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id and s.stufe = v_alt) then
    insert into public.zwilling_plafonds_vorher (art, id, vorher) values
      ('stufe', v_id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id)) on conflict (art, id) do nothing;
    update public.zwilling_ablauf_stufe s set stufe = 3 where s.ablauf_id = v_id;
  end if;
end $hoch$;
