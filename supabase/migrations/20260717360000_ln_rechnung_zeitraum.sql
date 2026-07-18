-- =============================================================================
-- 20260717360000_ln_rechnung_zeitraum.sql — LN / Rechnung / Tankbeleg :
--   modèle Leistungszeitraum + Baustelle (multi-chantiers)
-- =============================================================================
-- Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md, ajouts 17.07.2026) — complète, ne
-- duplique pas, la 1re passe Zeitraum (…350000_p4korr_ln_zeitraum.sql) :
--
--   [LN — 3 sources] « Le LN es pris soit des SAkra , des mitarbeiter , soit le
--     LN manager peut lui meme l upload et le zuordnen a un chantier selon le
--     einsatzzeitraum » → quelle ∈ {sakra, mitarbeiter, ln_manager}.
--   [LN — Beleg + Zeitraum multi-Baustelle] « le LN manager recois un beleg il
--     doit aussi pouvoir l assigner a un baustelle..ou sil est deja assigné , il
--     peut prüfen … et au besoin reassigner a un nouveau chantier..il doit aussi
--     pouvoir einstellen le leistungzeitraum de ce LN et cela sera attribuer a
--     tout les chantier de ce LN » → un LN couvre PLUSIEURS Baustellen sur sa
--     période (many-to-many ln_baustellen) ; einstellen le Leistungszeitraum
--     rattache le LN à TOUTES les Baustellen dont un jour tombe dans [von,bis].
--   [Rechnung — même logique] « il doit pouvoir attribuer un Rechnung Nr a un
--     baustele..si le Rechnung a un Leistungszeitraum … le baustelle innerhalb
--     ce leistungszeitraum recevrons tous ce Rechnungsnummer » + « le
--     Rechnungsnummer est pris directement du ausgangstabelle » → rechnungen
--     porte un Leistungszeitraum (von/bis) et un drapeau source_ausgang +
--     ausgang_ref (la Nr vient de l'Ausgangstabelle, jamais saisie à la main) ;
--     rechnung_zeitraum_zuordnen distribue la Nr à toutes les Baustellen de la
--     période.
--   [Tankbeleg] « le tankbeleg doit aussi etre attribuer a un baustelleksten..
--     plusieurs tankbeleg peuvent etre egalement assigné a un meme
--     baustellekasten avec une note explicative » → tankbelege.baustelle_id
--     (nullable) + note ; 1 Baustelle ← n Tankbelege ; assignation par le
--     LN-Manager (« les tankbeleg sont recu par le LN management », §12).
--
-- Réutilisations (pas de duplication) :
--   · rechnung_zuordnungen (…300000) EST la table « rechnung_baustellen »
--     demandée : (rechnung_id, baustelle_id, typ auto_vorschlag/manuell,
--     bestaetigt_von/am). On ne recrée pas de table ; on l'alimente par les
--     nouveaux RPC Zeitraum/direct.
--   · ln_schichten (…350000) reste la liaison fine LN↔Schichten qui porte la
--     coche ln_status='X' ; ln_baustellen (ci-dessous) est la vue Baustelle du
--     même périmètre (dérivée du Zeitraum), demandée explicitement.
--   · ln_neu_zuordnen (…300001) : CREATE OR REPLACE pour tenir ln_baustellen
--     cohérente lors d'une réassignation manuelle (1 Baustelle).
--   · ln_schichten_haken / ln_zeitraum_vorschlag / ln_zuordnung_bestaetigen /
--     ln_zuordnung_manuell (…350000) restent valides — non touchés.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) LN — 3 sources : enum ln_quelle + colonne quelle.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.ln_quelle as enum (
  'sakra',       -- (a) fourni par le Sakra du chantier
  'mitarbeiter', -- (b) fourni par le Mitarbeiter
  'ln_manager'   -- (c) uploadé DIRECTEMENT par le LN-Manager (zugeordnet par Zeitraum)
);
exception when duplicate_object then null; end $$;

