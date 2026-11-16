-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 3 — ln_einreichen / tankbeleg_einreichen :
-- la garde de propriété ne se laisse plus sauter.
--
-- Les deux fonctions (SECURITY DEFINER, EXECUTE authenticated ; dernière
-- définition : 20260724250000) gardaient ainsi :
--     if public.jwt_rolle() is not null and <pas à moi> and not authorize(…)
-- « jwt_rolle() null » voulait dire « le serveur » (rejeu de migration). Mais
-- jwt_rolle() lit le claim user_role, que custom_access_token_hook ne pose que
-- si profiles.rolle n'est pas null : un compte CONNECTÉ sans rôle (profil
-- disposition au drole inconnu, compte sans profil) passait pour le serveur et
-- sautait toute la garde. Mesuré (banc l3) : ce compte dépose le Tankbeleg
-- d'un autre avec un montant 0 et lui fait porter une dette (ma_konto_bewegungen),
-- ou passe le LN d'un autre à « eingereicht ».
--   → « le serveur » = auth.uid() is null, derrière l'INTERRUPTEUR
--     read_from.einreichen_garde_ohne_claim (AUS par défaut = « le serveur »
--     reste jwt_rolle() null, comme avant ; ordre de A, 11.11 : aucun droit
--     retiré sans interrupteur AUS). Un compte sans rôle n'a aucun écran.
--
-- Seconde faute, ln_einreichen seulement : « null is distinct from null » est
-- faux — tout compte SANS fiche Mitarbeiter (un profil de bureau sans
-- ln.bearbeiten) est pris pour le propriétaire d'un LN sans Sakra.
--   → fermé derrière l'INTERRUPTEUR read_from.ln_einreichen_streng (AUS par
--     défaut) : un profil de bureau s'en sert peut-être aujourd'hui (l'appel
--     « en plus » de src/modules/ln/repository.js). Décision du propriétaire.
--     Runbook : docs/schalter/lot-l-sicherheit.md.
--
-- Le reste des deux corps est repris MOT POUR MOT de la définition en place
-- (pg_get_functiondef de la base reconstruite) : signature, SECURITY DEFINER,
-- search_path, idempotence par request_id, écritures. Les grants restent
-- (create or replace ne les touche pas). Idempotente. Aucune donnée touchée.
-- =============================================================================

create or replace function public.ln_einreichen(p_ln_id uuid, p_datei_id uuid DEFAULT NULL::uuid, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  l record;
  v_ma uuid := public.eigene_mitarbeiter_id();
  v_ev bigint;
begin
  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  -- LOT L (11.11.2026) : « le serveur passe » = AUCUN utilisateur (auth.uid() null),
  -- plus « un compte sans claim user_role ». Et, interrupteur
  -- read_from.ln_einreichen_streng = 'ein' : un compte SANS fiche Mitarbeiter
  -- n'est plus pris pour le propriétaire d'un LN sans Sakra (null = null).
  if (case when coalesce((select c.value ->> 'einreichen_garde_ohne_claim' from public.app_config c
                         where c.key = 'read_from'), '') = 'ein'
             then auth.uid() is not null
             else public.jwt_rolle() is not null end)
     and (l.sakra_mitarbeiter_id is distinct from v_ma
          or (v_ma is null
              and coalesce((select c.value ->> 'ln_einreichen_streng' from public.app_config c
                             where c.key = 'read_from'), '') = 'ein'))
     and not public.authorize('ln.bearbeiten') then
    raise exception 'Leistungsnachweis gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id, 'request_id', p_request_id),
      'rpc:ln_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id)
    );
  end if;

  if l.status not in ('angefordert', 'abgelehnt') then
    raise exception 'LN im Status % kann nicht eingereicht werden', l.status;
  end if;

  update public.leistungsnachweise
    set status = 'eingereicht',
        datei_id = coalesce(p_datei_id, datei_id),
        eingereicht_am = now()
    where id = p_ln_id;

  update public.erinnerungen set aktiv = false
    where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

  perform public.benachrichtige_rolle(
    'ln_manager', 'ln_eingereicht', 'wichtig',
    'Leistungsnachweis zu prüfen',
    'Ein LN wurde eingereicht und wartet auf Prüfung.',
    'leistungsnachweise', p_ln_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'eingereicht');
