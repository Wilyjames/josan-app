-- =============================================================================
-- 20261128180000_kraftstoff_beleg_ablehnen.sql — M3, 28.11.2026
-- Le Kraftstoff-Manager REFUSE (« ablehnen ») un Tankbeleg déposé et pas encore
-- geprüft. SOUS INTERRUPTEUR AUS :
--   app_config.read_from["kraftstoff:beleg_ablehnen"] = "an"
-- (lu par public.app_state_schalter_an). AUS (défaut) : la porte RPC refuse
-- (55000), les déclencheurs rendent NEW/OLD tout de suite — l'app d'aujourd'hui.
--
-- LA VÉRITÉ reste app_state 'state:fuelreq' (read_from.kraftstoff = "kv") :
-- le client écrit le refus dans belege[] (le Beleg redevient « fehlt », ses
-- pièces et montants partent dans `ablehnungen[]`, jamais effacés) — même
-- chemin que le dépôt stellvertretend (20261127140000) : ① porte serveur qui
-- juge et protocole, ② écriture KV qui cite la ligne du protocole, ③ garde.
--
-- CE QUE POSE CE FICHIER
--   ① public.kraftstoff_beleg_ablehnung — le protocole, EN AJOUT SEUL : qui
--      (auth.uid, serveur), quand (now(), serveur), motif (liste fermée),
--      commentaire (≥ 10 caractères), Beleg, transaction, Mitarbeiter, pièces
--      (ids + sha256), montant, différence déjà portée au compte, état d'avant.
--      Mêmes droits que kraftstoff_beleg_stellvertretend : RLS (Kraftstoff-
--      Manager, direction, le Mitarbeiter pour les siennes), revoke, aucun
--      UPDATE/DELETE/TRUNCATE pour personne (déclencheur).
--   ② public.kraftstoff_beleg_ablehnen_protokollieren(beleg, grund, kommentar)
--      — la SEULE porte d'écriture du protocole (SECURITY DEFINER) :
--      · droit : kraftstoff.bearbeiten ou sonder.vollzugriff (Kraftstoff-
--        Manager, Geschäftsführung, Administrator — les mêmes que le dépôt
--        stellvertretend) ; jamais sur SA propre transaction. L'Einsatzleitung
--        (schreiben.kraftstoff, qui prüft à l'écran) n'est PAS admise : elle écrit
--        state:fuelreq par SA part, où les montants des autres sont masqués —
--        sa contre-écriture du compte arriverait sans montant (dette fausse,
--        mesuré au banc) ;
--      · Grund ∈ {unleserlich, falsche Transaktion, Betrag oder Datum passt
--        nicht, doppelt, Sonstiges} ; Kommentar ≥ 10 caractères (trim) ;
--      · seulement un Beleg « eingereicht » (ni geprüft, ni déjà abgelehnt =
--        redevenu « fehlt », ni Beleg direct sans transaction) ;
--      · PAIE : si la différence de ce Beleg (verbuchtDifferenz < 0) a déjà pu
--        entrer dans un Lohnabzug (vorgeschlagen/bestätigt) ou une Aufrechnung
--        posés depuis son dépôt → refus 55006 : la reprise d'une écriture de
--        paie n'est PAS codée ici (question pour la propriétaire) ;
--      · le même refus rejoué par le même auteur (réponse perdue) rend la
--        ligne déjà écrite ; un second refus du même dépôt : 23505.
--   ③ déclencheurs BEFORE sur app_state (WHEN sur la clé) :
--      · state:fuelreq — une entrée `ablehnungen[]` ne s'efface ni ne change,
--        le Beleg qui la porte ne disparaît pas ; une entrée NOUVELLE cite une
--        ligne du protocole (même Beleg, même transaction, même motif, même
--        auteur, même dépôt « eingereicht ») et laisse le Beleg « fehlt ».
--      · file:<id> — une pièce d'un Beleg refusé ne se réécrit ni ne s'efface.
--
-- CE QUE CE FICHIER NE TOUCHE PAS : aucune table ni fonction Lohn, Urlaub,
--   Abwesenheit, Zeitbefund, Stundenzettel ; la règle tankbeleg_differenz ;
--   aucun rôle, aucun droit, aucune ligne de matrice ; aucun objet existant
--   redéfini ni référencé (les deux fonctions « eigen » sont des copies
--   propres, pour que l'inverse de 20261127140000 reste exact).
-- Bancs : src/modules/kraftstoff/__tests__/beleg-ablehnen-pglite.test.js
-- Inverse exact : supabase/rollback/20261128180000_kraftstoff_beleg_ablehnen_inverse.sql
-- Rejouable.
-- =============================================================================

-- ① le protocole ---------------------------------------------------------------
create table if not exists public.kraftstoff_beleg_ablehnung (
  id                   uuid primary key default gen_random_uuid(),
  akteur               uuid not null,
  akteur_rolle         text,
  am                   timestamptz not null default now(),
  mitarbeiter_id       text not null,
  transaktion_id       text not null,
  beleg_id             text not null,
  beleg_eingereicht_am text not null default '',
  grund                text not null,
  kommentar            text not null,
  datei_ids            text[] not null default '{}',
  sha256               text[] not null default '{}',
  beleg_betrag         numeric(12,2),
  verbucht_differenz   numeric(12,2),
  vorher               jsonb,
  constraint kba_grund check (grund in ('unleserlich', 'falsche Transaktion', 'Betrag oder Datum passt nicht', 'doppelt', 'Sonstiges')),
  constraint kba_kommentar check (char_length(btrim(kommentar)) >= 10)
);
create unique index if not exists kba_einmal_je_einreichung on public.kraftstoff_beleg_ablehnung (beleg_id, beleg_eingereicht_am);
create index if not exists kba_transaktion_idx on public.kraftstoff_beleg_ablehnung (transaktion_id, am);
create index if not exists kba_datei_idx on public.kraftstoff_beleg_ablehnung using gin (datei_ids);
create index if not exists kba_am_idx on public.kraftstoff_beleg_ablehnung (am desc);
comment on table public.kraftstoff_beleg_ablehnung is
  '20261128180000 : protocole EN AJOUT SEUL des Tankbelege refusés (abgelehnt) par le Kraftstoff-Manager. Écrit uniquement par kraftstoff_beleg_ablehnen_protokollieren ; aucun UPDATE/DELETE/TRUNCATE (déclencheur + revoke + RLS).';

alter table public.kraftstoff_beleg_ablehnung enable row level security;
alter table public.kraftstoff_beleg_ablehnung force row level security;
revoke all on table public.kraftstoff_beleg_ablehnung from public, anon, authenticated;
grant select on table public.kraftstoff_beleg_ablehnung to authenticated;

-- les ids sous lesquels le compte appelant EST un Mitarbeiter (copie de kraftstoff_beleg_stv_eigene_ids, 20261127140000)
create or replace function public.kraftstoff_beleg_abl_eigene_ids()
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct t.i) filter (where t.i is not null and t.i <> ''), '{}')
    from (
      select unnest(public.app_state_eigene_ids()) as i
      union all
      select unnest(array[p.mitarbeiter_id,
                          regexp_replace(coalesce(p.mitarbeiter_id, ''), '^ma:', ''),
                          'ma:' || nullif(regexp_replace(coalesce(p.mitarbeiter_id, ''), '^ma:', ''), ''),
                          p.mitarbeiter_uuid::text])
        from public.profiles p
       where p.id = auth.uid()
    ) t;
