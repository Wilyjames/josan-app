-- =============================================================================
-- 20261213200000 · Q7 SÉCURITÉ EXÉCUTÉE — deux trous trouvés par les bancs PGlite (Z1, 13.12.2026).
-- Bancs : src/__tests__/q7-securite-1213/ (UTC puis Europe/Berlin). Rapport : docs/z1-rapports/q7-securite-1213.md.
-- Inverse : supabase/rollback/20261213200000_q7_sicherheit_inverse.sql (n'efface aucune donnée).
-- Aucune clé allumée ou lue en plus, aucune ligne de paie touchée, aucun calcul de paie changé.
--
-- ① LA PORTE e42_40 COUVRE AUSSI LES TABLES NÉES APRÈS SA BASCULE.
--    konto_gueltig_sperre_setzen(true) (20261111424000) pose la policy RESTRICTIVE konto_gueltig_sperre sur les tables
--    atteignables À L'INSTANT de l'appel. Une table créée ensuite ne l'a pas (docs/schalter/konto-gueltig.md, « À savoir »).
--    Mesuré sur le manifeste de production du 25.11 (supabase/baseline/manifest-produktion.json : porte e42_40 scharf,
--    265 policies) contre la base du dépôt : 15 tables atteignables par authenticated n'ont pas la policy
--    (kraftstoff_beleg_ablehnung, kraftstoff_beleg_stellvertretend, rechte_je_konto, vertrag_kontingent_freigaben,
--    psa_ausgaben, client_fehler_zaehler, kraftstoff_lexoffice_belege, ln_mail_* …). Un compte désactivé ou sans
--    profil y reste joignable hors PostgREST (Realtime) : seule la pré-requête REST le refuse.
--    Correctif : konto_gueltig_sperre_nachziehen() pose la policy sur chaque table atteignable qui ne l'a pas, SEULEMENT
--    si la porte est scharf (porte AUS : rien, comme 20261111424010), et note chaque table couverte dans
--    q7_sperre_nachzug (l'inverse ne retire que celles-là). Appelée une fois ici ; à rappeler (service_role) après une
--    migration qui crée une table.
--
-- ② UNE KRANKMELDUNG N'EST ÉMISE QUE PAR UN PROFIL QUI ÉCRIT LES ABSENCES.
--    zwilling_ereignis_melden acceptait 'krankmeldung' de n'importe quel compte du bureau (audit app-C-1213, MOYEN) : un
--    profil sans aucun droit d'absence (statistiker, projektmanager, kraftstoff, fuhrpark, material, lnb, qm) pouvait
--    pousser une alerte rouge, au titre libre, à la paie et à quatre autres profils. Désormais : 42501 sans
--    schreiben.abwesenheit ni sonder.antrag_krank (les deux droits qui écrivent une Krankmeldung aujourd'hui). Le reste
--    du corps est celui de 20261213050000, mot pour mot. La liste des DESTINATAIRES n'est pas changée (décision de la
--    propriétaire, voir le rapport). 'arbeitsunfall' reste ouvert à tout le bureau : tout le monde peut déclarer un
--    accident (arbeitsunfall_melden l'est déjà, Mitarbeiter compris).
-- =============================================================================

-- ① ---------------------------------------------------------------------------------------------------------------
create table if not exists public.q7_sperre_nachzug (
  tabelle text primary key,
  am timestamptz not null default now()
);
alter table public.q7_sperre_nachzug enable row level security;
revoke all on table public.q7_sperre_nachzug from public, anon, authenticated;
grant select, insert on table public.q7_sperre_nachzug to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('q7_sperre_nachzug', 'system', 'Q7 (13.12.2026) : Spur der Tabellen, auf die konto_gueltig_sperre_nachziehen() die Sperre gelegt hat. Klasse system : nicht gesichert, nicht wiederhergestellt — die Spur überlebt eine Wiederherstellung.', null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
comment on table public.q7_sperre_nachzug is
  'Q7 (20261213200000) : les tables de public sur lesquelles konto_gueltig_sperre_nachziehen() a posé la policy konto_gueltig_sperre. Lue par l inverse ; aucune policy : service_role seulement.';

create or replace function public.konto_gueltig_sperre_nachziehen()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r record;
  n integer := 0;
begin
  if not public.c15_tuer_zu('e42_40') then return 0; end if;   -- porte AUS : la policy n'existe pas (20261111424010)
  for r in
    select c.oid, n.nspname as s, c.relname as t
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where c.relkind in ('r', 'p') and c.relrowsecurity
       and ((n.nspname = 'public' and c.relname <> 'profiles'
             and (has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
                  or has_any_column_privilege('authenticated', c.oid, 'select, insert, update')))
            or (n.nspname = 'storage' and c.relname = 'objects'))
       and not exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polname = 'konto_gueltig_sperre')
  loop
    execute format('create policy konto_gueltig_sperre on %I.%I as restrictive for all to authenticated '
                   'using ((select public.konto_gueltig())) with check ((select public.konto_gueltig()))', r.s, r.t);
    insert into public.q7_sperre_nachzug (tabelle) values (r.s || '.' || r.t) on conflict (tabelle) do nothing;
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.konto_gueltig_sperre_nachziehen() from public, anon, authenticated;
grant execute on function public.konto_gueltig_sperre_nachziehen() to service_role;
comment on function public.konto_gueltig_sperre_nachziehen() is
  'Q7 (20261213200000) : porte e42_40 scharf → pose konto_gueltig_sperre sur chaque table atteignable qui ne l a pas encore (tables nées après la bascule) et la note dans q7_sperre_nachzug. Porte AUS : 0, rien. Rend le nombre de tables couvertes.';

select public.konto_gueltig_sperre_nachziehen();

-- ② ---------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
begin
  ich := public.zwilling_zustand_garde();
  -- Q7 (20261213200000) : une Krankmeldung ne part que d'un profil qui écrit les absences
  if p_art = 'krankmeldung' and not (public.authorize('schreiben.abwesenheit') or public.authorize('sonder.antrag_krank')) then
    raise exception 'Keine Berechtigung — eine Krankmeldung melden nur Profile, die Abwesenheiten erfassen' using errcode = '42501';
  end if;
  v_prof := public.zwilling_ereignis_profile(p_art);
  if v_prof is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(btrim(p_titel), '') = '' or coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, left(btrim(p_titel), 300), p_frist,
          case when p_art in ('arbeitsunfall', 'krankmeldung') then 'rot' else 'orange' end, v_prof, public.zwilling_geschuetzt(p_art), array[ich])
  on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, offen = true, geschlossen_am = null, letzte_am = now();
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;
