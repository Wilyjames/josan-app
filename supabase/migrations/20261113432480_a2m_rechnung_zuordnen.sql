-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-06 (audit docs/AUDIT-1113/sql.md) :
-- rechnung_zeitraum_zuordnen et rechnung_zuordnen, à corriger AVANT tout branchement
-- d'écran sur rechnung_zuordnungen / agg_kosten_baustelle.
--
-- État : CODE MORT aujourd'hui — RPC fermées au client par 20261030050000_ext05 (service_role
-- seul), aucun appelant, tables non lues. Le doublement du chiffre d'affaires (betrag_anteil
-- vide → montant entier sur chaque Baustelle) est CONNU et documenté par ext05 ; ce fichier
-- n'y touche pas. Il corrige les deux défauts NON écrits là-bas :
--  ① rechnung_zeitraum_zuordnen (20260717360000 l.416) rattachait TOUTES les Baustellen ayant
--    une Schicht dans la période, quel que soit le client → seulement celles du client de la
--    Rechnung (client de la Schicht, sinon de la Baustelle) ; Rechnung sans client → 22023.
--  ② rechnung_zuordnen (20260717300001 l.402) : deux appels sans request_id = deux lignes →
--    une paire (Rechnung, Baustelle) manuelle non refusée existante est rendue telle quelle.
-- Signatures, security definer, search_path : inchangés. AUCUN grant ici : les grants de la
-- source (authenticated) ont été retirés par ext05 et create or replace garde l'état actuel.
-- Rejouable : create or replace.
-- ROLLBACK : rejouer les deux fonctions de leurs fichiers source (SANS leurs lignes grant).
-- =============================================================================

create or replace function public.rechnung_zeitraum_zuordnen(
  p_rechnung_id uuid,
  p_von         date,
  p_bis         date,
  p_request_id  text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_n      int := 0;
  b        record;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  select * into r from public.rechnungen where id = p_rechnung_id for update;
  if not found then
    raise exception 'Rechnung % nicht gefunden', p_rechnung_id;
  end if;
  if r.storno then
    raise exception 'Stornierte Rechnung kann nicht zugeordnet werden';
  end if;
  -- 06 : sans client, « toutes les Baustellen de la période » mélangerait les clients.
  if nullif(btrim(coalesce(r.kunde, '')), '') is null then
    raise exception 'Rechnung % ohne Kunde: Zeitraum-Zuordnung nicht eindeutig', coalesce(r.nummer, p_rechnung_id::text)
      using errcode = '22023';
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.rechnung_zeitraum_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'nummer', r.nummer, 'request_id', p_request_id),
      'rpc:rechnung_zeitraum_zuordnen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'rechnung_id', p_rechnung_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zeitraum_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'nummer', r.nummer)
    );
  end if;

  update public.rechnungen set von_datum = p_von, bis_datum = p_bis where id = p_rechnung_id;

  -- Chaque Baustelle DU CLIENT DE LA RECHNUNG dans la période reçoit la Rechnungs-Nr (dédupliqué).
  -- 06 : le client se lit sur la Schicht, sinon sur la Baustelle ; une Baustelle sans client
  -- connu n'est pas rattachée (on ne devine pas).
  for b in
    select distinct s.baustelle_id
      from public.schichten s
      left join public.baustellen bs on bs.id = s.baustelle_id
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert'
        and lower(btrim(coalesce(nullif(btrim(s.kunde), ''), bs.kunde, ''))) = lower(btrim(r.kunde))
  loop
    if not exists (
      select 1 from public.rechnung_zuordnungen
      where rechnung_id = p_rechnung_id and baustelle_id = b.baustelle_id
    ) then
      insert into public.rechnung_zuordnungen
        (rechnung_id, baustelle_id, typ, bestaetigt_von, bestaetigt_am, created_by)
      values
        (p_rechnung_id, b.baustelle_id, 'manuell', auth.uid(), now(), auth.uid());
      v_n := v_n + 1;
    end if;
  end loop;

  if v_n > 0 then
    update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;
  end if;

  return jsonb_build_object('bereits_verarbeitet', false, 'rechnung_id', p_rechnung_id,
                            'nummer', r.nummer, 'von', p_von, 'bis', p_bis, 'anzahl_baustellen', v_n);
end $$;

create or replace function public.rechnung_zuordnen(
  p_rechnung_id  uuid,
  p_baustelle_id uuid,
  p_betrag_anteil numeric default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_ev bigint;
  v_id uuid;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into r from public.rechnungen where id = p_rechnung_id for update;
  if not found then
    raise exception 'Rechnung % nicht gefunden', p_rechnung_id;
  end if;
  if r.storno then
    raise exception 'Stornierte Rechnung kann nicht zugeordnet werden';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.rechnung_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'betrag_anteil', p_betrag_anteil, 'request_id', p_request_id),
      'rpc:rechnung_zuordnen:' || p_request_id
    );
    if v_ev is null then
      select id into v_id from public.rechnung_zuordnungen
        where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id and typ = 'manuell'
        order by created_at desc limit 1;
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'betrag_anteil', p_betrag_anteil)
    );
  end if;

  -- 06 : deux appels sans request_id faisaient DEUX lignes pour la même paire.
  select z.id into v_id from public.rechnung_zuordnungen z
   where z.rechnung_id = p_rechnung_id and z.baustelle_id = p_baustelle_id and z.typ = 'manuell'
     and z.abgelehnt_am is null
   order by z.created_at desc limit 1;
  if v_id is not null then
    return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', v_id, 'rechnung_id', p_rechnung_id);
  end if;

  insert into public.rechnung_zuordnungen
    (rechnung_id, baustelle_id, typ, betrag_anteil, bestaetigt_von, bestaetigt_am, created_by)
  values
    (p_rechnung_id, p_baustelle_id, 'manuell', coalesce(p_betrag_anteil, r.betrag), auth.uid(), now(), auth.uid())
  returning id into v_id;

  update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', v_id, 'rechnung_id', p_rechnung_id);
end $$;
