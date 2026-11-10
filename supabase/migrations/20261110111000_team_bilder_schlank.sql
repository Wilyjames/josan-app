-- =============================================================================
-- TEAM CONFORT 1 (10.11.2026) — LES LISTES DE TEAM NE TRANSPORTENT PLUS LES PHOTOS
-- DE GROUPE : une empreinte courte à la place, et UNE lecture groupée des photos.
-- =============================================================================
-- CONSTAT (Wilfrid) : « Photos de groupe : elles sont stockées entières dans la base,
--  et la liste les renvoie toutes à chaque rafraîchissement. » MESURÉ : la photo est
--  une data-URL base64 dans une colonne texte —
--   · public.team_gruppen.bild            (400 000 caractères au plus, 20261108203200) ;
--   · public.dispo_gruppe_profil.bild     (600 000 au plus, 20261109100000) ;
--   · public.alle_kanal_profil.bild       (600 000 au plus, 20261109110700).
--  Le client la réduit déjà à l'envoi (carré 256 px, JPEG 0,88 : 20 à 35 ko de texte),
--  mais TROIS lectures la renvoient entière à chaque passage :
--   · team_gruppen_meine()        — la liste : une photo PAR groupe, à chaque
--     rafraîchissement (après chaque envoi, chaque lecture, chaque signal temps réel) ;
--   · dispo_gruppe_lesen(p_seit)  — la photo du « Ganzes Team », à chaque lecture du
--     groupe (chaque envoi, chaque signal, chaque retour sur l'onglet, toutes les 60 s) ;
--   · alle_kanal_profil_lesen()   — la photo de « Alle Mitarbeiter », toutes les 60 s.
--
-- CE QUE ÇA POSE (quatre fonctions NEUVES ; AUCUNE fonction existante n'est modifiée,
--  un client encore en cache — PWA — continue d'appeler les anciennes, inchangées) :
--  ① team_gruppen_meine_schlank()        = team_gruppen_meine(), où chaque groupe
--     porte 'bild_v' (md5 de la photo, null sans photo) À LA PLACE de 'bild' ;
--  ② dispo_gruppe_lesen_schlank(p_seit)  = dispo_gruppe_lesen(p_seit), 'gruppe' de même ;
--  ③ alle_kanal_profil_lesen_schlank()   = alle_kanal_profil_lesen(), de même ;
--  ④ team_bilder_lesen(p_gruppen, p_dispo, p_alle) : les photos demandées, en UNE
--     réponse — { "g:<uuid>": { v, bild }, "dispo": { v, bild }, "alle": { v, bild } }.
--     Le client garde les photos par (lieu, empreinte) et ne redemande que celles
--     dont l'empreinte a changé.
--
-- DROITS — rien de retiré, rien d'ajouté :
--  · ①②③ APPELLENT la fonction d'origine et ne font qu'ôter la photo du résultat :
--    mêmes portes, mêmes refus (42501), même null pour un non-membre — par construction,
--    y compris si la fonction d'origine est redéfinie plus tard ;
--  · ④ ne rend une photo qu'à qui la lit déjà aujourd'hui, par LES MÊMES portes :
--      – groupe Team : public.team_gruppe_ich() (compte Team actif, sinon 42501) ET
--        membre non sorti (team_gruppen_mitglieder, ausgetreten_am is null) — la porte
--        de team_gruppen_meine ; un groupe demandé dont je ne suis pas membre est
--        simplement ABSENT de la réponse (on n'apprend pas qu'il existe) ;
--      – « Ganzes Team » : public.dispo_gruppe_mitglied(auth.uid()) — la porte de
--        dispo_gruppe_lesen ; sinon absent ;
--      – « Alle Mitarbeiter » : tout compte connecté — la porte de alle_kanal_profil_lesen.
--  · mêmes grants que les lectures d'origine (authenticated, service_role ; ni public
--    ni anon), security definer, search_path = '' comme elles.
--
-- CE QUE ÇA NE FAIT PAS : aucune table, aucune colonne, aucune donnée touchée — les
--  photos restent où elles sont ; aucun DROP, DELETE ni TRUNCATE ; aucun trigger.
-- Rejouable (create or replace).
-- ORDRE : le client (chat/bilderSchlank.js) est posé AVANT ; sans cette migration il
--  appelle les lectures d'origine, exactement comme avant.
-- ROLLBACK : rien à faire côté données ; les quatre fonctions peuvent rester (un client
--  qui ne les trouve pas revient seul aux lectures d'origine).
-- Bancs : src/__tests__/team-confort-1011/bilder-schlank-pglite.test.js (droits, contrat,
--  mesure) et src/modules/chat/__tests__/bilderSchlank.test.js (client avant / après).
-- NON APPLIQUÉE : ni en staging ni en prod. À la pose.
-- =============================================================================

-- ------------------------------------------------------------
-- ① la liste des groupes, sans les photos.
-- ------------------------------------------------------------
create or replace function public.team_gruppen_meine_schlank()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb := public.team_gruppen_meine();   -- toutes les portes sont là (42501 sinon)
begin
  if r is null or jsonb_typeof(r -> 'gruppen') is distinct from 'array' then return r; end if;
  return jsonb_set(r, '{gruppen}', coalesce((
    select jsonb_agg((e.g - 'bild') || jsonb_build_object('bild_v', md5(e.g ->> 'bild')) order by e.n)
      from jsonb_array_elements(r -> 'gruppen') with ordinality as e(g, n)), '[]'::jsonb));
end $$;
revoke execute on function public.team_gruppen_meine_schlank() from public, anon;
grant execute on function public.team_gruppen_meine_schlank() to authenticated, service_role;

-- ------------------------------------------------------------
-- ② le groupe Dispo (« Ganzes Team »), sans sa photo.
-- ------------------------------------------------------------
create or replace function public.dispo_gruppe_lesen_schlank(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb := public.dispo_gruppe_lesen(p_seit);   -- null pour un non-membre, comme l'origine
begin
  if r is null or jsonb_typeof(r -> 'gruppe') is distinct from 'object' then return r; end if;
  return jsonb_set(r, '{gruppe}', ((r -> 'gruppe') - 'bild') || jsonb_build_object('bild_v', md5(r -> 'gruppe' ->> 'bild')));
end $$;
revoke execute on function public.dispo_gruppe_lesen_schlank(timestamptz) from public, anon;
grant execute on function public.dispo_gruppe_lesen_schlank(timestamptz) to authenticated, service_role;

-- ------------------------------------------------------------
-- ③ le profil de « Alle Mitarbeiter », sans sa photo.
-- ------------------------------------------------------------
create or replace function public.alle_kanal_profil_lesen_schlank()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb := public.alle_kanal_profil_lesen();   -- 42501 sans session, comme l'origine
begin
  if r is null or jsonb_typeof(r) is distinct from 'object' then return r; end if;
  return (r - 'bild') || jsonb_build_object('bild_v', md5(r ->> 'bild'));
end $$;
revoke all    on function public.alle_kanal_profil_lesen_schlank() from public, anon;
grant execute on function public.alle_kanal_profil_lesen_schlank() to authenticated, service_role;

-- ------------------------------------------------------------
-- ④ les photos demandées, en une réponse.
-- ------------------------------------------------------------
create or replace function public.team_bilder_lesen(
  p_gruppen uuid[] default '{}',
  p_dispo boolean default false,
  p_alle boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  aus jsonb := '{}'::jsonb;
  b   text;
begin
  if ich is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;

  -- groupes Team : la porte de team_gruppen_meine (compte Team, membre non sorti).
  if coalesce(array_length(p_gruppen, 1), 0) > 0 then
    if array_length(p_gruppen, 1) > 500 then
      raise exception 'Zu viele Gruppen' using errcode = '22023';
    end if;
    ich := public.team_gruppe_ich();
    aus := aus || coalesce((
      select jsonb_object_agg('g:' || g.id::text, jsonb_build_object('v', md5(g.bild), 'bild', g.bild))
        from public.team_gruppen g
        join public.team_gruppen_mitglieder m on m.gruppe = g.id and m.profil = ich and m.ausgetreten_am is null
       where g.id = any(p_gruppen) and g.bild is not null), '{}'::jsonb);
  end if;

  -- « Ganzes Team » : la porte de dispo_gruppe_lesen.
  if p_dispo and public.dispo_gruppe_mitglied(auth.uid()) then
    select g.bild into b from public.dispo_gruppe_profil g where g.id = 'gruppe:dispo';
    if b is not null then
      aus := aus || jsonb_build_object('dispo', jsonb_build_object('v', md5(b), 'bild', b));
    end if;
  end if;

  -- « Alle Mitarbeiter » : tout compte connecté, comme alle_kanal_profil_lesen.
  if p_alle then
    b := null;
    select p.bild into b from public.alle_kanal_profil p where p.id = 'kanal:alle';
    if b is not null then
      aus := aus || jsonb_build_object('alle', jsonb_build_object('v', md5(b), 'bild', b));
    end if;
  end if;

  return aus;
end $$;
revoke execute on function public.team_bilder_lesen(uuid[], boolean, boolean) from public, anon;
grant execute on function public.team_bilder_lesen(uuid[], boolean, boolean) to authenticated, service_role;
