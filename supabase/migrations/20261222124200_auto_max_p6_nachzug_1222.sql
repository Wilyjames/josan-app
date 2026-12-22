-- ============================================================
--  C2-ROUGES-SUITE p14-sql (22.12.2026, accord COORD2) — AUTO-MAX : la base suit P6 (h77 9aa9461332, « plafonds retirés », ordre du Chef), sous la clé
--  read_from['vernetzung:auto_max_1217'] (comme 202200). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check).
--  À appliquer APRÈS 20261222124100 (ordre de pose : 124000, 124100, 124200) et 20261218600000 (posée).
--  7 Abläufe hors paie dont le plafond du code a changé depuis le gel 600000 (gel → code) :
--    D2.dokumentation.erstellenSenden (projekte) : 2 → 3
--    D2.projektierung.pflege (projekte) : 2 → 4
--    D2.projektierung.planErneuern (projekte) : 2 → 4
--    D2.projektierung.planLesen (projekte) : 2 → 4
--    D2.projektierung.pruefung (projekte) : 2 → 4
--    D2.projektierung.tafelAufgaben (projekte) : 2 → 4
--    projekte.ablauf.nachtragKreislauf (projekte) : 2 → 3
--  Clé AUS au passage, ou 202000 absente : AUCUNE donnée écrite. Clé AN : ① sauvegarde (premier passage seulement) des lignes
--  zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe dans public.zwilling_auto_max_p6_vorher ; ② zwilling_ablauf_deckel
--  = le plafond du code ; ③ niveau réglé = plafond seulement si le plafond est ≥ 2 (ligne « eigen ») — un plafond 1 ne pose aucun niveau.
--  Rejouable : sauvegarde « do nothing », écritures en upsert. Aucune fonction, aucune paie.
--  Inverse exact : supabase/rollback/20261222124200_auto_max_p6_nachzug_1222_inverse.sql (à jouer AVANT l'inverse de 20261222124100).
-- ============================================================

create table if not exists public.zwilling_auto_max_p6_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_auto_max_p6_vorher is 'C2-ROUGES p14 (22.12.2026) : AUTO-MAX P6 (Grenzen des Codes) — die Zeile davor (null = keine), für die genaue Umkehr.';
alter table public.zwilling_auto_max_p6_vorher enable row level security;
revoke all on table public.zwilling_auto_max_p6_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_p6_vorher', 'system', 'AUTO-MAX P6 (22.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $p6$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'AUTO-MAX P6 : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX P6 : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_p6_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from (values
    ('D2.dokumentation.erstellenSenden', 3, 'projekte'),
    ('D2.projektierung.pflege', 4, 'projekte'),
    ('D2.projektierung.planErneuern', 4, 'projekte'),
    ('D2.projektierung.planLesen', 4, 'projekte'),
    ('D2.projektierung.pruefung', 4, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 4, 'projekte'),
    ('projekte.ablauf.nachtragKreislauf', 3, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_auto_max_p6_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from (values
    ('D2.dokumentation.erstellenSenden', 3, 'projekte'),
    ('D2.projektierung.pflege', 4, 'projekte'),
    ('D2.projektierung.planErneuern', 4, 'projekte'),
    ('D2.projektierung.planLesen', 4, 'projekte'),
    ('D2.projektierung.pruefung', 4, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 4, 'projekte'),
    ('projekte.ablauf.nachtragKreislauf', 3, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from (values
    ('D2.dokumentation.erstellenSenden', 3, 'projekte'),
    ('D2.projektierung.pflege', 4, 'projekte'),
    ('D2.projektierung.planErneuern', 4, 'projekte'),
    ('D2.projektierung.planLesen', 4, 'projekte'),
    ('D2.projektierung.pruefung', 4, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 4, 'projekte'),
    ('projekte.ablauf.nachtragKreislauf', 3, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_auto_max_p6_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select d.ablauf_id, d.deckel, 'eigen', null, now(), 'AUTO-MAX 1217 (Chefin): Stufe = Grenze des Codes'
    from public.zwilling_ablauf_deckel d join public.zwilling_auto_max_p6_vorher n on n.art = 'stufe' and n.id = d.ablauf_id
   where d.deckel >= 2
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = null, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
    where public.zwilling_ablauf_stufe.stufe is distinct from excluded.stufe or public.zwilling_ablauf_stufe.quelle <> 'eigen';
end $p6$;
