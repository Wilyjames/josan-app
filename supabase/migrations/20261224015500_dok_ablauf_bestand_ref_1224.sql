-- =============================================================================
-- 20261224015500 · Z1 (24.12.2026, compte 4, demandé par COORD) : LES DERNIÈRES CLOCHES SEULES « DOKUMENT LÄUFT AB », DANS LA LISTE DU COMPTE.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224015300. Aucune clé.
--
-- CONSTAT (production, 24.12., COORD) après 20261224015300 : 146 cloches non lues chez 2 comptes, sans « dok-ablauf: » dans leur identifiant. Ce sont celles
--   d'avant signale_v2, posées par benachrichtige_rolle : l'identifiant est le leur, le papier est dans ref_id. 015300 ne prenait que les copies sans papier.
-- CORRECTIF : toute cloche seule de ce type, non lue, au bureau : le papier vient de l'identifiant, de ref_id, ou du jour (copie). Une liste par compte, avec ce
--   que 015000 et 015300 y avaient réuni. Un papier réglé, ou qui a changé de date, n'entre pas ; sa cloche part. Rien n'est effacé (zurueckgezogen_am).
-- DROITS : un compte qui n'a pas le droit de voir les documents ne reçoit que le nombre, aucun nom ; sa cloche d'hier n'en donnait pas non plus.
-- CE QUI NE CHANGE PAS : cloches lues, acquittées, refusées, retirées ; celles des salariés ; une cloche dont on ne peut pas dire le papier ; les règles d'envoi.
-- ROLLBACK : supabase/rollback/20261224015500_dok_ablauf_bestand_ref_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/dok-ablauf-bestand-liste-pglite.test.js
-- =============================================================================
do $z1$
declare
  v_key    constant text := 'dok-ablauf-liste:bestand-1224';
  v_lauf   constant text := '20261224015500';
  v_muster constant text := '^dok-ablauf:[^:]+:[^:]*:[^:]+$';
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_alle   text[] := array(select s.quelle_id from public.dok_ablauf_gesagt_1224 s where s.liste = v_key);
  v_andere jsonb  := (select coalesce(jsonb_object_agg(s.quelle_id, s.liste), '{}'::jsonb) from public.dok_ablauf_gesagt_1224 s where s.liste <> v_key);
  v_q      text[];
  v_was    jsonb;
  v_alt    record;
  v_da     boolean;
  v_namen  boolean;
  r        record;