end $fn$
;

create or replace function public.tankbeleg_einreichen(p_transaktion_id uuid, p_datei_id uuid, p_beleg_betrag numeric, p_ocr_betrag numeric DEFAULT NULL::numeric, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  b record;
  v_ma   uuid := public.eigene_mitarbeiter_id();
  v_ev   bigint;
  v_diff numeric(12,2);
  v_neg  numeric(12,2);
begin
  if p_beleg_betrag is null or p_beleg_betrag < 0 then
    raise exception 'Beleg-Betrag fehlt oder ist negativ';
  end if;

  select tb.*, a.mitarbeiter_id, a.id as anfrage_id
    into b
    from public.tankbelege tb
    join public.kraftstoff_transaktionen t on t.id = tb.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where tb.transaktion_id = p_transaktion_id
    for update of tb;
  if not found then
    raise exception 'Kein Tankbeleg zu Transaktion %', p_transaktion_id;
  end if;

  -- Propriétaire (le MA de l'Anfrage) ou gestionnaire ; le serveur (jwt null)
  -- passe (rejeu de migration §6).
  -- LOT L (11.11.2026) : le serveur = aucun utilisateur (auth.uid() null) ; un
  -- compte sans claim user_role n'est PAS le serveur.
  if (case when coalesce((select c.value ->> 'einreichen_garde_ohne_claim' from public.app_config c
                         where c.key = 'read_from'), '') = 'ein'
             then auth.uid() is not null
             else public.jwt_rolle() is not null end)
     and b.mitarbeiter_id is distinct from v_ma
     and not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Tankbeleg gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag, 'request_id', p_request_id),
      'rpc:tankbeleg_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', b.id, 'status', b.status);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag)
    );
  end if;

  if b.status <> 'fehlt' then
    raise exception 'Tankbeleg bereits eingereicht (Status %)', b.status;
  end if;

  v_diff := round(p_beleg_betrag - b.betrag_gesendet, 2);
  v_neg  := least(v_diff, 0);

  update public.tankbelege
    set datei_id = p_datei_id,
        beleg_betrag = round(p_beleg_betrag, 2),   -- la saisie du MA — l'OCR ne s'applique JAMAIS seul
        ocr_betrag = p_ocr_betrag,
        ocr_status = case when p_ocr_betrag is not null then 'vorschlag'::public.ocr_status end,
        status = 'eingereicht',
        verbucht_differenz = v_neg
    where id = b.id;

  -- Beleg < envoyé : la différence est portée au compte du MA (dette).
  if v_neg < 0 then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (b.mitarbeiter_id, v_neg, 'tankbeleg_differenz', 'tankbelege', b.id, auth.uid());
    perform public.benachrichtige_mitarbeiter(
      b.mitarbeiter_id, 'tankbeleg_differenz', 'wichtig',
      format('Tankbeleg-Differenz: %s €', v_neg),
      format('Beleg %s € < gesendet %s € — die Differenz wird Ihrem Konto belastet.',
             round(p_beleg_betrag, 2), b.betrag_gesendet),
      'tankbelege', b.id
    );
  end if;

  update public.kraftstoff_anfragen set status = 'beleg_erhalten' where id = b.anfrage_id;

  -- Relance terminée (le Beleg est là) ; la Prüfung reste à faire.
  update public.erinnerungen set aktiv = false
    where typ = 'tankbeleg' and ref_tabelle = 'tankbelege' and ref_id = b.id and aktiv;

  perform public.benachrichtige_rolle(
    'kraftstoff', 'tankbeleg_eingereicht', 'info',
    'Tankbeleg eingereicht — bitte prüfen',
    format('Beleg %s € (gesendet %s €)%s.', round(p_beleg_betrag, 2), b.betrag_gesendet,
           case when p_ocr_betrag is not null then format(' — OCR-Vorschlag %s €', p_ocr_betrag) else '' end),
    'tankbelege', b.id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'tankbeleg_id', b.id,
    'differenz', v_diff,
    'saldo_belastung', v_neg
  );
end $fn$
;
