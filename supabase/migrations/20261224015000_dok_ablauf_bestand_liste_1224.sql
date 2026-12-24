-- =============================================================================
-- 20261224015000 · Z1 (24.12.2026, compte 4, donné par COORD) : LES CLOCHES « DOKUMENT LÄUFT AB » DÉJÀ POSÉES — UNE LISTE PAR COMPTE.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224013700. Aucune clé.
--
-- CONSTAT (production, 24.12.) : 292 cloches du même jour attendent chez chaque compte du bureau.
-- CORRECTIF : par compte, dès deux cloches NON LUES, une cloche-liste (texte de 20261224013700) et ces cloches retirées (zurueckgezogen_am). Rien n'est effacé.
-- CE QUI NE CHANGE PAS : les cloches lues, acquittées, refusées ou déjà retirées ; celles des salariés ; une cloche seule ; les papiers.
-- UNE SEULE FOIS : un rejeu ne fait rien (dok_ablauf_gebuendelt_1224 dit quelles cloches ont été réunies ; l'inverse les rouvre).
-- ROLLBACK : supabase/rollback/20261224015000_dok_ablauf_bestand_liste_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/dok-ablauf-bestand-liste-pglite.test.js
-- =============================================================================
create table if not exists public.dok_ablauf_gebuendelt_1224 (
  notification_id uuid primary key,
  am              timestamptz not null
);
comment on table public.dok_ablauf_gebuendelt_1224 is 'Z1 1224 : welche Einzelglocken 20261224015000 in eine Liste gefasst und zurückgezogen hat (für den Rückweg).';
alter table public.dok_ablauf_gebuendelt_1224 enable row level security;
revoke all on table public.dok_ablauf_gebuendelt_1224 from public, anon, authenticated;
do $klasse$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('dok_ablauf_gebuendelt_1224', 'system', 'Z1 20261224015000 : Rückweg der Sammlung ; kein Fachinhalt.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$klasse$;

do $z1$
declare
  v_key    constant text := 'dok-ablauf-liste:bestand-1224';
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_alle   text[] := '{}';
  v_was    jsonb;
  r        record;
begin
  if to_regprocedure('public.dok_ablauf_liste_text_1224(text)') is null then raise warning '20261224015000 : 20261224013700 fehlt'; return; end if;
  if exists (select 1 from public.dok_ablauf_gebuendelt_1224) or exists (select 1 from public.notifications where quelle_id = v_key) then return; end if;
  perform set_config('josan.intern', 'on', true);
  for r in
    select n.empfaenger_id as e, array_agg(n.id) as ids, array_agg(distinct n.quelle_id) as q
      from public.notifications n
     where n.typ = 'dokument_ablauf' and n.an = 'dispo:verwaltung' and n.quelle_id ~ '^dok-ablauf:[^:]+:[^:]*:[^:]+$'
       and n.zurueckgezogen_am is null and n.gelesen_am is null and n.bestaetigt_am is null and n.abgelehnt_am is null and n.empfaenger_id is not null
     group by n.empfaenger_id having count(*) > 1
  loop
    -- le texte compte ce que CE compte n'a pas lu
    update public.dok_ablauf_gesagt_1224 set liste = null where liste = v_key;
    insert into public.dok_ablauf_gesagt_1224 as s (quelle_id, dok, liste) select x, split_part(x, ':', 2), v_key from unnest(r.q) x
      on conflict (quelle_id) do update set liste = excluded.liste where s.liste is null;
    v_was := public.dok_ablauf_liste_text_1224(v_key);
    if v_was is null then continue; end if;
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, push_gesendet_am, push_ergebnis)
    values (r.e, 'dispo:verwaltung', 'dokument_ablauf_liste', 'wichtig', v_was ->> 'titel', v_was ->> 'text', '{"view":"dokumente"}', v_was -> 'daten', v_key, now(), 'nur_glocke');
    if not exists (select 1 from public.notifications where empfaenger_id = r.e and quelle_id = v_key) then continue; end if;   -- pas de liste chez ce compte : ses cloches restent
    insert into public.dok_ablauf_gebuendelt_1224 (notification_id, am) select x, now() from unnest(r.ids) x;
    update public.notifications set zurueckgezogen_am = now() where id = any (r.ids);
    v_alle := v_alle || r.q;
  end loop;
  -- la liste part quand TOUS les papiers réunis sont réglés
  update public.dok_ablauf_gesagt_1224 set liste = v_key where quelle_id = any (v_alle) and liste is null;
  perform set_config('josan.intern', v_intern, true);
end
$z1$;
