-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — LE VERLAUF SANS MONTANTS, LES TAUX NOMMÉS
-- =============================================================================
-- DÉCISION de la coordination (27.10.2026) :
--  (c1) Verlauf : details.abweichungCent (abrechnungSetzen / abrechnungNachtragen,
--       src/modules/zeitbefund/repository.js) masqué sans lohn.betraege_lesen.
--       verlauf_seite (lecture des tables) le retire. Le KV state:eventlog
--       (read_from.verlauf = kv) se lit encore en entier : il suit l'armement
--       de state:eventlog* (après la bascule sur les tables, docs/W4-RLS-LESEN.md).
--  (c2) Les taux horaires (state:lohnsaetze, state:lohnkonditionen, table
--       lohn_stundensaetze) exigent EN PLUS la permission nommée
--       lohn.saetze_lesen. Saat = l'état d'aujourd'hui (tous ceux qui lisent
--       déjà : lohnsatz.select ∪ lohn.select) : rien ne casse ; l'Administrator
--       la retire dans la matrice des droits (qm, einsatzleiter…).
--       app_state_lesbar apprend que la matrice de lecture peut RESSERRER une
--       clé de paie (jamais l'élargir).
--
-- ROLLBACK :
--   update public.app_state_lesematrix set scharf = false
--    where grundschluessel in ('state:lohnsaetze', 'state:lohnkonditionen');
--   rejouer verlauf_seite de 20261027040200, app_state_lesbar de
--   20261016091000 ; la policy lohn_stundensaetze_select d'avant = authorize('lohnsatz.select') seul.
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'lohn.saetze_lesen'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn', 'einsatzleiter', 'qualitaetsmanagement']) as r(rolle)
on conflict do nothing;

create or replace function public.verlauf_seite(p_domaene text DEFAULT NULL::text, p_von timestamp with time zone DEFAULT NULL::timestamp with time zone, p_bis timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ref text DEFAULT NULL::text, p_vor_am timestamp with time zone DEFAULT NULL::timestamp with time zone, p_vor_id bigint DEFAULT NULL::bigint, p_limit integer DEFAULT 200)
 RETURNS TABLE(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alle boolean;
  v_ids  text[];
  v_refs text[];
  v_name text;
  v_euro boolean := public.app_state_lese_recht('lohn.betraege_lesen');
begin
  if auth.uid() is null then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  -- W4 27.10.2026 : le journal entier pour qui lit le KV du journal ET n'est
  -- pas seulement Mitarbeiter ; sinon, ce qui me regarde.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i);
    v_name := public.app_state_eigener_name();
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text, l.vorher, l.nachher, l.grund,
           -- 27.10.2026 : les montants d'une Abrechnung pour lohn.betraege_lesen seul.
           case when v_euro then l.payload -> 'details'
                else (l.payload -> 'details') - array['abweichungCent', 'satzCentProStunde'] end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
       and (v_alle
            or l.akteur = auth.uid()
            or l.ref_text = any(v_refs)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any(v_ids)
                           or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 200), 1), 500);
end;
$function$;

-- La matrice RESSERRE une clé de paie : une ligne armée qui dit non l'emporte,
-- sans ligne la branche nommée juge seule (le CASE de app_state_lesbar garde
-- ses branches nommées en tête, banc T2 ③).
create or replace function public.app_state_lohn_enger(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(public.app_state_lese_urteil(p_key), true);
$$;
revoke all on function public.app_state_lohn_enger(text) from public, anon;
grant execute on function public.app_state_lohn_enger(text) to authenticated, service_role;

create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              when public.app_state_lese_urteil(p_key) is not null
                   then public.app_state_lese_urteil(p_key)
              else true end;
$$;
comment on function public.app_state_lesbar(text) is
  'Qui LIT quelle cle du KV app_state. L''ordre EST la regle. state:lohnsaetze : lohnsatz.select. state:lohnkosten : lohn.select ou personalkosten.select. Toute autre cle de paie : lohn.select. state:personalakte : personal.select. '
  'BUGS-947 T2 (16.10.2026) : ensuite app_state_lesematrix (lignes armees), repli final true. '
  'W4 27.10.2026 : une ligne armee de la matrice RESSERRE aussi state:lohnsaetze et les cles de paie (lohn.saetze_lesen pour les taux).';

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:lohnsaetze', 'lohn.saetze_lesen', true,
   'W4 27.10.2026 : les taux horaires ; en plus de lohnsatz.select. Saat = lecteurs d''aujourd''hui.'),
  ('state:lohnkonditionen', 'lohn.saetze_lesen', true,
   'W4 27.10.2026 : les taux a date d''effet ; en plus de lohn.select. Saat = lecteurs d''aujourd''hui.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;

drop policy if exists lohn_stundensaetze_select on public.lohn_stundensaetze;
create policy lohn_stundensaetze_select on public.lohn_stundensaetze for select to authenticated
  using ((select public.authorize('lohnsatz.select')) and (select public.authorize('lohn.saetze_lesen')));
