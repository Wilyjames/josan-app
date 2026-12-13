-- =============================================================================
-- 20261213660700 · N3 · TRÄGER OHNE RECHT — LE TITULAIRE OU LA VERTRETUNG D'UNE ÉTAPE D'ABLAUF SANS LE DROIT DE SON ÉCRAN
-- (Z1, lot N3 « reste Q2 », concept 6.V5 ; clé n3:q2_reste_1213, AUS par défaut).
-- Le contre-audit Q2 (6.V5) : « Rechte, Konto : compte sans Personalakte, titulaire sans le droit ». Le premier existait
-- (konto_akte) ; le second manquait : une personne pouvait être Hauptträger ou Vertretung d'une fonction (Zuordnung du
-- Tagesbericht) dont un Ablauf actif fait une étape, alors que son compte n'ouvre pas l'écran de cette étape. Personne ne
-- le voyait avant le jour où l'étape lui arrivait.
--
-- ADDITIF SEULEMENT : trois fonctions neuves. Aucune table neuve ni modifiée, aucune fonction existante remplacée,
-- aucune écriture (lecture seule, STABLE). Rien n'est jamais effacé.
--   · n3_traeger_recht(p_funktion) : l'écran (droit `ansicht.*` de role_permissions) d'une fonction d'étape — liste FERMÉE,
--     celle du « Wo? » des étapes (src/modules/tagesbericht/ablaufSicht.js, WO_FUNKTION ; le banc compare les deux).
--     Une fonction absente de la liste → null : pas jugée (jamais « il lui manque un droit » inventé). Aucune fonction de
--     paie n'y figure (personal_lohn n'a pas d'écran Wo?).
--   · n3_traeger_ohne_recht_an() : la clé.
--   · n3_traeger_ohne_recht() : la liste pour l'Administrator et la Geschäftsführung (profil PRINCIPAL `drole` du compte
--     appelant, actif, compte du bureau) ; clé AUS → 55000 AVANT toute lecture ; tout autre appelant → 42501.
-- LA RÈGLE (jour de Berlin) : une Zuordnung en vigueur (haupt ou vertretung, non archivée, gueltig_ab ≤ heute ≤ gueltig_bis),
-- d'une fonction non archivée qu'au moins un Ablauf actif (non archivé) porte comme étape, sur un compte actif ; le droit
-- de l'écran de cette fonction est jugé sur le rôle PRINCIPAL du compte (rolle_aus_drole(role, drole) — jamais l'union
-- drole + droles) dans role_permissions, les droits réels du serveur. Pas de ligne → un fait : la personne (nom du compte),
-- la fonction, Haupt/Vertretung, le droit manquant (et son libellé du catalogue), les Abläufe concernés.
-- Aucune donnée de santé, aucune donnée de paie. Aucune garde qui lève à la pose.
-- ROLLBACK : supabase/rollback/20261213660700_n3_traeger_ohne_recht_inverse.sql
-- BANC : src/__tests__/n3-q2-1213/6-traeger-ohne-recht-pglite.test.js
-- =============================================================================

-- ① la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.n3_traeger_ohne_recht_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.n3_traeger_ohne_recht_an() from public, anon, authenticated;
grant execute on function public.n3_traeger_ohne_recht_an() to service_role;

-- ② l'écran d'une fonction d'étape : liste FERMÉE (= WO_FUNKTION de ablaufSicht.js) --------------------------------------
create or replace function public.n3_traeger_recht(p_funktion text)
returns text language sql immutable set search_path = '' as $$
  select case p_funktion
    when 'einsatzleitung'      then 'ansicht.plan'
    when 'verwaltung'          then 'ansicht.dokumente'
    when 'qm'                  then 'ansicht.abweichungen'
    when 'ln_ausgang'          then 'ansicht.ln'
    when 'tank_ln'             then 'ansicht.fuel'
    when 'fuhrpark_uebergabe'  then 'ansicht.fzprotokoll'
    when 'lager_fuhrpark'      then 'ansicht.fzliste'
    when 'material_logistik'   then 'ansicht.material'
    when 'rechnung_unterkunft' then 'ansicht.unterkunft'
    else null
  end;
$$;
revoke all on function public.n3_traeger_recht(text) from public, anon, authenticated;
grant execute on function public.n3_traeger_recht(text) to service_role;

-- ③ la liste ------------------------------------------------------------------------------------------------------------
create or replace function public.n3_traeger_ohne_recht()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.n3_traeger_ohne_recht_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  -- Administrator ou Geschäftsführung, par le profil PRINCIPAL du compte appelant (jamais droles)
  if auth.uid() is null or not exists (
       select 1 from public.profiles p
        where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole in ('master', 'chefin')) then
    raise exception 'Nur für Administrator und Geschäftsführung' using errcode = '42501';
  end if;
  return jsonb_build_object('heute', v_heute, 'zeilen', coalesce((
    with schritte as (
      select s.value ->> 'funktion_id' as funktion_id, a.name as ablauf
        from public.tagesbericht_ablaeufe a
        cross join lateral jsonb_array_elements(a.schritte) s(value)
       where a.archiviert_am is null and jsonb_typeof(s.value) = 'object'
    ), zu as (
      select z.profil_id, z.funktion_id, z.art, f.name as funktion, public.n3_traeger_recht(z.funktion_id) as recht
        from public.tagesbericht_zuordnungen z
        join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
       where z.archiviert_am is null and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)
    ), faelle as (
      select distinct zu.profil_id, zu.funktion_id, zu.funktion, zu.art, zu.recht,
             coalesce(nullif(btrim(p.name), ''), nullif(split_part(coalesce(p.email, ''), '@', 1), ''), 'Konto ohne Namen') as name,
             p.drole
        from zu
        join public.profiles p on p.id = zu.profil_id and coalesce(p.aktiv, true)
       where zu.recht is not null
         and exists (select 1 from schritte s where s.funktion_id = zu.funktion_id)
         and not exists (select 1 from public.role_permissions rp
                          where rp.permission = zu.recht
                            and rp.rolle = public.rolle_aus_drole(p.role, p.drole))
    )
    select jsonb_agg(jsonb_build_object(
             'profil_id', f.profil_id, 'name', f.name, 'profil', f.drole,
             'funktion_id', f.funktion_id, 'funktion', f.funktion, 'art', f.art, 'recht', f.recht,
             'recht_label', coalesce((select k.label from public.rechte_katalog k where k.recht = f.recht), f.recht),
             'ablaeufe', (select jsonb_agg(distinct s.ablauf) from schritte s where s.funktion_id = f.funktion_id))
           order by f.name, f.funktion, f.art)
      from faelle f), '[]'::jsonb));
end;
$$;
revoke all on function public.n3_traeger_ohne_recht() from public, anon;
grant execute on function public.n3_traeger_ohne_recht() to authenticated, service_role;
comment on function public.n3_traeger_ohne_recht() is
  'N3 (13.12, 6.V5) : Träger/Vertretung einer Ablauf-Funktion, deren Konto (Hauptprofil) das Recht des Schritt-Bildschirms fehlt. Nur Administrator/GF; Schlüssel n3:q2_reste_1213. Nur lesen.';
