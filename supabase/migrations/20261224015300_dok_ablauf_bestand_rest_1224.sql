-- =============================================================================
-- 20261224015300 · Z1 (24.12.2026, compte 4, demandé par COORD) : LE RESTE DES CLOCHES « DOKUMENT LÄUFT AB » DÉJÀ POSÉES, DANS LA LISTE DU COMPTE.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224015000. Aucune clé.
--
-- CONSTAT (production, 24.12., COORD) après 20261224015000 :
--   a) 278 cloches non lues chez 3 comptes sans liste : trg_01_signale_v2 refuse « dispo:verwaltung » à un compte dont le profil principal est un autre,
--      dès qu'un titulaire de la Verwaltung existe. Leurs cloches sont d'avant cette règle.
--   b) 681 copies « <uuid>:sv2:verwaltung » du 23.12. : « Ein Nachweis läuft in N Tagen ab. », sans nommer le papier.
-- CORRECTIF : par compte, a), b), et ce que 015000 y avait réuni forment UNE liste. b) désigne les papiers qui expirent N jours après la cloche.
--   Le compte qui ne porte pas la Verwaltung reçoit la liste à son adresse à lui (konto:<compte>), ce que la règle permet. Une copie dont tous les papiers
--   sont réglés est retirée sans liste. Rien n'est effacé (zurueckgezogen_am).
-- CE QUI NE CHANGE PAS : cloches lues, acquittées, refusées, retirées ; celles des salariés ; les cloches nées après le 24.12. ; les règles d'envoi.
-- ROLLBACK : supabase/rollback/20261224015300_dok_ablauf_bestand_rest_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/dok-ablauf-bestand-liste-pglite.test.js
-- =============================================================================
alter table public.dok_ablauf_gebuendelt_1224 add column if not exists lauf text;     -- vide : 20261224015000
alter table public.dok_ablauf_gebuendelt_1224 add column if not exists vorher jsonb;  -- la liste telle qu'elle était, quand 015300 l'a complétée

do $z1$
declare
  v_key    constant text := 'dok-ablauf-liste:bestand-1224';
  v_lauf   constant text := '20261224015300';
  v_muster constant text := '^dok-ablauf:[^:]+:[^:]*:[^:]+$';
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_alle   text[] := array(select s.quelle_id from public.dok_ablauf_gesagt_1224 s where s.liste = v_key);
  v_andere jsonb  := (select coalesce(jsonb_object_agg(s.quelle_id, s.liste), '{}'::jsonb) from public.dok_ablauf_gesagt_1224 s where s.liste <> v_key);
  v_q      text[];
  v_was    jsonb;
  v_alt    record;
  v_da     boolean;
  r        record;