alter table public.leistungsnachweise
  add column if not exists quelle public.ln_quelle;

comment on column public.leistungsnachweise.quelle is
  'Origine du LN (§12) : sakra | mitarbeiter | ln_manager. NULL = LN « 1 Schicht » historique (source implicite = Sakra via sakra_mitarbeiter_id).';

-- Un LN uploadé/erfasst par le LN-Manager (source b/c) n'a pas encore de
-- Baustelle tant qu'il n'est pas zugeordnet par Einsatzzeitraum : baustelle_id
-- devient NULLABLE (schicht_id l'était déjà depuis …350000).
alter table public.leistungsnachweise alter column baustelle_id drop not null;
comment on column public.leistungsnachweise.baustelle_id is
  'Baustelle « principale » du LN (rétrocompat 1 Schicht). Un LN de Zeitraum couvre PLUSIEURS Baustellen via ln_baustellen ; NULL tant que non zugeordnet.';

-- ---------------------------------------------------------------------------
-- 2) ln_baustellen — liaison N:N LN ↔ Baustellen couvertes par le Zeitraum.
--    Un LN de Leistungszeitraum est rattaché à TOUTES les Baustellen dont un
--    jour tombe dans [von,bis]. Écrite par RPC (security definer) uniquement.
-- ---------------------------------------------------------------------------
create table if not exists public.ln_baustellen (
  ln_id        uuid not null references public.leistungsnachweise (id) on delete cascade,
  baustelle_id uuid not null references public.baustellen (id) on delete cascade,
  typ          public.ln_zuordnung_typ not null default 'manuell',  -- vorschlag | manuell
  created_at   timestamptz not null default now(),
  primary key (ln_id, baustelle_id)
);
create index if not exists ln_baustellen_baustelle_idx on public.ln_baustellen (baustelle_id);
comment on table public.ln_baustellen is
  'Baustellen couvertes par un LN de Leistungszeitraum (un LN → plusieurs Baustellen sur sa période). Écrite par RPC.';