begin
  if not exists (select 1 from pg_attribute where attrelid = to_regclass('public.dok_ablauf_gebuendelt_1224') and attname = 'vorher' and not attisdropped) then raise exception '20261224015500 : 20261224015300 fehlt'; end if;
  perform set_config('josan.intern', 'on', true);
  for r in
    select n.empfaenger_id as e, array_agg(n.id) as ids, bool_and(n.quelle_id ~ v_muster) as benannt
      from public.notifications n
     where n.typ = 'dokument_ablauf' and n.empfaenger_id is not null and coalesce(n.an, '') not like 'ma:%' and coalesce(n.quelle_id, '') not like 'dok-ablauf-ma:%'
       and n.zurueckgezogen_am is null and n.gelesen_am is null and n.bestaetigt_am is null and n.abgelehnt_am is null
       and n.created_at < timestamptz '2026-12-25 00:00:00+01'
       and (coalesce(n.quelle_id, '') ~ v_muster or (n.ref_tabelle = 'ma_dokumente' and n.ref_id is not null) or (n.ref_id is null and n.text ~ 'läuft in \d{1,4} Tagen ab'))
     group by n.empfaenger_id
  loop
    -- les papiers de toutes les cloches du compte, celles d'aujourd'hui et celles déjà réunies
    v_q := array(
      with n as (
        select x.quelle_id, x.ref_tabelle, x.ref_id, (x.created_at at time zone 'Europe/Berlin')::date as tag, substring(x.text from 'läuft in (\d{1,4}) Tagen ab')::int as rest
          from public.notifications x
         where x.id = any (r.ids) or (x.empfaenger_id = r.e and x.id in (select b.notification_id from public.dok_ablauf_gebuendelt_1224 b where b.lauf is null or b.lauf not like '%:liste'))
      ), d as (
        select d.id, coalesce(nullif(d.source_key, ''), d.id::text) as kv, d.ablauf_am, t.warnung_tage
          from public.ma_dokumente d join public.dokument_typen t on t.id = d.typ_id where d.deleted_at is null and d.ablauf_am is not null and not public.dokument_ablauf_erledigt(d.id)
      )
      select n.quelle_id from n where coalesce(n.quelle_id, '') ~ v_muster
      union
      select 'dok-ablauf:' || d.kv || ':' || d.ablauf_am || ':' || coalesce(n.rest, 0) from n join d on n.ref_tabelle = 'ma_dokumente' and d.id = n.ref_id
       where coalesce(n.quelle_id, '') !~ v_muster and (n.rest is null or abs(d.ablauf_am - n.tag - n.rest) <= 1)
      union
      select 'dok-ablauf:' || d.kv || ':' || d.ablauf_am || ':' || n.rest from n join d on n.ref_id is null and d.ablauf_am = n.tag + n.rest and n.rest = any (d.warnung_tage)
       where coalesce(n.quelle_id, '') !~ v_muster);
    select n.id, n.titel, n.text, n.daten, n.created_at, n.gelesen_am, n.bestaetigt_am, n.abgelehnt_am, n.zurueckgezogen_am into v_alt
      from public.notifications n where n.empfaenger_id = r.e and n.quelle_id = v_key;
    v_da := found;
    if cardinality(r.ids) = 1 and not v_da and r.benannt then continue; end if;                     -- une seule cloche, qui nomme son papier : elle reste
    if cardinality(v_q) > 0 then
      update public.dok_ablauf_gesagt_1224 set liste = null where liste = v_key;
      insert into public.dok_ablauf_gesagt_1224 as s (quelle_id, dok, liste) select x, split_part(x, ':', 2), v_key from unnest(v_q) x
        on conflict (quelle_id) do update set liste = excluded.liste;
      v_was := public.dok_ablauf_liste_text_1224(v_key);
      v_namen := coalesce(public.hat_recht_fuer(r.e, 'ansicht.dokumente') and public.hat_recht_fuer(r.e, 'dokumente.select'), false);
      if not v_namen then v_was := v_was || jsonb_build_object('text', 'Nachweise der Mitarbeiter laufen ab.', 'daten', (v_was -> 'daten') - 'personen'); end if;
      if v_da then
        update public.notifications set titel = v_was ->> 'titel', text = v_was ->> 'text', daten = coalesce(daten, '{}'::jsonb) || (v_was -> 'daten'), created_at = now(),
               gelesen_am = null, bestaetigt_am = null, abgelehnt_am = null, zurueckgezogen_am = null where id = v_alt.id;
      else
        insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, push_gesendet_am, push_ergebnis)
        values (r.e, 'konto:' || r.e, 'dokument_ablauf_liste', 'wichtig', v_was ->> 'titel', v_was ->> 'text', case when v_namen then '{"view":"dokumente"}'::jsonb end, v_was -> 'daten', v_key, now(), 'nur_glocke');
        if not exists (select 1 from public.notifications where empfaenger_id = r.e and quelle_id = v_key) then raise exception '20261224015500 : eine Liste wurde abgewiesen, nichts geändert'; end if;
      end if;
      v_alle := v_alle || v_q;
    end if;
    insert into public.dok_ablauf_gebuendelt_1224 (notification_id, am, lauf, vorher)
      select x, now(), v_lauf, case when o = 1 and v_da and cardinality(v_q) > 0 then to_jsonb(v_alt) end from unnest(r.ids) with ordinality z(x, o)
      on conflict (notification_id) do update set am = excluded.am, lauf = excluded.lauf, vorher = excluded.vorher;
    update public.notifications set zurueckgezogen_am = now() where id = any (r.ids);
  end loop;
  update public.dok_ablauf_gesagt_1224 set liste = v_key where quelle_id = any (v_alle);
  update public.dok_ablauf_gesagt_1224 s set liste = v_andere ->> s.quelle_id where v_andere ? s.quelle_id;
  perform set_config('josan.intern', v_intern, true);
end
$z1$;