$$;
revoke all on function public.kraftstoff_beleg_abl_eigene_ids() from public, anon;
grant execute on function public.kraftstoff_beleg_abl_eigene_ids() to authenticated;   -- lu par la policy kba_select : ne rend que les ids du compte appelant

create or replace function public.kraftstoff_beleg_abl_ist_eigen(p_ma text, p_ids text[])
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(nullif(btrim(coalesce(p_ma, '')), '') is not null
    and (p_ma = any (coalesce(p_ids, '{}'))
         or regexp_replace(p_ma, '^ma:', '') = any (coalesce(p_ids, '{}'))
         or ('ma:' || regexp_replace(p_ma, '^ma:', '')) = any (coalesce(p_ids, '{}'))), false);
$$;
revoke all on function public.kraftstoff_beleg_abl_ist_eigen(text, text[]) from public, anon;
grant execute on function public.kraftstoff_beleg_abl_ist_eigen(text, text[]) to authenticated;   -- pure, lue par la policy kba_select

drop policy if exists kba_select on public.kraftstoff_beleg_ablehnung;
create policy kba_select on public.kraftstoff_beleg_ablehnung
  for select to authenticated
  using (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')
         or public.kraftstoff_beleg_abl_ist_eigen(mitarbeiter_id, public.kraftstoff_beleg_abl_eigene_ids()));

