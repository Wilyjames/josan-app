-- =============================================================================
-- 07.11.2026 · sonder.aufgabe_geben — « AUFGABE GEBEN » DEVIENT UN DROIT SERVEUR.
-- Décision de Wilfrid (8ost, 2) : un vrai droit serveur, réglable dans la
-- gestion des droits. Relecteur : C.aud-droits.
--
-- AVANT : le type « aufgabe » d'une Nachricht de la Disposition n'était jugé
-- que dans l'écran (dispoteam/logic.js AUFGABE_GEBER = chefin, teamleiter,
-- master). Le serveur (dispo_nachricht_senden, 20261106150400) acceptait une
-- « aufgabe » de tout compte Dispo actif.
--
-- CE QUE FAIT CETTE MIGRATION :
--  ① catalogue : sonder.aufgabe_geben (art sonder, groupe Kommunikation),
--    standard = la liste du code mot pour mot (rechteKatalog.js SONDERRECHTE) ;
--  ② semis : au PREMIER passage seulement (tant que le catalogue ne connaît pas
--    le droit), les trois rôles qui donnent des Aufgaben aujourd'hui —
--    geschaeftsfuehrung (chefin), teamleiter, administrator (master). Rien de
--    plus. Un second passage ne rend rien de ce qu'un administrateur aurait
--    retiré entre-temps ;
--  ③ OBJET D'ACCÈS NEUF : dispo_nachricht_senden refuse (42501) une Nachricht
--    d'art « aufgabe » sans hat_recht('sonder.aufgabe_geben'). Le corps est
--    celui de 20261106150400, à l'identique, plus cette seule garde. Les autres
--    arts (nachricht, frage, empfehlung, verweis, erinnerung, audio) et les
--    autres gestes (vermerken, reagieren, feld) ne changent pas.
--
-- ÉCART CONNU (décision de B, 07.11) : la Dispo est en pause ; le client garde
-- sa liste fixe. Si un administrateur retire le droit à un rôle de la liste,
-- l'écran peut encore proposer « Aufgabe » : le serveur refuse, et fait foi.
--
-- ROLLBACK :
--   rejouer la définition de dispo_nachricht_senden de 20261106150400 ;
--   delete from public.role_permissions where permission = 'sonder.aufgabe_geben';
--   delete from public.rechte_katalog where recht = 'sonder.aufgabe_geben';
-- =============================================================================

do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.aufgabe_geben');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.aufgabe_geben', 'sonder', 'Kommunikation', 'Aufgaben geben (Team-Chat der Disposition)',
       'Darf im Team-Chat der Disposition eine Nachricht der Art „Aufgabe“ senden. Ohne dieses Recht: Nachricht, Frage, Empfehlung — keine Aufgabe.',
       array['chefin', 'teamleiter', 'master']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('geschaeftsfuehrung', 'sonder.aufgabe_geben'),
      ('teamleiter',         'sonder.aufgabe_geben'),
      ('administrator',      'sonder.aufgabe_geben')
    on conflict do nothing;
  end if;
end
$do$;

create or replace function public.dispo_nachricht_senden(p_msg jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    record;
  v_l    jsonb;
  v_id   text := btrim(coalesce(p_msg ->> 'id', ''));
  v_art  text := nullif(btrim(coalesce(p_msg ->> 'art', '')), '');
  v_m    jsonb;
begin
  select * into ich from public._dispo_nachricht_ich();
  if jsonb_typeof(p_msg) is distinct from 'object' then raise exception 'Nachricht fehlt' using errcode = '22023'; end if;
  if v_id = '' or length(v_id) > 120 then raise exception 'Nachricht ohne Id' using errcode = '22023'; end if;
  if v_art is not null and v_art not in ('nachricht', 'frage', 'aufgabe', 'empfehlung', 'verweis', 'erinnerung', 'audio') then
    raise exception 'Art nicht möglich (%)', v_art using errcode = '22023';
  end if;
  -- 20261108210000 · sonder.aufgabe_geben (Wilfrid, 8ost 2) : une AUFGABE ne part que
  -- si l'expéditeur porte le droit. Les autres arts ne changent pas.
  if v_art = 'aufgabe' and not public.hat_recht('sonder.aufgabe_geben') then
    raise exception 'Keine Berechtigung — Aufgaben geben (sonder.aufgabe_geben)' using errcode = '42501';
  end if;
  if length(coalesce(p_msg ->> 'text', '')) > 4000 or length(coalesce(p_msg ->> 'titel', '')) > 140 then
    raise exception 'Nachricht zu lang' using errcode = '22023';
  end if;
  if coalesce(jsonb_array_length(case when jsonb_typeof(p_msg -> 'to') = 'array' then p_msg -> 'to' end), 0)
   + coalesce(jsonb_array_length(case when jsonb_typeof(p_msg -> 'toIds') = 'array' then p_msg -> 'toIds' end), 0) = 0 then
    raise exception 'Kein Empfänger' using errcode = '22023';
  end if;
  v_l := public._dispo_nachrichten_lesen();
  if exists (select 1 from jsonb_array_elements(v_l) x where x ->> 'id' = v_id) then
    raise exception 'Nachricht % existiert schon', v_id using errcode = '23505';
  end if;
  -- Was der Server setzt, nie der Client : Absender, Vermerke, Reaktionen, Antwort, Aufgabe.
  v_m := (p_msg - 'from' - 'fromId' - 'fromName' - 'readBy' - 'gelesenAm' - 'zugestellt' - 'reaktionen' - 'antwort' - 'aufgabe')
      || jsonb_build_object('id', v_id, 'from', ich.o_email, 'fromId', ich.o_id::text, 'readBy', '[]'::jsonb, 'zugestellt', '{}'::jsonb)
      || case when ich.o_name is null then '{}'::jsonb   -- m-d : ein Name, der eine Adresse ist, wird nie fromName
              when strpos(ich.o_name, '@') > 0 then jsonb_build_object('fromName', public.dispo_anzeige_vorname(ich.o_name, ich.o_email))
              else jsonb_build_object('fromName', ich.o_name) end
      || case when coalesce(p_msg ->> 'ts', '') = '' then jsonb_build_object('ts', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) else '{}'::jsonb end;
  perform public._dispo_nachrichten_schreiben(v_l || jsonb_build_array(v_m));
  return v_m;
end;
$$;
revoke execute on function public.dispo_nachricht_senden(jsonb) from public, anon;
grant execute on function public.dispo_nachricht_senden(jsonb) to authenticated, service_role;
