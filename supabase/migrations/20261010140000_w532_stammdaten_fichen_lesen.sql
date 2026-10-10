-- ============================================================================
--  WORTLAUT 532, DOMAINE 3 — LIRE LA FICHE ENTIÈRE, POUR QUI L'ÉCRIT.
--
--  Relevé de Wilfrid au staging, le 10.10.2026, juste après la bascule :
--  « mitarbeiter permission denied ». `mitarbeiter` est lisible COLONNE PAR
--  COLONNE depuis le 18.07 (20260718400000 : `revoke select` puis
--  `grant select (id, name, tel, …)` à authenticated). Les colonnes posées
--  depuis (personalnr, steuerklasse, pin, weitere, getragene_felder,
--  fiche_version…) n'y sont pas : l'application ne pouvait pas relire une
--  fiche entière, ni pour comparer avant d'écrire, ni pour rattraper.
--
--  On n'élargit PAS les droits de colonne : la PIN et la paie resteraient
--  lisibles par tous les profils qui lisent `mitarbeiter`. La fiche entière se
--  lit par cette fonction, et seulement par qui peut l'écrire
--  (`mitarbeiter.write` : Administrator, GF, Verwaltung, Teamleiter) — ceux-là
--  la voient déjà entière dans le bloc `app:stammdaten`.
--
--  `p_refs` null = toutes les lignes qui ont une clé de bloc.
-- ============================================================================

create or replace function public.stammdaten_fichen_lesen(p_refs text[] default null)
returns jsonb
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', m.id, 'source_key', m.source_key, 'fiche_version', m.fiche_version,
      'name', m.name, 'tel', m.tel, 'email', m.email, 'start_adresse', m.start_adresse, 'geo', m.geo,
      'funktionen', m.funktionen, 'eintritt', m.eintritt, 'austritt', m.austritt, 'aktiv', m.aktiv,
      'gesperrte_funktionen', m.gesperrte_funktionen, 'personalnr', m.personalnr,
      'geburtstag', m.geburtstag, 'sprache', m.sprache, 'vertrag', m.vertrag,
      'steuerklasse', m.steuerklasse, 'notfall_name', m.notfall_name, 'notfall_tel', m.notfall_tel,
      'urlaub_tage', m.urlaub_tage, 'pin', m.pin, 'setup_ok', m.setup_ok,
      'weitere', m.weitere, 'getragene_felder', m.getragene_felder))
      from public.mitarbeiter m
     where m.source_key is not null
       and (p_refs is null or m.source_key = any (p_refs))
  ), '[]'::jsonb);
end $$;
revoke execute on function public.stammdaten_fichen_lesen(text[]) from public, anon;
grant execute on function public.stammdaten_fichen_lesen(text[]) to authenticated, service_role;

comment on function public.stammdaten_fichen_lesen(text[]) is
  'Wortlaut 532, domaine 3 : les fiches entières (avec fiche_version) pour qui peut les écrire (mitarbeiter.write). Les droits de colonne de mitarbeiter (20260718400000) restent tels quels.';