create or replace function public.kraftstoff_beleg_abl_unveraenderlich()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  raise exception using errcode = '42501',
    message = 'Protokoll abgelehnter Tankbelege: Einträge werden nie geändert oder gelöscht';
end
$$;
revoke all on function public.kraftstoff_beleg_abl_unveraenderlich() from public, anon, authenticated;

drop trigger if exists trg_kba_unveraenderlich on public.kraftstoff_beleg_ablehnung;
create trigger trg_kba_unveraenderlich
  before update or delete on public.kraftstoff_beleg_ablehnung
  for each row execute function public.kraftstoff_beleg_abl_unveraenderlich();
drop trigger if exists trg_kba_kein_truncate on public.kraftstoff_beleg_ablehnung;
create trigger trg_kba_kein_truncate
  before truncate on public.kraftstoff_beleg_ablehnung
  for each statement execute function public.kraftstoff_beleg_abl_unveraenderlich();

-- un horodatage ISO du client, ou NULL (jamais d'erreur)
create or replace function public.kraftstoff_beleg_abl_ts(p text)
returns timestamptz
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if nullif(btrim(coalesce(p, '')), '') is null then return null; end if;
  return p::timestamptz;
exception when others then
  return null;
end
$$;
revoke all on function public.kraftstoff_beleg_abl_ts(text) from public, anon, authenticated;

-- ② la porte ---------------------------------------------------------------------
create or replace function public.kraftstoff_beleg_ablehnen_protokollieren(
  p_beleg_id  text,
  p_grund     text,
  p_kommentar text
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := auth.uid();
  v_rolle   text;
  s         jsonb;
  b         jsonb;
  tx        jsonb;
  an        jsonb;
  v_ma      text;
  v_seit    timestamptz;
  v_verbucht numeric;
  v_basis   numeric;
  v_dateien text[] := '{}';
  v_sha     text[] := '{}';
  v_alt     public.kraftstoff_beleg_ablehnung%rowtype;
  v_id      uuid;
  v_am      timestamptz;
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_ablehnen') then
    raise exception using errcode = '55000', message = 'Beleg ablehnen ist nicht eingeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) lehnt Tankbelege ab';
  end if;
  select coalesce(nullif(p.drole, ''), p.role::text) into v_rolle from public.profiles p where p.id = v_uid;

  if p_grund is null or p_grund not in ('unleserlich', 'falsche Transaktion', 'Betrag oder Datum passt nicht', 'doppelt', 'Sonstiges') then
    raise exception using errcode = '22023', message = 'Grund ist Pflicht (unleserlich, falsche Transaktion, Betrag oder Datum passt nicht, doppelt, Sonstiges)';
  end if;
  if char_length(btrim(coalesce(p_kommentar, ''))) < 10 then
    raise exception using errcode = '22023', message = 'Kommentar ist Pflicht (mindestens 10 Zeichen)';
  end if;

  begin select value::jsonb into s from public.app_state where key = 'state:fuelreq';
  exception when others then s := null; end;
  if s is null or jsonb_typeof(s) <> 'object' then
    raise exception using errcode = 'P0002', message = 'Tankbeleg nicht gefunden';
  end if;
  select e into b from jsonb_array_elements(case when jsonb_typeof(s -> 'belege') = 'array' then s -> 'belege' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = p_beleg_id
     and coalesce(e ->> 'geloescht', 'false') <> 'true' limit 1;
  if b is null then
    raise exception using errcode = 'P0002', message = 'Tankbeleg nicht gefunden';
  end if;
  if coalesce(b ->> 'status', 'fehlt') <> 'eingereicht' then
    raise exception using errcode = '22023',
      message = 'Nur ein eingereichter, noch nicht geprüfter Tankbeleg kann abgelehnt werden (Status ' || coalesce(b ->> 'status', 'fehlt') || ')';
  end if;
  select e into tx from jsonb_array_elements(case when jsonb_typeof(s -> 'transaktionen') = 'array' then s -> 'transaktionen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = b ->> 'transaktionId' limit 1;
  if tx is null then
    raise exception using errcode = '22023', message = 'Tankbeleg ohne Transaktion — Ablehnen nur für Belege einer Kraftstoff-Anfrage';
  end if;
  select e into an from jsonb_array_elements(case when jsonb_typeof(s -> 'anfragen') = 'array' then s -> 'anfragen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = tx ->> 'anfrageId' limit 1;
  v_ma := coalesce(nullif(tx ->> 'maId', ''), nullif(an ->> 'maId', ''));
  if v_ma is null then
    raise exception using errcode = 'P0002', message = 'Mitarbeiter der Transaktion nicht gefunden';
  end if;
  if public.kraftstoff_beleg_abl_ist_eigen(v_ma, public.kraftstoff_beleg_abl_eigene_ids()) then
    raise exception using errcode = '42501',
      message = 'Eigene Tankbelege lehnt nicht der Kraftstoff-Manager ab — das macht eine andere Person';
  end if;

  -- le même dépôt déjà refusé : le rejeu du même auteur rend sa ligne, sinon 23505
  select * into v_alt from public.kraftstoff_beleg_ablehnung
   where beleg_id = p_beleg_id and beleg_eingereicht_am = coalesce(b ->> 'createdAt', '') limit 1;
  if found then
    if v_alt.akteur = v_uid and v_alt.grund = p_grund and v_alt.kommentar = btrim(p_kommentar) then
      return jsonb_build_object('id', v_alt.id, 'am', v_alt.am, 'mitarbeiterId', v_alt.mitarbeiter_id, 'rolle', v_alt.akteur_rolle,
                                'grund', v_alt.grund, 'verbuchtDifferenz', v_alt.verbucht_differenz, 'schon', true);
    end if;
    raise exception using errcode = '23505', message = 'Dieser Tankbeleg wurde bereits abgelehnt';
  end if;

  -- PAIE : la différence de ce Beleg est-elle déjà passée dans une retenue ou une Aufrechnung ?
  begin v_basis := coalesce(nullif(b ->> 'betragAusgezahlt', '')::numeric, nullif(b ->> 'betragGesendet', '')::numeric, 0);
  exception when others then v_basis := 0; end;
  begin v_verbucht := coalesce(nullif(b ->> 'verbuchtDifferenz', '')::numeric,
                               least(coalesce(nullif(b ->> 'belegBetrag', '')::numeric, 0) - v_basis, 0));
  exception when others then v_verbucht := 0; end;
  if v_verbucht < 0 then
    v_seit := public.kraftstoff_beleg_abl_ts(b ->> 'createdAt');
    if exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(s -> 'lohnabzuege') = 'array' then s -> 'lohnabzuege' else '[]'::jsonb end) l
          where jsonb_typeof(l) = 'object' and l ->> 'maId' = v_ma and l ->> 'status' in ('vorgeschlagen', 'bestaetigt')
            and (v_seit is null or public.kraftstoff_beleg_abl_ts(coalesce(l ->> 'vorgeschlagenAm', l ->> 'createdAt')) is null
                 or public.kraftstoff_beleg_abl_ts(coalesce(l ->> 'vorgeschlagenAm', l ->> 'createdAt')) >= v_seit))
       or exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(s -> 'bewegungen') = 'array' then s -> 'bewegungen' else '[]'::jsonb end) w
          where jsonb_typeof(w) = 'object' and w ->> 'maId' = v_ma and w ->> 'grund' in ('aufrechnung', 'lohnabzug')
            and (v_seit is null or public.kraftstoff_beleg_abl_ts(w ->> 'createdAt') is null
                 or public.kraftstoff_beleg_abl_ts(w ->> 'createdAt') >= v_seit)) then
      raise exception using errcode = '55006',
        message = 'Die Differenz dieses Belegs ist bereits in einem Lohnabzug oder einer Aufrechnung — Ablehnen erst nach Klärung mit der Lohnbuchhaltung';
    end if;
  end if;

  select coalesce(array_agg(x), '{}') into v_dateien
    from jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateien') = 'array' and jsonb_array_length(b -> 'dateien') > 0 then b -> 'dateien'
                                        else jsonb_build_array(b ->> 'dateiId') end) x
   where x is not null and x <> '';
  select coalesce(array_agg(x), '{}') into v_sha
    from jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateienSha256') = 'array' then b -> 'dateienSha256' else '[]'::jsonb end) x
   where x is not null and x <> '';

  insert into public.kraftstoff_beleg_ablehnung (
    akteur, akteur_rolle, mitarbeiter_id, transaktion_id, beleg_id, beleg_eingereicht_am, grund, kommentar,
    datei_ids, sha256, beleg_betrag, verbucht_differenz, vorher)
  values (
    v_uid, v_rolle, v_ma, b ->> 'transaktionId', p_beleg_id, coalesce(b ->> 'createdAt', ''), p_grund, btrim(p_kommentar),
    v_dateien, v_sha,
    case when nullif(b ->> 'belegBetrag', '') ~ '^-?[0-9]+(\.[0-9]+)?$' then (b ->> 'belegBetrag')::numeric end,
    v_verbucht, b)
  returning id, am into v_id, v_am;

  return jsonb_build_object('id', v_id, 'am', v_am, 'mitarbeiterId', v_ma, 'rolle', v_rolle, 'grund', p_grund,
                            'verbuchtDifferenz', v_verbucht, 'schon', false);
