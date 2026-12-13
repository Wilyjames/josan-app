-- =============================================================================
-- N1 (13.12.2026, lot réseau) — LE 23514 DE app_state_eigen_schreiben_eintrag (serveur-1213 §2, 2 fois le 07.12).
--
-- L'ÉCRIVAIN : le Mitarbeiter qui envoie son Tankbeleg (kraftstoff/repository.js belegEinreichen / belegErgaenzen,
-- écran Tank). Il lit state:fuelreq EN PART : ses Anfragen, ses Transaktionen, SES Belege. Le contrôle des doublons
-- du client (doppelTor → einreichDoppel) ne compare donc qu'à SES Belege. Le garde serveur trg_11_tankbeleg_doppel
-- (tankbeleg_doppel_pruefen, 20261027120000 / 20261112431150) compare à TOUS les Belege de la clé : le même ticket
-- déjà envoyé par un collègue (même voiture, Fahrgemeinschaft), la même photo, le même kmStand au même montant.
-- → 23514 « Dieser Tankbeleg wurde bereits eingereicht », que l'écran disait « Die Eingabe ist ungültig », sans trace
-- pour le Kraftstoff-Manager. Banc : src/__tests__/n1-reseau-1213/n1-tankbeleg-doppel-23514-pglite.test.js.
--
-- LA CORRECTION : le garde reste tel quel (rien n'est affaibli). Cette fonction le rejoue À BLANC pour l'appelant
-- AVANT l'envoi : la valeur de maintenant, où SEUL le Beleg de cette Transaktion prend le candidat, est écrite dans
-- une sous-transaction toujours annulée ; le refus du garde (et lui seul) est rendu, nommé, sans aucune donnée d'un
-- autre que les ids des Belege en cause (le détail du refus réel les donne déjà). Le client (doppelTor) l'appelle
-- quand il lit la clé en part, et refuse alors AVANT d'écrire, avec la même phrase et la même trace que pour un
-- doublon vu chez lui.
--   · appelant : authentifié, et la Transaktion est LA SIENNE (maId de la Transaktion, sinon de son Anfrage, dans
--     app_state_eigene_ids()) — sinon 42501 ; Transaktion inconnue : P0002 ; candidat illisible : 22023 ;
--   · aucune écriture ne reste : la sous-transaction est toujours annulée (exception sentinelle) ;
--   · tout autre refus pendant l'essai (droit, autre garde) : « doppelt: false » — l'envoi réel jugera.
-- Additive : aucune table, aucune donnée, aucun garde modifié. Inverse : supabase/rollback/ (retire le droit
-- d'exécution, n'efface rien).
-- =============================================================================

do $n1$
begin
  if to_regprocedure('public.app_state_eigene_ids()') is null then return; end if;
  execute $f1$
create or replace function public.kraftstoff_beleg_doppel_vorpruefen(p_beleg jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_wert   jsonb;
  v_tx     jsonb;
  v_eigner text;
  v_alt    jsonb;
  v_b      jsonb;
  v_belege jsonb;
  v_state  text;
  v_msg    text;
  v_det    text;
  v_treff  text;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if p_beleg is null or jsonb_typeof(p_beleg) <> 'object'
     or jsonb_typeof(p_beleg -> 'transaktionId') is distinct from 'string' or btrim(p_beleg ->> 'transaktionId') = '' then
    raise exception using errcode = '22023', message = 'Tankbeleg: Transaktion fehlt';
  end if;
  begin
    select a.value::jsonb into v_wert from public.app_state a where a.key = 'state:fuelreq';
  exception when others then v_wert := null;
  end;
  if v_wert is null or jsonb_typeof(v_wert) <> 'object' then
    raise exception using errcode = 'P0002', message = 'Transaktion nicht gefunden';
  end if;
  select e into v_tx
    from jsonb_array_elements(case when jsonb_typeof(v_wert -> 'transaktionen') = 'array' then v_wert -> 'transaktionen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = btrim(p_beleg ->> 'transaktionId')
   limit 1;
  if v_tx is null then
    raise exception using errcode = 'P0002', message = 'Transaktion nicht gefunden';
  end if;
  v_eigner := nullif(btrim(coalesce(v_tx ->> 'maId', '')), '');
  if v_eigner is null then
    select nullif(btrim(coalesce(e ->> 'maId', '')), '') into v_eigner
      from jsonb_array_elements(case when jsonb_typeof(v_wert -> 'anfragen') = 'array' then v_wert -> 'anfragen' else '[]'::jsonb end) e
     where jsonb_typeof(e) = 'object' and e ->> 'id' = v_tx ->> 'anfrageId'
     limit 1;
  end if;
  if v_eigner is null or not (v_eigner = any (coalesce(public.app_state_eigene_ids(), '{}'::text[]))) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur für die eigene Transaktion';
  end if;

  -- Le Beleg tel que l'envoi le posera : la case de cette Transaktion (son id), sinon un Beleg neuf.
  select e into v_alt
    from jsonb_array_elements(case when jsonb_typeof(v_wert -> 'belege') = 'array' then v_wert -> 'belege' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'transaktionId' = v_tx ->> 'id'
   limit 1;
  v_b := (p_beleg - 'geloescht') || jsonb_build_object(
    'id', coalesce(nullif(v_alt ->> 'id', ''), 'n1-probe'),
    'transaktionId', v_tx ->> 'id',
    'status', 'eingereicht');
  select coalesce(jsonb_agg(e), '[]'::jsonb) || jsonb_build_array(v_b) into v_belege
    from jsonb_array_elements(case when jsonb_typeof(v_wert -> 'belege') = 'array' then v_wert -> 'belege' else '[]'::jsonb end) e
   where not (jsonb_typeof(e) = 'object' and e ->> 'id' = v_b ->> 'id');

  -- L'essai à blanc : le vrai garde juge, puis tout est annulé.
  begin
    update public.app_state set value = jsonb_set(v_wert, '{belege}', v_belege)::text where key = 'state:fuelreq';
    raise exception using errcode = 'P0001', message = 'n1_probe_ende';
  exception when others then
    get stacked diagnostics v_state = returned_sqlstate, v_msg = message_text, v_det = pg_exception_detail;
  end;

  if v_state = '23514' and v_msg = 'Dieser Tankbeleg wurde bereits eingereicht' then
    v_treff := substring(coalesce(v_det, '') from '→ (.*) \([a-z]+\)$');
    return jsonb_build_object('doppelt', true,
      'rang', coalesce(substring(coalesce(v_det, '') from '\(([a-z]+)\)$'), 'datei'),
      'gegen', to_jsonb(coalesce(string_to_array(v_treff, ','), '{}'::text[])));
  end if;
  return jsonb_build_object('doppelt', false);
end;
$fn$;
$f1$;
  execute 'comment on function public.kraftstoff_beleg_doppel_vorpruefen(jsonb) is '
    || quote_literal('N1 (13.12.2026) : rejoue à blanc le garde des doublons de Tankbeleg (trg_11_tankbeleg_doppel) pour SA Transaktion, avant l''envoi — le Mitarbeiter lit state:fuelreq en part et ne voit pas les Belege des autres. Rend {doppelt, rang?, gegen?}. Aucune écriture ne reste.');
  execute 'revoke all on function public.kraftstoff_beleg_doppel_vorpruefen(jsonb) from public, anon';
  execute 'grant execute on function public.kraftstoff_beleg_doppel_vorpruefen(jsonb) to authenticated, service_role';
end
$n1$;
