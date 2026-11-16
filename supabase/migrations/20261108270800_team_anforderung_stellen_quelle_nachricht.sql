-- =============================================================================
-- LAUF 4 · B.ks3-f · KOMM E8 — delta de 20261108270500 (déjà au staging, inchangé).
-- 08.11.2026, numéro PROVISOIRE 20261108270800 (A donne le définitif). DÉCIDÉ B.
-- =============================================================================
-- QUOI (rejouable) : team_anforderung_stellen, recopiée de 20261108270500 ; seul
--   ajout le contrôle « 270800 » : pour une source de groupe (bezug.konv
--   'gruppe:<uuid>'), une bezug.nachricht donnée doit être un message DE CE groupe
--   (team_gruppen_nachrichten.gruppe), sinon 22023 « Nachricht nicht in der Quelle »
--   et rien n'est créé. Un message retiré de ce groupe reste accepté (la lecture
--   ne le compte plus). Brett / Alle / Dispo-Gruppe : inchangés.
-- DROITS : grants, SECURITY DEFINER et search_path identiques à 270500. Pas de
--   table, pas de DELETE, pas de trigger.
-- Banc : src/__tests__/komm-e8-bezug/anforderung-bezug-pglite.test.js (cas « G à la
--   création », mutant MS).
-- ROLLBACK : rejouer team_anforderung_stellen de 20261108270500.
-- =============================================================================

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
    -- 270800 : bezug.nachricht d'un groupe = un message de CE groupe (sinon 22023, rien n'est créé).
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