-- ---------------------------------------------------------------------------
-- 3) Helper interne : (re)calcule ln_baustellen = Baustellen distinctes ayant
--    une Schicht non stornierte dans [von,bis]. Retourne le nombre de Baustellen.
-- ---------------------------------------------------------------------------
create or replace function public.ln_baustellen_neu_berechnen(
  p_ln_id uuid, p_von date, p_bis date, p_typ public.ln_zuordnung_typ default 'manuell'
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  delete from public.ln_baustellen where ln_id = p_ln_id;
  insert into public.ln_baustellen (ln_id, baustelle_id, typ)
    select distinct p_ln_id, s.baustelle_id, p_typ
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert';
  get diagnostics v_n = row_count;
  return v_n;
end $$;

revoke execute on function public.ln_baustellen_neu_berechnen(uuid, date, date, public.ln_zuordnung_typ) from public;
grant execute on function public.ln_baustellen_neu_berechnen(uuid, date, date, public.ln_zuordnung_typ) to service_role;

-- ---------------------------------------------------------------------------
-- 4) ln_erfassen(quelle, datei, mitarbeiter?) — le LN-Manager enregistre un LN
--    reçu (des 3 sources) OU l'uploade lui-même. Crée un LN de Zeitraum « nu »
--    (schicht_id + baustelle_id NULL) qu'il zuordnet ensuite par Einsatzzeitraum.
--    datei fournie ⇒ 'eingereicht' (prêt à zuordnen) ; sinon 'angefordert'.
-- ---------------------------------------------------------------------------
create or replace function public.ln_erfassen(
  p_quelle        public.ln_quelle,
  p_datei_id      uuid default null,
  p_mitarbeiter_id uuid default null,
  p_request_id    text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id     uuid;
  v_status public.ln_status;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  v_status := case when p_datei_id is not null then 'eingereicht' else 'angefordert' end;

  insert into public.leistungsnachweise
    (baustelle_id, schicht_id, sakra_mitarbeiter_id, datei_id, status, quelle, eingereicht_am)
  values
    (null, null, p_mitarbeiter_id, p_datei_id, v_status, p_quelle,
     case when p_datei_id is not null then now() else null end)
  returning id into v_id;

  if p_request_id is not null then
    perform public.log_event(
      'rpc.ln_erfassen', 'leistungsnachweise', v_id,
      jsonb_build_object('quelle', p_quelle, 'datei_id', p_datei_id,
                         'mitarbeiter_id', p_mitarbeiter_id, 'request_id', p_request_id),
      'rpc:ln_erfassen:' || p_request_id
    );
  else
    perform public.log_event(
      'rpc.ln_erfassen', 'leistungsnachweise', v_id,
      jsonb_build_object('quelle', p_quelle, 'datei_id', p_datei_id, 'mitarbeiter_id', p_mitarbeiter_id)
    );
  end if;

  return jsonb_build_object('ln_id', v_id, 'quelle', p_quelle, 'status', v_status);
end $$;

grant execute on function public.ln_erfassen(public.ln_quelle, uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) ln_zeitraum_zuordnen(ln, von, bis) — le LN-Manager EINSTELLT le
--    Leistungszeitraum d'un LN : il est attribué à TOUTES les Baustellen dont un
--    jour tombe dans [von,bis]. Recalcule ln_baustellen (Baustellen) et
--    ln_schichten (Schichten cochées), confirme la Zuordnung (manuell) et coche
--    ln_status='X' sur toutes les Schichten couvertes. Idempotent (request_id).
-- ---------------------------------------------------------------------------
create or replace function public.ln_zeitraum_zuordnen(
  p_ln_id      uuid,
  p_von        date,
  p_bis        date,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l          record;
  v_haupt    uuid;
  v_n_bau    int;
  v_n_schi   int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.ln_zeitraum_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'request_id', p_request_id),
      'rpc:ln_zeitraum_zuordnen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zeitraum_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', p_von, 'bis', p_bis)
    );
  end if;

  -- Décoche l'ancien périmètre (Schichten actuellement liées, ex. re-Zuordnung).
  perform public.ln_schichten_haken(p_ln_id, '');

  -- ln_schichten = toutes les Schichten (toutes Baustellen) dans [von,bis].
  delete from public.ln_schichten where ln_id = p_ln_id;
  insert into public.ln_schichten (ln_id, schicht_id)
    select p_ln_id, s.id
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert';
  get diagnostics v_n_schi = row_count;

  -- ln_baustellen = Baustellen distinctes de ce périmètre (attribution manuelle).
  v_n_bau := public.ln_baustellen_neu_berechnen(p_ln_id, p_von, p_bis, 'manuell');

  -- Baustelle « principale » (rétrocompat) = 1re Baustelle du périmètre.
  select baustelle_id into v_haupt
    from public.ln_baustellen where ln_id = p_ln_id
    order by baustelle_id limit 1;

  update public.leistungsnachweise
    set von_datum = p_von,
        bis_datum = p_bis,
        baustelle_id = coalesce(v_haupt, baustelle_id),
        zuordnung_typ = 'manuell',
        status = 'akzeptiert',
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  -- Coche le LN sur toutes les Schichten du Zeitraum (Wortlaut).
  perform public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'von', p_von, 'bis', p_bis,
                            'anzahl_baustellen', v_n_bau, 'anzahl_schichten', v_n_schi);
end $$;