begin
  if to_regprocedure('public.dok_ablauf_liste_text_1224(text)') is null then raise exception '20261224015300 : 20261224013700 fehlt'; end if;
  perform set_config('josan.intern', 'on', true);
  for r in
    select n.empfaenger_id as e, array_agg(n.id) as ids,
           coalesce(array_agg(distinct n.quelle_id) filter (where n.quelle_id ~ v_muster), '{}') as q,
           coalesce(array_agg(distinct (n.created_at at time zone 'Europe/Berlin')::date || '|' || substring(n.text from 'läuft in (\d{1,4}) Tagen ab')) filter (where n.quelle_id !~ v_muster), '{}') as k
      from public.notifications n
     where n.typ = 'dokument_ablauf' and n.empfaenger_id is not null and n.an not like 'ma:%'
       and n.zurueckgezogen_am is null and n.gelesen_am is null and n.bestaetigt_am is null and n.abgelehnt_am is null
       and n.created_at < timestamptz '2026-12-25 00:00:00+01'
       and (n.quelle_id ~ v_muster or (n.quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}:sv2:' and n.ref_id is null and n.text ~ 'läuft in \d{1,4} Tagen ab'))
     group by n.empfaenger_id
  loop
    -- les papiers : ceux des cloches, ceux que les copies désignent, ceux que 015000 avait réunis ici
    v_q := array(
      select unnest(r.q)
      union
      select 'dok-ablauf:' || coalesce(nullif(d.source_key, ''), d.id::text) || ':' || d.ablauf_am || ':' || split_part(x, '|', 2)
        from unnest(r.k) x join public.ma_dokumente d on d.ablauf_am = split_part(x, '|', 1)::date + split_part(x, '|', 2)::int
        join public.dokument_typen t on t.id = d.typ_id and split_part(x, '|', 2)::int = any (t.warnung_tage)
       where d.deleted_at is null and not public.dokument_ablauf_erledigt(d.id)
      union
      select n.quelle_id from public.dok_ablauf_gebuendelt_1224 b join public.notifications n on n.id = b.notification_id
       where b.lauf is null and n.empfaenger_id = r.e and n.quelle_id ~ v_muster);
    select n.id, n.titel, n.text, n.daten, n.created_at, n.gelesen_am, n.bestaetigt_am, n.abgelehnt_am, n.zurueckgezogen_am into v_alt
      from public.notifications n where n.empfaenger_id = r.e and n.quelle_id = v_key;
    v_da := found;
    if cardinality(r.ids) = 1 and cardinality(r.q) = 1 and not v_da then continue; end if;       -- une seule cloche, qui nomme son papier : elle reste
    if cardinality(v_q) > 0 then
      update public.dok_ablauf_gesagt_1224 set liste = null where liste = v_key;
      insert into public.dok_ablauf_gesagt_1224 as s (quelle_id, dok, liste) select x, split_part(x, ':', 2), v_key from unnest(v_q) x
        on conflict (quelle_id) do update set liste = excluded.liste;
      v_was := public.dok_ablauf_liste_text_1224(v_key);
      if v_da then
        insert into public.dok_ablauf_gebuendelt_1224 (notification_id, am, lauf, vorher) values (v_alt.id, now(), v_lauf || ':liste', to_jsonb(v_alt)) on conflict (notification_id) do nothing;
        update public.notifications set titel = v_was ->> 'titel', text = v_was ->> 'text', daten = coalesce(daten, '{}'::jsonb) || (v_was -> 'daten'), created_at = now(),
               gelesen_am = null, bestaetigt_am = null, abgelehnt_am = null, zurueckgezogen_am = null where id = v_alt.id;
      else
        insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, push_gesendet_am, push_ergebnis)
        values (r.e, 'dispo:verwaltung', 'dokument_ablauf_liste', 'wichtig', v_was ->> 'titel', v_was ->> 'text', '{"view":"dokumente"}', v_was -> 'daten', v_key, now(), 'nur_glocke');
        if not exists (select 1 from public.notifications where empfaenger_id = r.e and quelle_id = v_key) then
          insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, push_gesendet_am, push_ergebnis)
          values (r.e, 'konto:' || r.e, 'dokument_ablauf_liste', 'wichtig', v_was ->> 'titel', v_was ->> 'text', '{"view":"dokumente"}', v_was -> 'daten', v_key, now(), 'nur_glocke');
        end if;
        if not exists (select 1 from public.notifications where empfaenger_id = r.e and quelle_id = v_key) then raise exception '20261224015300 : eine Liste wurde abgewiesen, nichts geändert'; end if;
      end if;
      v_alle := v_alle || v_q;
    end if;
    insert into public.dok_ablauf_gebuendelt_1224 (notification_id, am, lauf) select x, now(), v_lauf from unnest(r.ids) x on conflict (notification_id) do nothing;
    update public.notifications set zurueckgezogen_am = now() where id = any (r.ids);
  end loop;
  -- la liste part quand TOUS les papiers réunis sont réglés ; un papier d'une liste du jour garde la sienne
  update public.dok_ablauf_gesagt_1224 set liste = v_key where quelle_id = any (v_alle);
  update public.dok_ablauf_gesagt_1224 s set liste = v_andere ->> s.quelle_id where v_andere ? s.quelle_id;
  perform set_config('josan.intern', v_intern, true);
end
$z1$;
