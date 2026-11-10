-- ============================================================
--  10.11.2026 · KOMM-12 — LES ANNIVERSAIRES DU JOUR DANS « ALLE MITARBEITER » (Wilfrid : « lorsqu'un Mitarbeiter a un
--  anniversaire, un message dans le groupe Josan Mitarbeiter — le groupe où il y a tout le monde — doit le célébrer, le
--  mettre en avant et appeler à lui souhaiter un joyeux anniversaire, avec un très beau message en allemand »).
--  Numéro donné par A (20261110110000), projet accepté par A le 10.11 avec cinq conditions.
--
--  ADDITIF, LECTURE SEULE : deux fonctions neuves, aucune table, aucune écriture, aucun droit retiré.
--   team_geburtstag_ist(p_geburtstag, p_tag) → boolean : la règle seule (mois et jour lus dans l'ISO, 29.02 → 28.02 hors
--     année bissextile) ; immuable, sans accès aux données ; service_role seulement (le banc la joue à n'importe quelle date).
--   team_alle_geburtstage_heute() → jsonb [ { ma, name, vorname } ]
--    · pour les MEMBRES du fil seulement (team_alle_mitglied(auth.uid())) ; un non-membre, anon, un compte inactif → [] ;
--    · les Mitarbeiter de la fiche (app:stammdaten, la liste des Mitarbeiter EN POSTE — qui sort part au registre des
--      sorties, src/lib/stammdaten.js) dont l'anniversaire tombe AUJOURD'HUI à Berlin : (now() at time zone
--      'Europe/Berlin')::date, jamais current_date ; un 29.02 est fêté le 28.02 les années non bissextiles (la règle de
--      src/lib/bugs947/geburtstag.js) ;
--    · rend le NOM AFFICHÉ seul : team_anzeigename du compte lié (profiles.mitarbeiter_id = id de la fiche) s'il existe,
--      sinon le nom de la fiche. JAMAIS la date de naissance, jamais l'âge, jamais une adresse.
--  L'écran (chat/geburtstagFeier.js, GeburtstagKarte.jsx) en fait une carte de fête en tête du fil ; le vœu est un message
--  ORDINAIRE envoyé par qui clique (team_alle_senden existant, id stable geb-<ma>-<jour>-<moi> : idempotent par id).
--  DETTE (condition 2 de A) : il n'existe aujourd'hui AUCUN champ de refus / confidentialité de l'anniversaire, ni sur
--  public.mitarbeiter, ni sur public.profiles, ni dans la fiche ; aucune colonne n'est ajoutée ici. Le jour où il existe,
--  cette fonction doit l'honorer (qui refuse n'est pas fêté).
--  Banc : src/__tests__/komm-12/alle-geburtstage-pglite.test.js (rouge sans cette migration : A_ROT=1).
--  ROLLBACK : drop function if exists public.team_alle_geburtstage_heute();
-- ============================================================

create or replace function public.team_geburtstag_ist(p_geburtstag text, p_tag date)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  mo int; ta int; j int;
begin
  if p_tag is null or coalesce(p_geburtstag, '') !~ '^\d{4}-\d{2}-\d{2}' then return false; end if;
  mo := (substring(p_geburtstag from '^\d{4}-(\d{2})-\d{2}'))::int;
  ta := (substring(p_geburtstag from '^\d{4}-\d{2}-(\d{2})'))::int;
  j  := extract(year from p_tag)::int;
  if mo <> extract(month from p_tag)::int then return false; end if;
  if ta = extract(day from p_tag)::int then return true; end if;
  return mo = 2 and ta = 29 and extract(day from p_tag)::int = 28 and not (j % 4 = 0 and (j % 100 <> 0 or j % 400 = 0));
end $$;
revoke all on function public.team_geburtstag_ist(text, date) from public, anon, authenticated;
grant execute on function public.team_geburtstag_ist(text, date) to service_role;

create or replace function public.team_alle_geburtstage_heute()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich    uuid := auth.uid();
  heute  date := (now() at time zone 'Europe/Berlin')::date;
  v_sd   jsonb;
begin
  if ich is null or not public.team_alle_mitglied(ich) then return '[]'::jsonb; end if;
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if v_sd is null or jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('ma', x.ma, 'name', x.name, 'vorname', split_part(x.name, ' ', 1)) order by x.name, x.ma)
      from (
        select f.ma,
               coalesce((select a.name from public.profiles p join public.team_anzeigename a on a.profil = p.id
                          where p.mitarbeiter_id = f.ma order by a.geaendert_am desc limit 1), f.name) as name,
               f.geb
          from (
            select btrim(m ->> 'id') as ma,
                   regexp_replace(btrim(m ->> 'name'), '\s+', ' ', 'g') as name,
                   m ->> 'geburtstag' as geb
              from jsonb_array_elements(v_sd -> 'mitarbeiter') m
             where jsonb_typeof(m) = 'object'
               and coalesce(btrim(m ->> 'id'), '') <> ''
               and coalesce(btrim(m ->> 'name'), '') <> ''
               and coalesce(m ->> 'geburtstag', '') ~ '^\d{4}-\d{2}-\d{2}'
          ) f
      ) x
     where public.team_geburtstag_ist(x.geb, heute)
  ), '[]'::jsonb);
end $$;
revoke all on function public.team_alle_geburtstage_heute() from public, anon;
grant execute on function public.team_alle_geburtstage_heute() to authenticated, service_role;

comment on function public.team_alle_geburtstage_heute() is
  'KOMM-12 (10.11.2026) : les Mitarbeiter dont c''est l''anniversaire aujourd''hui (Berlin), pour les membres du fil Alle Mitarbeiter — nom affiché seul, ni date ni âge. Lecture seule.';