grant execute on function public.ln_zeitraum_zuordnen(uuid, date, date, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) ln_neu_zuordnen(ln, baustelle) — CREATE OR REPLACE : rattache un LN « juste
--    mais mal zugeordnet » à la bonne Baustelle (§14) ET tient ln_baustellen
--    cohérente (réassignation manuelle → 1 seule Baustelle). Signature et
--    contrat de retour inchangés (…300001) ; ajout du sync ln_baustellen.
-- ---------------------------------------------------------------------------
create or replace function public.ln_neu_zuordnen(
  p_ln_id       uuid,
  p_baustelle_id uuid,
  p_request_id  text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'request_id', p_request_id),
      'rpc:ln_neu_zuordnen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'baustelle_id', l.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id)
    );
  end if;

  update public.leistungsnachweise set baustelle_id = p_baustelle_id where id = p_ln_id;

  -- Réassignation manuelle : ln_baustellen ne pointe plus que la bonne Baustelle.
  delete from public.ln_baustellen where ln_id = p_ln_id;
  insert into public.ln_baustellen (ln_id, baustelle_id, typ)
    values (p_ln_id, p_baustelle_id, 'manuell')
    on conflict do nothing;

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'alte_baustelle', l.baustelle_id, 'baustelle_id', p_baustelle_id);
end $$;

grant execute on function public.ln_neu_zuordnen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 7) Rechnung — Leistungszeitraum + provenance Ausgangstabelle.
--    von/bis = Leistungszeitraum ; source_ausgang = la Nr vient du tableau
--    Ausgangsrechnung (jamais saisie à la main) ; ausgang_ref = clé de la ligne
--    correspondante dans l'Ausgangstabelle.
-- ---------------------------------------------------------------------------
alter table public.rechnungen
  add column if not exists von_datum date,
  add column if not exists bis_datum date,
  add column if not exists source_ausgang boolean not null default false,
  add column if not exists ausgang_ref text;

comment on column public.rechnungen.von_datum is 'Début du Leistungszeitraum de la Rechnung (NULL = Rechnung 1 Baustelle).';
comment on column public.rechnungen.bis_datum is 'Fin du Leistungszeitraum (inclus).';
comment on column public.rechnungen.source_ausgang is
  'true = Rechnungsnummer reprise DIRECTEMENT de l''Ausgangstabelle (jamais saisie à la main, §13).';
comment on column public.rechnungen.ausgang_ref is
  'Référence/clé de la ligne dans le tableau Ausgangsrechnung d''où provient la Nr.';

-- Toute Rechnung détectée (quelle='import') provient de l'Ausgangstabelle.
update public.rechnungen set source_ausgang = true where quelle = 'import' and not source_ausgang;

-- ---------------------------------------------------------------------------
-- 8) rechnung_nr_zuordnen(rechnung, baustelle) — attribution DIRECTE d'une
--    Rechnungs-Nr à UNE Baustelle (confirmée d'emblée, posée par le LN-Manager).
--    La Nr elle-même provient de l'Ausgangstabelle (colonnes de la rechnungen).
--    Variante « 1 Baustelle » de rechnung_zeitraum_zuordnen.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_nr_zuordnen(
  p_rechnung_id  uuid,
  p_baustelle_id uuid,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r    record;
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
    if public.log_event(
      'rpc.rechnung_nr_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'nummer', r.nummer, 'request_id', p_request_id),
      'rpc:rechnung_nr_zuordnen:' || p_request_id
    ) is null then
      select id into v_id from public.rechnung_zuordnungen
        where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id
        order by created_at desc limit 1;
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_nr_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'nummer', r.nummer)
    );
  end if;

  -- Dédup : pas de doublon (rechnung, baustelle).
  select id into v_id from public.rechnung_zuordnungen
    where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id limit 1;
  if v_id is null then
    insert into public.rechnung_zuordnungen
      (rechnung_id, baustelle_id, typ, bestaetigt_von, bestaetigt_am, created_by)
    values
      (p_rechnung_id, p_baustelle_id, 'manuell', auth.uid(), now(), auth.uid())
    returning id into v_id;
  else
    update public.rechnung_zuordnungen
      set typ = 'manuell', bestaetigt_von = auth.uid(), bestaetigt_am = now()
      where id = v_id;
  end if;

  update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', v_id,
                            'rechnung_id', p_rechnung_id, 'nummer', r.nummer);
end $$;

