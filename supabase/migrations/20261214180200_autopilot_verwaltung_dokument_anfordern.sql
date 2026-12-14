-- =============================================================================
-- 20261214180200 · Z1 AUTO-VERW (14.12.2026) — « tout tourne seul, sauf la paie » : domaine Verwaltung & Konformität.
-- Lot 2 · LE DOCUMENT QUI EXPIRE SE RÉCLAME SEUL (inventaire AUTO-VERW #3 et #13).
-- =============================================================================
-- CONSTAT : quand un document d'un MA arrive à son palier d'alerte ou expire, le serveur sonne déjà la cloche du MA
--  (dok_ablauf_ma_soll / dok_ablauf_ma_glocken, cron ma-fristen-glocken). Mais la DEMANDE suivie (« Dokument senden »,
--  team_anforderung de type dokument_anfordern, avec Frist et relances automatiques du job de relance des demandes, 20261108203050)
--  n'existe que si quelqu'un de la Verwaltung clique « Dokument anfordern ».
-- CE QUE POSE CETTE MIGRATION (additive ; autopilot_verwaltung_an() faux = AUS = rien lu, rien écrit) :
--  ① public.verw_dokument_anfordern_ticken(p_jetzt) — le TICK quotidien :
--    · garde du domaine → {lauf:"aus"} ; waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ; source illisible → rien ;
--    · la règle est CELLE du serveur d'aujourd'hui : chaque ligne de dok_ablauf_ma_soll (document maßgeblich,
--      palier franchi ou expiré, MA existant) — aucune seconde règle ;
--    · une demande dokument_anfordern par (document, échéance) : id « auto-dok-<md5 24> », details.dokument = le nom du
--      type, Frist = l'échéance du document (au plus tôt demain 18:00 Berlin, au plus tard dans 14 jours) ;
--      expéditeur = un compte du profil verwaltung par zwilling_profil_konten (la voie commune profil → comptes, qui suit
--      fix:nur_hauptprofil_1213 ; le plus ancien) — sans compte verwaltung : rien, et le lauf le dit ;
--    · même écriture que team_anforderung_stellen (empfaenger, verlauf « gestellt », profil null = le serveur, cloche notification_upsert) ;
--      RÉVERSIBLE : une demande se retire. LA SORTIE : document renouvelé (la ligne disparaît du Soll) → la demande
--      automatique encore ouverte (un destinataire « offen ») est RETIRÉE (zurueckgezogen_am + verlauf « zurueckgezogen »),
--      jamais effacée ; une demande déjà répondue (« erledigt ») reste telle quelle ;
--    · PLAFOND : 25 demandes neuves par lauf ; le MA garde ses plafonds de cloches (une cloche par demande) ;
--    · trace « automatisch » au Verlauf (event_log) quand le lauf a posé ou retiré ; aucun nom de personne.
--  ② pg_cron « auto-verw-dok-anfordern » '41 5 * * *' — sans effet tant que la garde est fausse.
-- RESTE HUMAIN : vérifier le document reçu (Prüfung), et tout document médical (aucun type n'est lu ici au-delà de son nom).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE. Aucune table neuve, aucun DELETE, aucune paie.
-- INVERSE : supabase/rollback/20261214180200_autopilot_verwaltung_dokument_anfordern_inverse.sql
-- BANC : src/modules/verwaltung/__tests__/autopilot-verw-dok-1214-pglite.test.js
-- =============================================================================

create or replace function public.verw_dokument_anfordern_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  s record; v_von uuid; v_ma text; v_profil uuid; v_id text; v_dok text; v_ablauf date; v_frist timestamptz;
  v_soll text[] := '{}'; v_neu boolean; v_gestellt int := 0; v_weg int := 0; v_gekappt int := 0; v_ohne_konto int := 0;
  r record;
begin
  if not public.autopilot_verwaltung_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select p.id into v_von from public.profiles p
   where p.id = any (public.zwilling_profil_konten('verwaltung')) and coalesce(p.aktiv, true)
   order by p.created_at, p.id limit 1;   -- le profil → ses comptes par la voie commune (suit fix:nur_hauptprofil_1213)
  if v_von is null then
    return jsonb_build_object('lauf', 'ohne_absender');
  end if;
  begin
    perform 1 from public.dok_ablauf_ma_soll(v_heute) limit 1;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar');   -- weder anfordern noch zurückziehen
  end;
  perform set_config('josan.intern', 'on', true);
  for s in select * from public.dok_ablauf_ma_soll(v_heute) loop
    continue when s.an !~ '^ma:.+';
    v_ma := substr(s.an, 4);
    v_dok := (regexp_match(s.quelle_id, '^dok-ablauf-ma:([^:]+):'))[1];
    v_ablauf := public.uk_js_tag(left(coalesce((regexp_match(s.quelle_id, '^dok-ablauf-ma:[^:]+:([^:]*):'))[1], ''), 10));
    continue when v_dok is null;
    v_id := 'auto-dok-' || left(md5(v_dok || '|' || coalesce(v_ablauf::text, '')), 24);
    v_soll := v_soll || v_id;
    continue when exists (select 1 from public.team_anforderung a where a.id = v_id);
    if v_gestellt >= 25 then v_gekappt := v_gekappt + 1; continue; end if;
    select p.id into v_profil from public.profiles p
     where p.mitarbeiter_id = v_ma and public.team_ma_konto(p.id) order by p.created_at limit 1;
    if v_profil is null then v_ohne_konto := v_ohne_konto + 1; continue; end if;
    v_frist := greatest(((v_heute + 1)::timestamp + time '18:00') at time zone 'Europe/Berlin',
                        least(coalesce((v_ablauf::timestamp + time '18:00') at time zone 'Europe/Berlin', p_jetzt + interval '14 days'),
                              p_jetzt + interval '14 days'));
    insert into public.team_anforderung (id, typ, von, frist, details)
    values (v_id, 'dokument_anfordern', v_von, v_frist,
            public.team_anforderung_details_rein('dokument_anfordern',
              jsonb_build_object('dokument', left(coalesce(nullif(btrim(split_part(s.text, ' — ', 1)), ''), 'Dokument'), 120), 'automatisch', true)))
    on conflict (id) do nothing
    returning true into v_neu;
    continue when not coalesce(v_neu, false);
    insert into public.team_anforderung_empfaenger (anforderung_id, profil, auto_vor_am)
    values (v_id, v_profil, case when v_frist <= now() + interval '2 hours' then now() end) on conflict do nothing;
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, zahl) values (v_id, null, 'gestellt', 1);   -- null = der Server (automatisch)
    perform public.notification_upsert(v_profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Neue Anfrage der Disposition', public.team_anforderung_titel('dokument_anfordern') || ' · Frist ' || public.team_frist_text(v_frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', v_id), 'anf:' || v_id || ':neu:' || v_profil::text, v_von);
    v_gestellt := v_gestellt + 1;
  end loop;
  -- la sortie : document renouvelé → la demande automatique encore ouverte est retirée, jamais effacée
  for r in select a.id from public.team_anforderung a
            where a.id like 'auto-dok-%' and a.typ = 'dokument_anfordern' and a.zurueckgezogen_am is null
              and not (a.id = any (v_soll))
              and exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen') loop
    update public.team_anforderung a set zurueckgezogen_am = now() where a.id = r.id;
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, zahl) values (r.id, null, 'zurueckgezogen', 1);   -- null = der Server (automatisch)
    v_weg := v_weg + 1;
  end loop;
  if v_gestellt > 0 or v_weg > 0 then
    insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'verwaltung.dokument_anfordern', 'verwaltung', 'dokument_anfordern_automatisch', null, 'automatisch',
            'Ablaufende Dokumente: Anfrage „Dokument senden“ automatisch gestellt bzw. nach Erneuerung zurückgezogen.',
            jsonb_build_object('gestellt', v_gestellt, 'zurueckgezogen', v_weg, 'gekappt', v_gekappt, 'ohne_konto', v_ohne_konto),
            false, 'autopilot_verwaltung_1214');
  end if;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', cardinality(v_soll), 'gestellt', v_gestellt, 'zurueckgezogen', v_weg,
                            'gekappt', v_gekappt, 'ohne_konto', v_ohne_konto);
end $$;
comment on function public.verw_dokument_anfordern_ticken(timestamptz) is
  'Z1 AUTO-VERW (14.12.2026) : document qui expire (règle dok_ablauf_ma_soll) → demande « Dokument senden » automatique au MA, retirée au renouvellement ; plafond 25/lauf ; trace automatisch ; sous autopilot:verwaltung_1214 + zwilling:autopilot_1214. AUS = rien lu. Job pg_cron auto-verw-dok-anfordern.';
revoke all on function public.verw_dokument_anfordern_ticken(timestamptz) from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('auto-verw-dok-anfordern', '41 5 * * *', $job$ select public.verw_dokument_anfordern_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "auto-verw-dok-anfordern" à planifier au staging/prod.';
  end if;
end $$;
