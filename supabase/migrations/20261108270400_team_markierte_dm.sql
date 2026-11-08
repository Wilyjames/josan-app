-- =============================================================================
-- LAUF 4 · B.ks2 · lot komm-serveur-2 — DELTA B5 : LES DM DANS « MARKIERTE
-- NACHRICHTEN » (décision B 10:14Z). 08.11.2026, plage PROVISOIRE 270000-270999
-- (A donne le numéro définitif). Rien n'est appliqué. Dépend de 20261108270200.
-- =============================================================================
-- PREUVE DE LA CLÉ : les DM de KOMM sont la liste KV state:dispomsgs
--  (dispoteam/nachrichtenRepository.js NACHRICHTEN_KEY ; KommTeam.jsx). Chaque
--  message porte un « id » (logic.js#nachrichtBauen : « dm-<base36>-<rand> »),
--  posé UNE fois : dispo_nachricht_senden (20261106150400) refuse une id déjà
--  connue, et aucune geste ne la change (vermerken / reagieren / feld gardent
--  la ligne ; zuruecknehmen vide la bulle sans l'ôter). L'id est donc STABLE :
--  la marque est (profil, 'dm', id du message).
-- QUOI (rejouable) :
--  ① le CHECK de team_markierungen.quelle gagne 'dm' ;
--  ② team_markierung_lesbar : + la branche dm (garde = la participation au DM,
--    _dispo_nachricht_beteiligt 'wer' de 20261106150400 ; compte Dispo actif,
--    pas un Testkonto, comme la lecture de state:dispomsgs) ; une bulle retirée
--    (zurueckgezogen) ou une Erinnerung encore planifiée (sichtbarAb futur, pour
--    le destinataire) ne se lit pas ; les trois autres branches À L'IDENTIQUE ;
--  ③ team_nachricht_markieren : la liste des sources gagne 'dm' ; le reste À
--    L'IDENTIQUE. team_nachricht_entmarkieren et team_markierte_lesen inchangées
--    (« chacun ne lit que ses marques » : RLS et RPC de 270200, telles quelles).
-- DROITS : aucun changé ; aucune écriture de state:dispomsgs (lecture seule).
-- Banc : src/__tests__/komm-serveur-2/markierte-dm-pglite.test.js (KS2_ROT=1 : rouge).
-- ROLLBACK : rejouer les deux fonctions et le CHECK de 20261108270200
--   (après « update public.team_markierungen set entfernt_am = now() where quelle = 'dm' »
--   — seulement si on accepte de perdre ces marques ; sinon le CHECK refuse).
-- =============================================================================

alter table public.team_markierungen drop constraint if exists team_markierungen_quelle_check;
alter table public.team_markierungen add constraint team_markierungen_quelle_check
  check (quelle in ('gruppe', 'alle', 'dispo_gruppe', 'dm'));

create or replace function public.team_markierung_lesbar(p_quelle text, p_id text, p_profil uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_id uuid;
  v_email text;
  v_wert text;
  v_liste jsonb;
begin
  if p_quelle = 'gruppe' then
    select jsonb_build_object('text', left(n.text, 500), 'ts', n.am,
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
             'ort', jsonb_build_object('gruppe', g.id, 'name', g.name))
      into r
      from public.team_gruppen_nachrichten n join public.team_gruppen g on g.id = n.gruppe
     where n.id = p_id and n.zurueckgezogen is null and public.team_gruppe_mitglied(n.gruppe, p_profil);
  elsif p_quelle = 'alle' then
    if not public.team_alle_mitglied(p_profil) then return null; end if;
    select jsonb_build_object('text', left(n.text, 500), 'ts', n.ts,
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
             'ort', null)
      into r
      from public.team_alle_nachrichten n where n.id = p_id and n.zurueckgezogen_am is null;
  elsif p_quelle = 'dispo_gruppe' then
    if not public.dispo_gruppe_mitglied(p_profil) then return null; end if;
    select jsonb_build_object('text', left(coalesce(n.inhalt ->> 'text', ''), 500), 'ts', n.ts,
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
             'ort', null)
      into r
      from public.dispo_gruppe_nachrichten n where n.id = p_id and n.zurueckgezogen_am is null;
  elsif p_quelle = 'dm' then
    -- 270400 : un DM de la Disposition (state:dispomsgs, id stable : dispo_nachricht_senden refuse
    -- une id connue). Lisible par un compte Dispo actif (pas un Testkonto) qui en EST — expéditeur ou
    -- destinataire (_dispo_nachricht_beteiligt 'wer', la garde de 20261106150400) ; une Erinnerung
    -- encore planifiée ne se lit pas par le destinataire avant sichtbarAb ; une bulle retirée non plus.
    select p.id, lower(btrim(p.email)) into v_id, v_email from public.profiles p
     where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, false)
       and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email);
    if v_id is null then return null; end if;
    select a.value into v_wert from public.app_state a where a.key = 'state:dispomsgs';
    begin
      v_liste := case when v_wert is null or btrim(v_wert) = '' then '[]'::jsonb else v_wert::jsonb end;
    exception when others then return null;
    end;
    if jsonb_typeof(v_liste) <> 'array' then return null; end if;
    select jsonb_build_object('text', left(coalesce(m ->> 'text', ''), 500), 'ts', m ->> 'ts',
             'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p
                               where p.id::text = m ->> 'fromId' or lower(btrim(p.email)) = lower(btrim(m ->> 'from')) limit 1),
                             nullif(btrim(coalesce(m ->> 'fromName', '')), ''), 'Kollege'),
             'ort', null)
      into r
      from jsonb_array_elements(v_liste) m
     where jsonb_typeof(m) = 'object' and m ->> 'id' = p_id
       and coalesce((m ->> 'zurueckgezogen')::boolean, false) is false
       and public._dispo_nachricht_beteiligt(m, v_id, v_email, 'wer')
       and (public._dispo_nachricht_beteiligt(m, v_id, v_email, 'von')
            or coalesce(m ->> 'sichtbarAb', '') = ''
            or (m ->> 'sichtbarAb') <= to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
     limit 1;
  end if;
  return r;
end $$;
revoke execute on function public.team_markierung_lesbar(text, text, uuid) from public, anon, authenticated;
grant execute on function public.team_markierung_lesbar(text, text, uuid) to service_role;

create or replace function public.team_nachricht_markieren(p_quelle text, p_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_am timestamptz;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_quelle is null or p_quelle not in ('gruppe', 'alle', 'dispo_gruppe', 'dm') then raise exception 'Quelle unbekannt' using errcode = '22023'; end if;
  if p_id is null or char_length(p_id) not between 1 and 80 or public.team_markierung_lesbar(p_quelle, p_id, ich) is null then
    raise exception 'Nachricht nicht verfügbar' using errcode = '22023';
  end if;
  select m.am into v_am from public.team_markierungen m
   where m.profil = ich and m.quelle = p_quelle and m.nachricht_id = p_id and m.entfernt_am is null;
  if found then return jsonb_build_object('quelle', p_quelle, 'id', p_id, 'markiert', true, 'am', v_am); end if;
  if (select count(*) from public.team_markierungen m where m.profil = ich and m.entfernt_am is null) >= 500 then
    raise exception 'Zu viele Markierungen' using errcode = '22023';
  end if;
  insert into public.team_markierungen (profil, quelle, nachricht_id, am, entfernt_am)
  values (ich, p_quelle, p_id, now(), null)
  on conflict (profil, quelle, nachricht_id) do update set am = now(), entfernt_am = null
  returning am into v_am;
  return jsonb_build_object('quelle', p_quelle, 'id', p_id, 'markiert', true, 'am', v_am);
end $$;
revoke execute on function public.team_nachricht_markieren(text, text) from public, anon;
grant execute on function public.team_nachricht_markieren(text, text) to authenticated, service_role;