grant execute on function public.rechnung_nr_zuordnen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 9) rechnung_zeitraum_zuordnen(rechnung, von, bis) — le LN-Manager saisit le
--    Einsatzzeitraum d'une Rechnung : TOUTES les Baustellen dont un jour tombe
--    dans [von,bis] reçoivent cette Rechnungs-Nr (une Zuordnung confirmée
--    manuell chacune). Pose le Leistungszeitraum sur la Rechnung. Idempotent.
-- ---------------------------------------------------------------------------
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

  -- Chaque Baustelle de la période reçoit la Rechnungs-Nr (dédupliqué).
  for b in
    select distinct s.baustelle_id
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert'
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

grant execute on function public.rechnung_zeitraum_zuordnen(uuid, date, date, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 10) Tankbeleg — attribuable à un Baustellenkasten (+ note). 1 Baustelle ← n
--     Tankbelege (baustelle_id nullable, PAS d'unicité). Reçu et attribué par le
--     LN-Manager (§12).
-- ---------------------------------------------------------------------------
alter table public.tankbelege
  add column if not exists baustelle_id uuid references public.baustellen (id),
  add column if not exists note text;

create index if not exists tankbelege_baustelle_idx on public.tankbelege (baustelle_id);
comment on column public.tankbelege.baustelle_id is
  'Baustellenkasten auquel ce Tankbeleg est attribué (§12). Plusieurs Tankbelege → une même Baustelle.';
comment on column public.tankbelege.note is
  'Note explicative de l''attribution (Wortlaut : « avec une note explicative »).';

-- ---------------------------------------------------------------------------
-- 11) tankbeleg_baustelle_zuordnen(tankbeleg, baustelle, note) — le LN-Manager
--     attribue un Tankbeleg reçu à un Baustellenkasten avec une note. Ré-appel =
--     réattribution (note mise à jour). Idempotent (request_id).
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_baustelle_zuordnen(
  p_tankbeleg_id uuid,
  p_baustelle_id uuid,
  p_note         text default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  t record;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into t from public.tankbelege where id = p_tankbeleg_id for update;
  if not found then
    raise exception 'Tankbeleg % nicht gefunden', p_tankbeleg_id;
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.tankbeleg_baustelle_zuordnen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'note', p_note, 'request_id', p_request_id),
      'rpc:tankbeleg_baustelle_zuordnen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', p_tankbeleg_id, 'baustelle_id', t.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_baustelle_zuordnen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'note', p_note)
    );
  end if;

  update public.tankbelege
    set baustelle_id = p_baustelle_id, note = p_note
    where id = p_tankbeleg_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'tankbeleg_id', p_tankbeleg_id,
                            'baustelle_id', p_baustelle_id);
end $$;

grant execute on function public.tankbeleg_baustelle_zuordnen(uuid, uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 12) RLS.
--   · ln_baustellen : lecture par ln.select (direction/LN-Manager) ou par le
--     Sakra propriétaire du LN ; écriture par RPC uniquement.
--   · tankbelege : le LN-Manager (ln.select) doit LIRE les Tankbelege reçus pour
--     les attribuer — policy SELECT additionnelle (permissive, OR avec l'existante).
-- ---------------------------------------------------------------------------
alter table public.ln_baustellen enable row level security;

drop policy if exists ln_baustellen_select on public.ln_baustellen;
create policy ln_baustellen_select on public.ln_baustellen
  for select to authenticated
  using (
    exists (
      select 1 from public.leistungsnachweise l
      where l.id = ln_id
        and (
          (select public.authorize('ln.select'))
          or l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
        )
    )
  );

grant select on public.ln_baustellen to authenticated;
grant all on public.ln_baustellen to service_role;

-- Le LN-Manager reçoit et gère les Tankbelege (§12) → lecture par ln.select.
drop policy if exists tankbelege_ln_select on public.tankbelege;
create policy tankbelege_ln_select on public.tankbelege
  for select to authenticated
  using ((select public.authorize('ln.select')));