end
$$;
revoke all on function public.kraftstoff_beleg_ablehnen_protokollieren(text, text, text) from public, anon;
grant execute on function public.kraftstoff_beleg_ablehnen_protokollieren(text, text, text) to authenticated;

-- ③a la garde de state:fuelreq ------------------------------------------------------
create or replace function public.kraftstoff_beleg_ablehnung_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  a jsonb; r jsonb; e jsonb; ab jsonb; v_ok boolean;
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_ablehnen') then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  begin select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null; end;

  -- (1) une Ablehnung en place ne s'efface ni ne change ; son Beleg ne disparaît pas
  if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'belege') = 'array' then
    for a in select x from jsonb_array_elements(alt -> 'belege') x
              where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'ablehnungen') = 'array'
                and jsonb_array_length(x -> 'ablehnungen') > 0 loop
      r := null;
      select x into r from jsonb_array_elements(case when jsonb_typeof(neu -> 'belege') = 'array' then neu -> 'belege' else '[]'::jsonb end) x
       where jsonb_typeof(x) = 'object' and x ->> 'id' = a ->> 'id' limit 1;
      if r is null then
        raise exception using errcode = 'check_violation',
          message = 'Abgelehnter Tankbeleg bleibt erhalten (wird nie gelöscht)', detail = coalesce(a ->> 'id', '?');
      end if;
      for e in select z from jsonb_array_elements(a -> 'ablehnungen') z loop
        if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(r -> 'ablehnungen') = 'array' then r -> 'ablehnungen' else '[]'::jsonb end) y
                        where y = e) then
          raise exception using errcode = 'check_violation',
            message = 'Ablehnung eines Tankbelegs wird nie geändert oder entfernt', detail = coalesce(e ->> 'protokollId', '?');
        end if;
      end loop;
    end loop;
  end if;

  -- (2) une Ablehnung NOUVELLE cite sa ligne du protocole et laisse le Beleg « fehlt »
  if jsonb_typeof(neu -> 'belege') = 'array' then
    for r in select x from jsonb_array_elements(neu -> 'belege') x
              where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'ablehnungen') = 'array'
                and jsonb_array_length(x -> 'ablehnungen') > 0 loop
      a := null;
      if alt is not null and jsonb_typeof(alt -> 'belege') = 'array' then
        select x into a from jsonb_array_elements(alt -> 'belege') x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = r ->> 'id' limit 1;
      end if;
      for e in select z from jsonb_array_elements(r -> 'ablehnungen') z loop
        if a is not null and jsonb_typeof(a -> 'ablehnungen') = 'array'
           and exists (select 1 from jsonb_array_elements(a -> 'ablehnungen') y where y = e) then
          continue;
        end if;
        select exists (
          select 1 from public.kraftstoff_beleg_ablehnung p
           where p.id::text = e ->> 'protokollId'
             and p.beleg_id = r ->> 'id'
             and p.transaktion_id = r ->> 'transaktionId'
             and p.grund = e ->> 'grund'
             and (auth.uid() is null or p.akteur = auth.uid())
             and a is not null and a ->> 'status' = 'eingereicht'
             and coalesce(a ->> 'createdAt', '') = p.beleg_eingereicht_am
             and coalesce(r ->> 'status', '') = 'fehlt') into v_ok;
        if not coalesce(v_ok, false) then
          raise exception using errcode = 'check_violation',
            message = 'Abgelehnter Tankbeleg ohne Protokolleintrag — bitte über „Beleg ablehnen“',
            detail = coalesce(r ->> 'id', '?');
        end if;
      end loop;
    end loop;
  end if;
  return new;
