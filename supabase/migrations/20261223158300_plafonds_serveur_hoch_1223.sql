-- =============================================================================
-- 20261223158300 · C2-PLAFONDS lot 4 (23.12.2026) — LE PLAFOND DU SERVEUR SUIT CELUI DU CODE. À poser par COORD2, après 20261223158200.
-- DÉFAUT DU LOT 1 : la production garde un plafond par Ablauf (zwilling_ablauf_deckel, clé vernetzung:auto_max_1217 AN). Il était resté à 3
--   pour les Abläufe des pas relevés : même avec zwilling:plafonds_1223 AN, ils auraient encore demandé un Ja.
-- CE FICHIER vise sept Abläufe : cinq du lot 1 (→ 4 ; auffaelligkeitBehandeln y est déjà), et deux du lot 4 (fil de messages → 4, Baustelle archivée → 3, donc toujours un Ja).
--   Le niveau réglé ne monte que s'il a été mis par la machine à l'ancien plafond (gesetzt_von vide) : ce qu'une personne a réglé reste.
--   Clés du code éteintes : aucun effet, le plafond du geste dans le code reste celui d'hier.
-- Clé vernetzung:auto_max_1217 AUS : aucune donnée écrite. Rejouable. Jamais la paie. Les lignes d'avant sont gardées (zwilling_plafonds_vorher).
-- Inverse : supabase/rollback/20261223158300_plafonds_serveur_hoch_1223_inverse.sql
-- =============================================================================
create table if not exists public.zwilling_plafonds_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_plafonds_vorher is 'C2-PLAFONDS (23.12.2026) : Grenze und Stufe der sieben Abläufe vor dem ersten Lauf (null = keine Zeile), für die genaue Umkehr.';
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
  r record;
  v_alt int;
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then return; end if;
  if not public.vernetzung_auto_max_an() then raise notice 'vernetzung:auto_max_1217 AUS : aucune donnée écrite'; return; end if;
  for r in select v.* from (values
      ('D4.audit.qmNachfassen', 4, 'verw'), ('D4.verwaltung.nachweisAblauf', 4, 'verw'), ('D4.verwaltung.psaAusgabe', 4, 'verw'),
      ('D4.datencenter.auffaelligkeitBehandeln', 4, 'verw'), ('D4.dateien.fotoDossier', 4, 'verw'),
      ('D4.mitteilungen.fadenArchivieren', 4, 'komm'), ('D4.stammdaten.baustelleArchivieren', 3, 'verw')) v(id, deckel, domaene)
    join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  loop
    select d.deckel into v_alt from public.zwilling_ablauf_deckel d where d.ablauf_id = r.id;
    if v_alt >= r.deckel then continue; end if;
    insert into public.zwilling_plafonds_vorher (art, id, vorher)
    values ('deckel', r.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = r.id)),
           ('stufe', r.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = r.id))
    on conflict (art, id) do nothing;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene) values (r.id, r.deckel, r.domaene)
    on conflict (ablauf_id) do update set deckel = excluded.deckel;
    insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
    values (r.id, r.deckel, 'eigen', null, now(), 'AUTO-MAX 1217 (Chefin): Stufe = Grenze des Codes')
    on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
      where public.zwilling_ablauf_stufe.gesetzt_von is null and public.zwilling_ablauf_stufe.stufe >= coalesce(v_alt, 0);
  end loop;
end $hoch$;
