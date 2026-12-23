-- =============================================================================
-- 20261223421000 · P3-PROJEKT-AUTO (23.12.2026) — les niveaux du serveur suivent les plafonds du code, deux Abläufe :
--    projekte.ablauf.nachtragKreislauf : 4 (gemeldete Mehrleistung → Nachtrag sans montant, seul après 24 h d'Einspruch,
--      avec Rückgängig ; les autres pas de cet Ablauf restent plafonnés par le client : statut au plus 3, après un Ja) ;
--    D2.projektierung.pruefung : 3 (quatre yeux : jamais seul).
-- À poser APRÈS 20261222124200 (réservation : 20261223205000, Z5-SERVER). SANS elle, la reprise d'une Mehrleistung attend un Ja (niveau 3) ou reste
-- une proposition (niveau 2) : rien ne casse.
-- Clé vernetzung:auto_max_1217 AUS, ou tables absentes : aucune donnée écrite. Un niveau réglé par une PERSONNE
-- (gesetzt_von) n'est jamais relevé ; il est rabattu s'il dépasse le plafond (règle du trigger 202000).
-- Sauvegarde au premier passage. Aucune fonction, aucune paie, aucun droit. Agit seulement avec vernetzung:wirkung_projekte_1217.
-- Inverse exact : supabase/rollback/20261223421000_projekte_auto_stufen_inverse.sql.
-- =============================================================================
create table if not exists public.zwilling_projekte_auto_vorher (
  art          text not null check (art in ('deckel', 'stufe')),
  id           text not null,
  vorher       jsonb,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_projekte_auto_vorher is 'P3-PROJEKT-AUTO (23.12.2026) : die Zeile davor (null = keine), für die genaue Umkehr.';
alter table public.zwilling_projekte_auto_vorher enable row level security;
revoke all on table public.zwilling_projekte_auto_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_projekte_auto_vorher', 'system', 'Projekte-Automatik (23.12.) : Zeilen vor dem ersten Lauf, für die genaue Umkehr.', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

do $pa$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'Projekte-Automatik : AUTO-MAX absent — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'Projekte-Automatik : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_projekte_auto_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from (values ('projekte.ablauf.nachtragKreislauf', 4), ('D2.projektierung.pruefung', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  union all
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from (values ('projekte.ablauf.nachtragKreislauf', 4), ('D2.projektierung.pruefung', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, 'projekte'
    from (values ('projekte.ablauf.nachtragKreislauf', 4), ('D2.projektierung.pruefung', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, (values ('projekte.ablauf.nachtragKreislauf', 4), ('D2.projektierung.pruefung', 3)) v(id, deckel)
   where d.ablauf_id = v.id and s.ablauf_id = v.id and (s.stufe > d.deckel or (s.gesetzt_von is null and s.stufe < d.deckel));
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)   -- aucune ligne : sans elle, le Bereich « projekte » (départ 2) décide
  select v.id, v.deckel, 'eigen', null, now(), 'Projekte-Automatik (23.12.): Stufe = Grenze des Codes'
    from (values ('projekte.ablauf.nachtragKreislauf', 4), ('D2.projektierung.pruefung', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do nothing;
end $pa$;
