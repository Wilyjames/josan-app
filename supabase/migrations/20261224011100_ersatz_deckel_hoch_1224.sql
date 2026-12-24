-- =============================================================================
-- 20261224011100_ersatz_deckel_hoch_1224 · ZWILLING-SMART-3 (24.12.2026 ; ordre du Chef de 18:24 : « pas de règle de prudence, pas de règle
--   de plafonnement », tranché par COORD à 18:33 ; T5 lot 6 de prets/SMART-ZWILLING-TIEF-1224.md).
-- CONSTAT : l'Ablauf D1.app.ersatzKette (« Ersatz über die Ersatzkette einplanen ») avait le plafond 1 (20261217202000_auto_max, ligne 69) parce que
--   son geste n'avait ni exécuteur ni Rückgängig. Le code lui en donne (src/lib/vernetzung/wirkung/planErsatz1224.js, clé zwilling:ersatz_stufe_1224) :
--   le plafond du serveur doit suivre, sinon zwilling_auftrag_anlegen refuse tout ordre au-dessus de 1 (« Stufe zu hoch für diesen Schritt »).
-- ICI : le plafond de CET Ablauf passe de 1 à 4. RIEN D'AUTRE.
--   · Le niveau RÉGLÉ (zwilling_ablauf_stufe) n'est PAS touché : c'est le Chef qui le monte à l'écran.
--   · Si un niveau déjà enregistré pour cet Ablauf dépasse 1, RIEN n'est changé et un avis le dit : avec le plafond levé il agirait tout de suite
--     à ce niveau, et cela ne doit pas arriver par surprise (demande de COORD). Contrôle avant la pose :
--       select ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am from public.zwilling_ablauf_stufe where ablauf_id = 'D1.app.ersatzKette';
--   · Clé vernetzung:auto_max_1217 AUS : aucune donnée écrite. Un plafond déjà ≥ 4 : rien. Rejouable.
--   · La ligne d'avant est gardée (zwilling_plafonds_vorher, la table de 20261223158300, recréée à l'identique si elle manque).
-- Clé du code éteinte : aucun effet, le geste garde son plafond 1 dans le code.
-- INVERSE : supabase/rollback/20261224011100_ersatz_deckel_hoch_1224_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/ersatz-deckel-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_plafonds_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
alter table public.zwilling_plafonds_vorher enable row level security;
revoke all on table public.zwilling_plafonds_vorher from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
    ('zwilling_plafonds_vorher', 'system', 'C2-PLAFONDS (23.12.2026) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

do $hoch$
declare
  v_id constant text := 'D1.app.ersatzKette';
  v_alt int;
  v_stufe int;
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regclass('public.zwilling_ablauf_stufe') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then return; end if;
  if not public.vernetzung_auto_max_an() then raise notice 'vernetzung:auto_max_1217 AUS : aucune donnée écrite'; return; end if;
  if not exists (select 1 from public.zwilling_ablauf_kette k where k.ablauf_id = v_id and not k.paie) then raise notice '% : Ablauf absent ou de paie, rien', v_id; return; end if;
  select d.deckel into v_alt from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id;
  if coalesce(v_alt, 0) >= 4 then return; end if;
  select s.stufe into v_stufe from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id;
  if coalesce(v_stufe, 0) > 1 then
    raise notice '% : un niveau % est déjà enregistré (> 1). Plafond NON levé : avec lui ce niveau agirait tout de suite. À décider par COORD.', v_id, v_stufe;
    return;
  end if;
  insert into public.zwilling_plafonds_vorher (art, id, vorher)
  values ('deckel', v_id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id))
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene) values (v_id, 4, 'plan')
  on conflict (ablauf_id) do update set deckel = excluded.deckel;
end $hoch$;
