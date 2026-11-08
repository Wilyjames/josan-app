-- =============================================================================
-- LAUF 4 · B.ks3 · KOMM E8 (demande A p9k5) — LE LIEN D'UNE ANFORDERUNG VERS SA
-- SOURCE (« Schwarzes Brett · 4 von 8 », « Unterweisung Gleisbereich · 2 von 5 »).
-- 08.11.2026, numéro DÉFINITIF 20261108270500 (A, vg6i).
-- Base : coord/komm-serveur-2 5e47f00c73 (270100 redéfinit team_anforderung_titel,
-- _fluss, _details_rein : AUCUNE des trois n'est recopiée ici, elles restent à 270100).
-- =============================================================================
-- QUOI (rejouable) :
--  ① team_anforderung_quelle(p_bezug, p_profil) — interne (service_role seul) :
--    la source nommée par bezug.konv, SI p_profil peut la lire MAINTENANT, sinon null.
--      konv            source                         lisible par
--      'brett'         Schwarzes Brett                team_alle_mitglied (Dispo ou MA actif, pas de Testkonto)
--      'alle'          canal Alle                     team_alle_mitglied
--      'dispo_gruppe'  Dispo-Gruppe                   dispo_gruppe_mitglied
--      'gruppe:<uuid>' groupe Team (Unterweisung…)    team_gruppe_mitglied (adhésion non quittée)
--    Rend { konv, art, name, gruppe_typ, nachricht }. Les DM (KV chat:konv) n'ont
--    pas de table de droits : non couverts, refusés à la création.
--  ② team_anforderung_stellen (recopiée de 203000, seul ajout le bloc « 270500 ») :
--    une bezug.konv présente doit être une source CONNUE que l'expéditeur PEUT LIRE,
--    sinon 22023 « Quelle nicht verfügbar » (rien n'est créé). Le serveur pose alors
--    bezug.konv (forme normalisée), bezug.quelle (l'art) et, si donnée,
--    bezug.nachricht (id du message source, ^[A-Za-z0-9._:-]{1,80}$ ; pour un groupe,
--    un message DE CE groupe, sinon 22023 « Nachricht nicht in der Quelle »). Sans konv :
--    rien ne change, aucune de ces clés n'est posée.
--  ③ team_anforderungen_lesen (Dispo) et team_fuer_dich_lesen (MA) (recopiées de
--    203000, seuls ajouts les blocs « 270500 ») : chaque Anforderung gagne
--    'quelle' = { konv, art, name, gruppe_typ, nachricht, n, m } ou null ;
--    n / m comptés CÔTÉ SERVEUR à la lecture (règle A 8g45), dans
--    team_anforderungen_lesen :
--      m = destinataires ACTIFS (team_anforderung_empfaenger dont le compte est
--          encore un compte MA actif, team_ma_konto : ni retiré/ausgetreten, ni
--          archivé/désactivé, ni Testkonto) ;
--      n = parmi eux, ceux dont la réponse est faite au sens de la source :
--          Schwarzes Brett → lecture confirmée = Anforderung erledigt
--            (aushang_lesebestaetigung ; la lecture Brett elle-même vit en KV) ;
--          groupe Unterweisung → unterwiesen (Lesebestätigung du message source
--            bezug.nachricht, team_gruppen_bestaetigungen, message du groupe,
--            avec bestaetigung, non retiré) OU signée = erledigt ;
--          autre → erledigt.
--      m = 0 → n = m = null : pas de « n von m », la ligne d'avant reste.
--    Rendus au panneau Dispo seul ; chez le MA n = m = null (jamais le statut
--    des collègues). Lecteur sans droit sur la source : quelle = null ET
--    details.bezug sans konv / quelle / nachricht (aucune trace de la source).
-- DROITS : aucun grant élargi. Les nouvelles fonctions sont fermées au client
-- (revoke public, anon, authenticated ; service_role). Les trois RPC gardent
-- leurs grants. Pas de table, pas de DELETE, pas de trigger.
-- Banc : src/__tests__/komm-e8-bezug/anforderung-bezug-pglite.test.js (KE8_ROT=1 : rouge).
-- ROLLBACK : rejouer team_anforderung_stellen, team_anforderungen_lesen,
--   team_fuer_dich_lesen de 20261108203000 ;
--   drop function if exists public.team_anforderung_details_lesbar(jsonb, uuid);
--   drop function if exists public.team_anforderung_quelle(jsonb, uuid);
-- =============================================================================

create or replace function public.team_anforderung_quelle(p_bezug jsonb, p_profil uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := btrim(coalesce(p_bezug ->> 'konv', ''));
  n text := nullif(btrim(coalesce(p_bezug ->> 'nachricht', '')), '');
  g uuid;
  r jsonb;
begin
  if p_profil is null or k = '' then return null; end if;
  if n is not null and n !~ '^[A-Za-z0-9._:-]{1,80}$' then n := null; end if;
  if k in ('brett', 'alle') then
    if not public.team_alle_mitglied(p_profil) then return null; end if;
    r := jsonb_build_object('konv', k, 'art', k, 'name', case k when 'brett' then 'Schwarzes Brett' else 'Alle' end, 'gruppe_typ', null);
  elsif k = 'dispo_gruppe' then
    if not public.dispo_gruppe_mitglied(p_profil) then return null; end if;
    r := jsonb_build_object('konv', k, 'art', k, 'name', 'Dispo-Gruppe', 'gruppe_typ', null);
  elsif k ~* '^gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    g := substr(k, 8)::uuid;
    if not public.team_gruppe_mitglied(g, p_profil) then return null; end if;
    select jsonb_build_object('konv', 'gruppe:' || gr.id::text, 'art', 'gruppe', 'name', gr.name, 'gruppe_typ', gr.typ)
      into r from public.team_gruppen gr where gr.id = g;
  end if;
  if r is null then return null; end if;
  return r || jsonb_build_object('nachricht', n);
end $$;
revoke execute on function public.team_anforderung_quelle(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.team_anforderung_quelle(jsonb, uuid) to service_role;

-- Les details tels que p_profil peut les lire : sans trace d'une source illisible.
create or replace function public.team_anforderung_details_lesbar(p_details jsonb, p_profil uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  d jsonb := coalesce(p_details, '{}'::jsonb);
begin
  if jsonb_typeof(d -> 'bezug') is distinct from 'object' or not (d -> 'bezug') ?| array['konv', 'quelle', 'nachricht'] then return d; end if;
  if public.team_anforderung_quelle(d -> 'bezug', p_profil) is not null then return d; end if;
  d := jsonb_set(d, '{bezug}', (d -> 'bezug') - 'konv' - 'quelle' - 'nachricht');
  if d -> 'bezug' = '{}'::jsonb then d := d - 'bezug'; end if;
  return d;
end $$;
revoke execute on function public.team_anforderung_details_lesbar(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.team_anforderung_details_lesbar(jsonb, uuid) to service_role;

-- ------------------------------------------------------------
--  STELLEN — recopiée de 20261108203000 ; seul ajout : le bloc « 270500 ».
-- ------------------------------------------------------------
create or replace function public.team_anforderung_stellen(p_id text, p_typ text, p_frist timestamptz, p_an text[], p_details jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_details jsonb;
  v_quelle jsonb;
  v_neu boolean;
  v_ohne text[] := '{}';
  v_ids uuid[] := '{}';
  v_eintrag text;
  v_profil uuid;
  v_zahl integer;
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if public.team_anforderung_titel(p_typ) is null then raise exception 'Unbekannter Typ' using errcode = '22023'; end if;
  if p_frist is null then raise exception 'Frist ist Pflicht' using errcode = '22023'; end if;
  if p_frist <= now() then raise exception 'Frist liegt in der Vergangenheit' using errcode = '22023'; end if;
  if p_frist > now() + interval '366 days' then raise exception 'Frist zu weit' using errcode = '22023'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9._:-]{1,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  v_details := public.team_anforderung_details_rein(p_typ, p_details);

  -- 270500 : la source (bezug.konv) — connue et lisible par l'expéditeur, sinon refus.
  if jsonb_typeof(v_details -> 'bezug') = 'object' and (v_details -> 'bezug') ? 'konv' then
    v_quelle := public.team_anforderung_quelle(jsonb_build_object('konv', v_details #>> '{bezug,konv}',
                  'nachricht', case when jsonb_typeof(p_details #> '{bezug,nachricht}') = 'string' then p_details #>> '{bezug,nachricht}' end), ich);
    if v_quelle is null then raise exception 'Quelle nicht verfügbar' using errcode = '22023'; end if;
    -- bezug.nachricht d'un groupe : un message de CE groupe (sinon 22023, rien n'est créé).
    if v_quelle ->> 'art' = 'gruppe' and v_quelle ->> 'nachricht' is not null
       and not exists (select 1 from public.team_gruppen_nachrichten gn
                        where gn.id = v_quelle ->> 'nachricht' and gn.gruppe::text = substr(v_quelle ->> 'konv', 8)) then
      raise exception 'Nachricht nicht in der Quelle' using errcode = '22023';
    end if;
    v_details := jsonb_set(v_details, '{bezug}', (v_details -> 'bezug')
      || jsonb_build_object('konv', v_quelle ->> 'konv', 'quelle', v_quelle ->> 'art')
      || case when v_quelle ->> 'nachricht' is not null then jsonb_build_object('nachricht', v_quelle ->> 'nachricht') else '{}'::jsonb end);
  end if;

  foreach v_eintrag in array coalesce(p_an, '{}') loop
    v_eintrag := btrim(coalesce(v_eintrag, ''));
    continue when v_eintrag = '';
    v_profil := null;
    if v_eintrag like 'ma:%' then
      select p.id into v_profil from public.profiles p
       where p.mitarbeiter_id = substr(v_eintrag, 4) and public.team_ma_konto(p.id)
       order by p.created_at limit 1;
    elsif v_eintrag ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      v_profil := v_eintrag::uuid;
      if not public.team_ma_konto(v_profil) then v_profil := null; end if;
    end if;
    if v_profil is null then v_ohne := v_ohne || v_eintrag;
    elsif not v_profil = any (v_ids) then v_ids := v_ids || v_profil; end if;
  end loop;
  if cardinality(v_ids) = 0 then raise exception 'Kein Empfänger mit Konto' using errcode = '22023'; end if;
  if cardinality(v_ids) > 200 then raise exception 'Zu viele Empfänger' using errcode = '22023'; end if;

  insert into public.team_anforderung (id, typ, von, frist, details)
  values (p_id, p_typ, ich, p_frist, v_details)
  on conflict (id) do nothing
  returning true into v_neu;
  if not coalesce(v_neu, false) then
    return jsonb_build_object('id', p_id, 'neu', false, 'empfaenger',
      (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = p_id), 'ohne_konto', to_jsonb(v_ohne));
  end if;

  -- m-k2 (C.rel-dt z1jn) : Frist schon in < 2 h → « Neue Anfrage » IST die Vorwarnung ;
  -- die Stufe « Frist läuft bald ab » gilt als gesendet. « Frist abgelaufen » bleibt.
  insert into public.team_anforderung_empfaenger (anforderung_id, profil, auto_vor_am)
  select p_id, unnest(v_ids), case when p_frist <= now() + interval '2 hours' then now() end on conflict do nothing;
  get diagnostics v_zahl = row_count;
  insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, zahl) values (p_id, ich, 'gestellt', v_zahl);

  foreach v_profil in array v_ids loop
    perform public.notification_upsert(v_profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Neue Anfrage der Disposition', public.team_anforderung_titel(p_typ) || ' · Frist ' || public.team_frist_text(p_frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', p_id), 'anf:' || p_id || ':neu:' || v_profil::text, ich);
  end loop;
  return jsonb_build_object('id', p_id, 'neu', true, 'empfaenger', v_zahl, 'ohne_konto', to_jsonb(v_ohne));
end $$;
revoke execute on function public.team_anforderung_stellen(text, text, timestamptz, text[], jsonb) from public, anon;
grant execute on function public.team_anforderung_stellen(text, text, timestamptz, text[], jsonb) to authenticated, service_role;

-- ------------------------------------------------------------
--  LESEN (Dispo) — recopiée de 20261108203000 ; ajouts : details lisibles + quelle (270500).
-- ------------------------------------------------------------
create or replace function public.team_anforderungen_lesen(p_mit_zurueckgezogenen boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if not public.team_dispo_konto(ich) then return null; end if;
  return jsonb_build_object('jetzt', now(), 'anforderungen', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', a.id, 'typ', a.typ, 'fluss', public.team_anforderung_fluss(a.typ), 'details', public.team_anforderung_details_lesbar(a.details, ich),
      'frist', a.frist, 'erstellt_am', a.erstellt_am, 'zurueckgezogen_am', a.zurueckgezogen_am,
      'von', a.von, 'von_name', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = a.von),
      'meine', a.von = ich,
      'faelligkeit', public.team_faelligkeit(a.frist),
      'gesamt', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id),
      'erledigt', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'erledigt'),
      'ueberfaellig', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen' and a.frist <= now()),
      'erinnert', (select coalesce(sum(e.erinnert_zahl), 0) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id),
      -- 270500 : la source, si ICH peut la lire ; n / m selon la règle A 8g45.
      -- m = destinataires actifs (team_ma_konto) ; n = réponse faite au sens de la source ; m = 0 → n = m = null.
      'quelle', (select q || case when z.m > 0 then jsonb_build_object('n', z.n, 'm', z.m) else jsonb_build_object('n', null, 'm', null) end
        from (select public.team_anforderung_quelle(a.details -> 'bezug', ich) as q) s
        cross join lateral (select count(*) as m,
                 count(*) filter (where e.status = 'erledigt'
                   or (s.q ->> 'gruppe_typ' = 'unterweisung' and s.q ->> 'nachricht' is not null
                       and exists (select 1 from public.team_gruppen_bestaetigungen b
                                     join public.team_gruppen_nachrichten gn on gn.id = b.nachricht
                                    where b.nachricht = s.q ->> 'nachricht' and b.profil = e.profil
                                      and gn.gruppe::text = substr(s.q ->> 'konv', 8)
                                      and gn.bestaetigung and gn.zurueckgezogen is null))) as n
            from public.team_anforderung_empfaenger e
           where e.anforderung_id = a.id and public.team_ma_konto(e.profil)) z
        where q is not null),
      'empfaenger', (select coalesce(jsonb_agg(jsonb_build_object(
          'profil', e.profil, 'name', public.team_anzeige_name(p.name, p.email), 'mitarbeiter_id', p.mitarbeiter_id,
          'status', case when e.status = 'offen' and a.frist <= now() then 'ueberfaellig' else e.status end,
          'antwort', e.antwort, 'beantwortet_am', e.beantwortet_am,
          'erinnert_zahl', e.erinnert_zahl, 'zuletzt_erinnert_am', e.zuletzt_erinnert_am) order by p.name), '[]'::jsonb)
        from public.team_anforderung_empfaenger e join public.profiles p on p.id = e.profil where e.anforderung_id = a.id))
      order by a.frist, a.id)
    from public.team_anforderung a
   where p_mit_zurueckgezogenen or a.zurueckgezogen_am is null), '[]'::jsonb));
end $$;
revoke execute on function public.team_anforderungen_lesen(boolean) from public, anon;
grant execute on function public.team_anforderungen_lesen(boolean) to authenticated, service_role;

-- ------------------------------------------------------------
--  FÜR DICH (Mitarbeiter) — recopiée de 20261108203000 ; ajouts : details lisibles + quelle (270500).
-- ------------------------------------------------------------
create or replace function public.team_fuer_dich_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if not public.team_ma_konto(ich) then return null; end if;
  return jsonb_build_object(
    'jetzt', now(),
    'offen', coalesce((select jsonb_agg(jsonb_build_object(
        'id', a.id, 'typ', a.typ, 'fluss', public.team_anforderung_fluss(a.typ), 'titel', public.team_anforderung_titel(a.typ),
        'details', public.team_anforderung_details_lesbar(a.details, ich), 'frist', a.frist, 'faelligkeit', public.team_faelligkeit(a.frist),
        'von_name', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = a.von),
        -- 270500 : la source, si ICH peut la lire ; jamais le statut des collègues (n = m = null).
        'quelle', (select q || jsonb_build_object('n', null, 'm', null)
          from (select public.team_anforderung_quelle(a.details -> 'bezug', ich) as q) s where q is not null),
        'antwort', e.antwort, 'erinnert_zahl', e.erinnert_zahl) order by a.frist, a.id)
      from public.team_anforderung_empfaenger e join public.team_anforderung a on a.id = e.anforderung_id
     where e.profil = ich and e.status = 'offen' and a.zurueckgezogen_am is null), '[]'::jsonb),
    'erledigt', coalesce((select jsonb_agg(jsonb_build_object(
        'id', a.id, 'typ', a.typ, 'titel', public.team_anforderung_titel(a.typ), 'frist', a.frist,
        'beantwortet_am', e.beantwortet_am) order by e.beantwortet_am desc)
      from public.team_anforderung_empfaenger e join public.team_anforderung a on a.id = e.anforderung_id
     where e.profil = ich and e.status = 'erledigt' and a.zurueckgezogen_am is null
       and e.beantwortet_am > now() - interval '14 days'), '[]'::jsonb),
    'ueberfaellig', (select count(*) from public.team_anforderung_empfaenger e join public.team_anforderung a on a.id = e.anforderung_id
     where e.profil = ich and e.status = 'offen' and a.zurueckgezogen_am is null and a.frist <= now()));
end $$;
revoke execute on function public.team_fuer_dich_lesen() from public, anon;
grant execute on function public.team_fuer_dich_lesen() to authenticated, service_role;
