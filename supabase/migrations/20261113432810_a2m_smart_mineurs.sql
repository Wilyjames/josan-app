-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURES de l'audit SQL (docs/AUDIT-1113/sql.md) :
-- FAUTE-A2-sql-12 (S2), -13 (S3), -14 (S4). Données inchangées, aucun droit retiré.
--
-- S2 smart_relais_lage : deux comptes du même profil qui posent la même question
--    (même id, voulu : 20261112420300 l.24-28 « ne font donc qu'UNE question ») donnaient
--    DEUX entrées « wartet » au même id. Désormais une seule par id (la plus ancienne).
--    REMPLACE la définition de 20261113432290 (même corps, sauf le bloc « wartet »).
-- S3 smart_dauerauftraege_vorbereiten : un ordre pausé puis repris, ou dont le rythme
--    change, recevait tout de suite la dernière échéance passée (pendant la pause, ou
--    d'avant le changement). « Une échéance d'AVANT la pose de l'ordre ne compte pas »
--    (20261112420400 l.256) : à la reprise ou au changement de rythme, smart_dauerauftrag_setzen
--    marque cette échéance passée comme déjà comptée (letzte_vorbereitung) ; la préparation
--    (inchangée) ne prend donc que les échéances suivantes. Pose neuve et renvoi identique
--    (le « sichern » du client) : rien ne change.
-- S4 smart_dauerauftrag_setzen : le plafond de 20 ordres en cours était compté sans
--    verrou (deux appels simultanés à 19 → 21). Verrou consultatif par compte.
--
-- Rejouable : create or replace ; revoke/grant identiques aux définitions remplacées.
-- ROLLBACK : rejouer smart_relais_lage de 20261113432290 et smart_dauerauftrag_setzen
-- de 20261112420400.
-- =============================================================================

create or replace function public.smart_relais_lage()
returns jsonb
language plpgsql
stable security definer
set search_path to ''
as $$
declare
  prs text[] := public.smart_relais_meine_profile();
  ich uuid := auth.uid();
begin
  return jsonb_build_object(
    'wartet', coalesce((
      select jsonb_agg(jsonb_build_object('id', w.id, 'von_profil', w.von_profil, 'frage', w.frage, 'angelegt_am', w.angelegt_am)
                       order by w.angelegt_am, w.id)
        from (select distinct on (r.id) r.id, r.von_profil, r.frage, r.angelegt_am
                from public.smart_relais r where r.an_profil = any (prs) and r.beantwortet_am is null
               order by r.id, r.angelegt_am, r.von_konto) w), '[]'::jsonb),
    'meine', coalesce((
      select jsonb_agg(x.o order by x.angelegt_am desc, x.id)
        from (select r.id, r.angelegt_am,
                     jsonb_build_object('id', r.id, 'an_profil', r.an_profil, 'frage', r.frage, 'angelegt_am', r.angelegt_am,
                                        'antwort', r.antwort, 'beantwortet_am', r.beantwortet_am) as o
                from public.smart_relais r where r.von_konto = ich
               order by r.angelegt_am desc, r.id limit 20) x), '[]'::jsonb));
end
$$;
revoke all on function public.smart_relais_lage() from public, anon;
grant execute on function public.smart_relais_lage() to authenticated;

create or replace function public.smart_dauerauftrag_setzen(p_id text, p_satz text, p_rhythmus jsonb, p_stand text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_dauer_garde();
  laufend integer;
begin
  if coalesce(btrim(p_id), '') = '' or char_length(p_id) > 120
     or coalesce(btrim(p_satz), '') = '' or char_length(p_satz) > 500
     or not public.smart_dauer_rhythmus_ok(p_rhythmus)
     or coalesce(p_stand, '') not in ('aktiv', 'pausiert', 'beendet') then
    raise exception 'Ungültiger Dauerauftrag' using errcode = '22023';
  end if;
  -- S4 : un seul écrivain par compte à la fois, le compte et l'écriture vont ensemble.
  perform pg_advisory_xact_lock(hashtext('smart_dauerauftrag_setzen'), hashtext(ich::text));
  if p_stand <> 'beendet' and not exists (select 1 from public.smart_dauerauftraege d where d.profil = ich and d.id = p_id and d.stand <> 'beendet') then
    select count(*) into laufend from public.smart_dauerauftraege d where d.profil = ich and d.stand <> 'beendet';
    if laufend >= 20 then
      raise exception 'Zu viele laufende Daueraufträge' using errcode = '22023';
    end if;
  end if;
  insert into public.smart_dauerauftraege as d (profil, id, satz, rhythmus, stand)
  values (ich, p_id, btrim(p_satz), p_rhythmus, p_stand)
  on conflict (profil, id) do update
     set satz = excluded.satz, rhythmus = excluded.rhythmus, stand = excluded.stand, geaendert_am = now(),
         -- S3 : reprise (pausiert/beendet → aktiv) ou rythme changé : l'échéance passée la plus
         -- récente (tombée pendant la pause, ou réglée sur l'ancien rythme) est déjà comptée ;
         -- seule une échéance APRÈS ce geste sera préparée. Un renvoi identique ne change rien.
         letzte_vorbereitung = case
           when excluded.stand = 'aktiv' and (d.stand <> 'aktiv' or d.rhythmus is distinct from excluded.rhythmus)
           then greatest(d.letzte_vorbereitung, public.smart_dauer_letzter_termin(excluded.rhythmus, now()))
           else d.letzte_vorbereitung end;
  return jsonb_build_object('id', p_id, 'stand', p_stand);
end
$$;
revoke all on function public.smart_dauerauftrag_setzen(text, text, jsonb, text) from public, anon;
grant execute on function public.smart_dauerauftrag_setzen(text, text, jsonb, text) to authenticated;
