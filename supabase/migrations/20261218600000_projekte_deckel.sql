-- ============================================================
--  LOT projekte-deckel (18.12.2026, B, ordre COORD) — DÉFENSE EN PROFONDEUR : « tout automatique SAUF la paie et les projets ».
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check). À appliquer APRÈS 20261217202000 et 202200 (posées).
--  Le code client plafonne déjà chaque pas pj.* à 2 (brouillon, jamais de départ sans Ja) et ln.nachtragAbrechnen à 2
--  (src/lib/vernetzung/wirkung/projekte.js, ln.js). Ici, le SERVEUR suit : pour 9 Abläufe hors paie (gel src/lib/vernetzung/autoMax.202200.json → code) :
--    D2.bautagebuch.freigabe (projekte) : 4 → 2
--    D2.dokumentation.erstellenSenden (projekte) : 3 → 2
--    D2.ln.nachtragAbrechnen (ln) : 3 → 2
--    D2.projektierung.pflege (projekte) : 4 → 2
--    D2.projektierung.planErneuern (projekte) : 4 → 2
--    D2.projektierung.planLesen (projekte) : 4 → 2
--    D2.projektierung.pruefung (projekte) : 4 → 2
--    D2.projektierung.tafelAufgaben (projekte) : 4 → 2
--    projekte.ablauf.nachtragKreislauf (projekte) : 4 → 2
--  ① sauvegarde (premier passage seulement) des lignes zwilling_ablauf_deckel et zwilling_ablauf_stufe de ces Abläufe dans
--     public.zwilling_projekte_deckel_vorher ; ② zwilling_ablauf_deckel = le nouveau plafond (le trigger de 202000 rabat à
--     celui-ci quand la clé vernetzung:auto_max_1217 est AN) ; ③ un niveau stocké au-dessus est RABATTU au plafond, quelle que
--     soit la clé (baisser ne fait jamais partir un pas). Aucune ligne créée : un Ablauf sans niveau propre garde « Standard ».
--  Sans 202000 (table zwilling_ablauf_deckel absente) : AUCUNE donnée écrite.
--  PAIE : AUCUNE ligne touchée (drapeau paie du code ET de zwilling_ablauf_kette) ; aucun calcul de paie touché, aucune clé lue.
--  Inverse exact : supabase/rollback/20261218600000_projekte_deckel_inverse.sql (remet les lignes sauvegardées telles quelles ; à jouer AVANT l'inverse de 202200).
-- ============================================================

create table if not exists public.zwilling_projekte_deckel_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_projekte_deckel_vorher is 'LOT projekte-deckel (18.12.2026) : la ligne d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_projekte_deckel_vorher enable row level security;
revoke all on table public.zwilling_projekte_deckel_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_projekte_deckel_vorher', 'system', 'Projekte-Deckel (18.12) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $pd$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null then
    raise notice 'Projekte-Deckel : 20261217202000 absente — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_projekte_deckel_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from (values
    ('D2.bautagebuch.freigabe', 2, 'projekte'),
    ('D2.dokumentation.erstellenSenden', 2, 'projekte'),
    ('D2.ln.nachtragAbrechnen', 2, 'ln'),
    ('D2.projektierung.pflege', 2, 'projekte'),
    ('D2.projektierung.planErneuern', 2, 'projekte'),
    ('D2.projektierung.planLesen', 2, 'projekte'),
    ('D2.projektierung.pruefung', 2, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 2, 'projekte'),
    ('projekte.ablauf.nachtragKreislauf', 2, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_projekte_deckel_vorher (art, id, vorher)
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from (values
    ('D2.bautagebuch.freigabe', 2, 'projekte'),
    ('D2.dokumentation.erstellenSenden', 2, 'projekte'),
    ('D2.ln.nachtragAbrechnen', 2, 'ln'),
    ('D2.projektierung.pflege', 2, 'projekte'),
    ('D2.projektierung.planErneuern', 2, 'projekte'),
    ('D2.projektierung.planLesen', 2, 'projekte'),
    ('D2.projektierung.pruefung', 2, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 2, 'projekte'),
    ('projekte.ablauf.nachtragKreislauf', 2, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, v.domaene
    from (values
    ('D2.bautagebuch.freigabe', 2, 'projekte'),
    ('D2.dokumentation.erstellenSenden', 2, 'projekte'),
    ('D2.ln.nachtragAbrechnen', 2, 'ln'),
    ('D2.projektierung.pflege', 2, 'projekte'),
    ('D2.projektierung.planErneuern', 2, 'projekte'),
    ('D2.projektierung.planLesen', 2, 'projekte'),
    ('D2.projektierung.pruefung', 2, 'projekte'),
    ('D2.projektierung.tafelAufgaben', 2, 'projekte'),
    ('projekte.ablauf.nachtragKreislauf', 2, 'projekte')
  ) v(id, deckel, domaene) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, public.zwilling_projekte_deckel_vorher n
   where d.ablauf_id = s.ablauf_id and n.art = 'stufe' and n.id = s.ablauf_id and s.stufe > d.deckel;
end $pd$;
