-- ============================================================
--  LOT 53 AUTO-MAX · NACHZUG (18.12.2026, B) — DONNÉES, sous la clé read_from['vernetzung:auto_max_1217'] (AN en prod).
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check). À appliquer APRÈS 20261217202000 et 202100 (posées).
--  202000 est figée (gel src/lib/vernetzung/autoMax.202000.json) ; les pas ajoutés depuis par le code (LOT 52 : V9b ln et projekte, et tout lot ultérieur
--  rejoué par --deckel) montent ici au nouveau plafond. 6 Abläufe hors paie (plafond du gel → plafond du code) :
--    D2.ln.erloes : 3 → 4
--    D2.ln.pruefung : 2 → 4
--    D2.projektierung.planErneuern : 2 → 4
--    D2.projektierung.planLesen : 2 → 4
--    D2.projektierung.pruefung : 2 → 4
--    D2.projektierung.tafelAufgaben : 2 → 4
--  Clé AUS au passage, ou 202000 absente : AUCUNE donnée écrite (rejouer après avoir posé la clé).
--  Clé AN : ① sauvegarde (premier passage seulement) des lignes zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe
--  dans public.zwilling_auto_max_nachzug_vorher ; ② zwilling_ablauf_deckel = le nouveau plafond (le trigger de 202000 rabat
--  désormais à celui-ci) ; ③ niveau réglé = plafond (ligne « eigen », plafond ≥ 2 ; une ligne au-dessus est rabattue).
--  PAIE : AUCUNE ligne touchée (drapeau paie du code ET de zwilling_ablauf_kette) ; aucun calcul de paie touché.
--  Inverse exact : supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql (à jouer AVANT les inverses de 202100 et 202000).
-- ============================================================

create table if not exists public.zwilling_auto_max_nachzug_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_auto_max_nachzug_vorher is 'LOT 53 AUTO-MAX Nachzug (18.12.2026) : la ligne d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_auto_max_nachzug_vorher enable row level security;
revoke all on table public.zwilling_auto_max_nachzug_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_nachzug_vorher', 'system', 'AUTO-MAX Nachzug (18.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $nz$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'AUTO-MAX Nachzug : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX Nachzug : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_nachzug_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from (values
    ('D2.ln.erloes', 4, 'ln'),
    ('D2.ln.pruefung', 4, 'ln'),
    ('D2.projektierung.planErneuern', 4, 'projekte'),
    ('D2.projektierung.planLesen', 4, 'projekte'),
    ('D2.projektierung.pruefung', 4, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 4, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_auto_max_nachzug_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from (values
    ('D2.ln.erloes', 4, 'ln'),
    ('D2.ln.pruefung', 4, 'ln'),
    ('D2.projektierung.planErneuern', 4, 'projekte'),
    ('D2.projektierung.planLesen', 4, 'projekte'),
    ('D2.projektierung.pruefung', 4, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 4, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from (values
    ('D2.ln.erloes', 4, 'ln'),
    ('D2.ln.pruefung', 4, 'ln'),
    ('D2.projektierung.planErneuern', 4, 'projekte'),
    ('D2.projektierung.planLesen', 4, 'projekte'),
    ('D2.projektierung.pruefung', 4, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 4, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_auto_max_nachzug_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select d.ablauf_id, d.deckel, 'eigen', null, now(), 'AUTO-MAX 1217 (Chefin): Stufe = Grenze des Codes'
    from public.zwilling_ablauf_deckel d join public.zwilling_auto_max_nachzug_vorher n on n.art = 'stufe' and n.id = d.ablauf_id
   where d.deckel >= 2
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = null, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
    where public.zwilling_ablauf_stufe.stufe is distinct from excluded.stufe or public.zwilling_ablauf_stufe.quelle <> 'eigen';
end $nz$;