end
$$;
revoke all on function public.kraftstoff_beleg_ablehnung_pruefen() from public, anon, authenticated;

drop trigger if exists trg_13_fuelreq_beleg_ablehnung on public.app_state;
create trigger trg_13_fuelreq_beleg_ablehnung
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_beleg_ablehnung_pruefen();

-- ③b les pièces d'un Beleg refusé ----------------------------------------------------
create or replace function public.kraftstoff_beleg_abl_datei_halten()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key text := case when tg_op = 'DELETE' then old.key else new.key end;
  v_id  text := regexp_replace(v_key, '^(demo:)?file:', '');
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_ablehnen') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if exists (select 1 from public.kraftstoff_beleg_ablehnung p where v_id = any (p.datei_ids)) then
    if tg_op = 'DELETE' then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines abgelehnten Tankbelegs wird nie gelöscht', detail = v_key;
    end if;
    if tg_op = 'UPDATE' and new.value is distinct from old.value then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines abgelehnten Tankbelegs wird nie überschrieben', detail = v_key;
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end
$$;
revoke all on function public.kraftstoff_beleg_abl_datei_halten() from public, anon, authenticated;

drop trigger if exists trg_13_datei_beleg_ablehnung on public.app_state;
create trigger trg_13_datei_beleg_ablehnung
  before update on public.app_state
  for each row when (old.key like 'file:%' or old.key like 'demo:file:%')
  execute function public.kraftstoff_beleg_abl_datei_halten();
drop trigger if exists trg_13_datei_beleg_ablehnung_del on public.app_state;
create trigger trg_13_datei_beleg_ablehnung_del
  before delete on public.app_state
  for each row when (old.key like 'file:%' or old.key like 'demo:file:%')
  execute function public.kraftstoff_beleg_abl_datei_halten();

-- la sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state (comme 20261127140000)
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
