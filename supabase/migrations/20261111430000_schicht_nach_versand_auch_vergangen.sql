-- =============================================================================
--  A.mig (11.11.2026) — banc hotfix-0611-rpc-woche ④ : une Schicht AJOUTÉE APRÈS
--  L'ENVOI devient confirmable par appel API direct dès que son jour est passé.
--  DERRIÈRE UN INTERRUPTEUR, STANDARD AUS.
-- =============================================================================
--  CAUSE (mesurée, PGlite, KW46, envoi 06.11 18:00Z, mardi ajouté le 07.11) :
--   schicht_sicht_fuer_ma(clé du mardi) = 'nach_versand' jusqu'au 10.11 inclus, puis 'ok'
--   dès le 11.11. La règle ② de 20261106150600 (reprise par 20261107138000) excepte « un
--   jour déjà passé à Berlin (une correction après coup n'efface pas un jour envoyé) » :
--   `if v_montag + v_d < v_heute then return 'ok'`. Elle ne sait pas distinguer un jour
--   ENVOYÉ puis re-daté d'un jour AJOUTÉ après l'envoi, que l'homme n'a jamais vu. Le banc
--   ④ (écrit le 06.11, date réelle) est rouge depuis le 11.11 : schicht_bestaetigen(mardi)
--   est accepté. Le juge du client fait la même chose (parité ① verte au 12.11) : rien
--   n'a régressé, c'est la règle d'exception qui ouvre le trou.
--  ORDRE DU PROPRIÉTAIRE (06.11, cité par 20261106150600) : « ils peuvent même bestätigen
--   des Schichten DU PASSÉ. Ça ne doit pas être le cas. »
--
--  CE QUE FAIT CE FICHIER (rien ne change tant que l'interrupteur est AUS) :
--   ① schicht_nach_versand_streng_an() : read_from["schicht:nach_versand_streng"] = "an".
--   ② schicht_antwort_richter (schicht_bestaetigen, trg_05 sur zuweisungen) : recréée À
--     L'IDENTIQUE de 20261106150600, plus UN bloc : interrupteur AN, pour « bestaetigt »,
--     une Schicht qui n'est 'ok' que par l'exception du jour passé (le juge rejoué SANS
--     l'exception — p_heute = 1900-01-01 : seule la branche « jour passé » lit p_heute —
--     ne dit pas 'ok') est refusée : 42501.
--   ③ schicht_bestaetigbar_fuer_ma (woche_bestaetigen) : même condition, même interrupteur.
--   Refus (abgelehnt) et pendeln : inchangés.
--  LIMITE ASSUMÉE À AN : un jour ENVOYÉ puis re-daté après l'envoi par une autre écriture,
--   SANS copie envoyée (régime d'avant le hotfix « Plan senden » du 07.11), n'est plus
--   confirmable une fois passé. Sous le régime de la copie (20261107138000 ③), la copie
--   de l'homme décide : un jour qu'il a reçu reste confirmable. → passage à AN : décision
--   du propriétaire, une fois les semaines d'avant le 07.11 closes.
--  DROITS : les trois fonctions gardent leurs grants (service_role seul ; elles sont
--   appelées par des fonctions SECURITY DEFINER). Aucune table, aucune policy, aucune
--   donnée, AUCUN DELETE. Rejouable (create or replace).
--  CLIENT : à AN, le client (planSenden.js zelleBestaetigbar) propose encore la case passée ;
--   le serveur refuse — FAUTE au client si l'interrupteur passe AN.
--  ROLLBACK : interrupteur AUS (update public.app_config set value = value - 'schicht:nach_versand_streng'
--   where key = 'read_from') ; les fonctions à AUS rendent exactement 20261106150600.
--  Banc : src/__tests__/a-mig-1111/schicht-nach-versand-streng-pglite.test.js
-- =============================================================================

create or replace function public.schicht_nach_versand_streng_an()
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'schicht:nach_versand_streng' = 'an'
                     from public.app_config c where c.key = 'read_from'
                      and jsonb_typeof(c.value) = 'object'), false);
$$;
revoke all on function public.schicht_nach_versand_streng_an() from public, anon, authenticated;
grant execute on function public.schicht_nach_versand_streng_an() to service_role;

create or replace function public.schicht_antwort_richter(
  p_source_key text, p_mitarbeiter uuid, p_status public.zuweisung_status)
returns void
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  v_sicht text;
begin
  if p_status not in ('bestaetigt', 'abgelehnt', 'pendeln') then return; end if;
  v_sicht := public.schicht_sicht_fuer_ma(p_source_key, p_mitarbeiter);
  if p_status = 'bestaetigt' and v_sicht <> 'ok' then
    raise exception 'Schicht noch nicht gesendet — Bestätigung nicht möglich' using errcode = '42501';
  end if;
  -- 20261111430000 : interrupteur AN — « ok » seulement par l'exception du jour passé = refus.
  if p_status = 'bestaetigt' and public.schicht_nach_versand_streng_an()
     and public.schicht_sicht_fuer_ma(p_source_key, p_mitarbeiter, date '1900-01-01') <> 'ok' then
    raise exception 'Schicht nach dem Versand hinzugefügt — Bestätigung nicht möglich' using errcode = '42501';
  end if;
  if v_sicht = 'nie_gesendet' then
    raise exception 'Schicht noch nicht gesendet — Antwort nicht möglich' using errcode = '42501';
  end if;
end $$;

revoke all on function public.schicht_antwort_richter(text, uuid, public.zuweisung_status) from public, anon, authenticated;
grant execute on function public.schicht_antwort_richter(text, uuid, public.zuweisung_status) to service_role;

create or replace function public.schicht_bestaetigbar_fuer_ma(
  p_source_key text, p_mitarbeiter uuid, p_heute date default null)
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$ select public.schicht_sicht_fuer_ma(p_source_key, p_mitarbeiter, p_heute) = 'ok'
         and (not public.schicht_nach_versand_streng_an()
              or public.schicht_sicht_fuer_ma(p_source_key, p_mitarbeiter, date '1900-01-01') = 'ok') $$;

revoke all on function public.schicht_bestaetigbar_fuer_ma(text, uuid, date) from public, anon, authenticated;
grant execute on function public.schicht_bestaetigbar_fuer_ma(text, uuid, date) to service_role;
