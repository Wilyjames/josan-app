-- 20261113433800 · KS-02 (S6, train 42) · numéro attribué par A.mig (14.11.2026, décision M4 14:52Z) ; source : bus travail/M2.chef-serveur-2/KS-02-S6.sql (md5 459e2735), corps de la fonction TEL QUEL ; s'ajoutent ces 5 lignes d'en-tête, et la ligne 3 de la source « SANS NUMÉRO… » devient « Numéroté par A.mig (433800)… ».
--   Après 433790 (dernier du 42). Remplace public.kraftstoff_rueckzahlung_genehmigt_pruefen() de 432930 (diff : 6 lignes, la paire storniert) ; trg_12 inchangé ; 0 DELETE ; aucun droit retiré.
--   ROLLBACK : immédiat : update public.app_config set value = value - 'kraftstoff:rueckzahlung_nur_genehmigt' where key = 'read_from';
--     complet : rejouer le corps de 20261113432930 (create or replace function seule).
--   BANC : src/__tests__/rueckzahlung-garde/rueckzahlung-nur-genehmigt-pglite.test.js (bloc KS-02 · S6).
-- ============================================================
--  KS-02 (C5, train 42) — D4 rueckzahlung-garde, reste S6 (preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T2.md:23) :
--  « storniert → non storniert » traité comme un AJOUT. Numéroté par A.mig (433800) ; M4 le pose (staging d'abord).
--  Rédigé par M2.chef-serveur-2 sur la base de 20261113432930 (au gel 39 @48b0970094) ; on ne réécrit pas 432930 :
--  une migration NEUVE remplace la fonction (create or replace), le déclencheur trg_12 reste celui de 432930.
--  DÉFAUT : la fonction saute toute Rückforderung dont la paire (id, anfrageId) existait déjà, QUEL QUE SOIT son statut.
--  Une écriture directe de state:fuelreq qui fait repasser une Rückforderung « storniert » à « offen » échappait donc aux
--  deux règles (Anfrage genehmigt ; une seule vivante par Anfrage). Le client n'a aucune porte qui fait ce passage
--  (rueckzahlungWiederOeffnen ne rouvre que « erledigt ») : c'est un contournement serveur.
--  CORRECTIF : la paire est sautée seulement si elle n'était pas « storniert », ou si elle l'est encore.
--  Toujours SOUS l'interrupteur read_from["kraftstoff:rueckzahlung_nur_genehmigt"] = "an" (AUS : tout passe, comme aujourd'hui).
--  Aucun droit retiré ; aucune donnée en place jugée à nouveau (seul le passage storniert → vivant l'est).
-- ============================================================

create or replace function public.kraftstoff_rueckzahlung_genehmigt_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  alt_paare text[] := '{}';      -- « id ␟ anfrageId » des Rückforderungen en place
  alt_storniert text[] := '{}';  -- KS-02 (S6) : les mêmes paires, quand la Rückforderung en place est « storniert »
  r jsonb; n bigint; a_status text; a_da boolean;
begin
  -- D4 (13.11) : interrupteur AUS par défaut — rien n'est jugé tant que la clé ne vaut pas « an ».
  if not public.app_state_schalter_an('kraftstoff:rueckzahlung_nur_genehmigt') then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  if jsonb_typeof(neu -> 'rueckzahlungen') is distinct from 'array' then return new; end if;
  begin
    select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null;
  end;
  if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'rueckzahlungen') = 'array' then
    select coalesce(array_agg((x ->> 'id') || chr(31) || coalesce(x ->> 'anfrageId', '')), '{}') into alt_paare
      from jsonb_array_elements(alt -> 'rueckzahlungen') x
     where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '';
    select coalesce(array_agg((x ->> 'id') || chr(31) || coalesce(x ->> 'anfrageId', '')), '{}') into alt_storniert
      from jsonb_array_elements(alt -> 'rueckzahlungen') x
     where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and coalesce(x ->> 'status', '') = 'storniert';
  end if;

  for r, n in select e, i from jsonb_array_elements(neu -> 'rueckzahlungen') with ordinality t(e, i) loop
    -- en place : même id ET même Anfrage (T2, S3 : un id réemployé vers une autre Anfrage est jugé comme nouveau)
    if jsonb_typeof(r) = 'object' and coalesce(r ->> 'id', '') <> ''
       and ((r ->> 'id') || chr(31) || coalesce(r ->> 'anfrageId', '')) = any (alt_paare)
       -- KS-02 (S6) : une Rückforderung « storniert » qui redevient vivante est jugée comme un AJOUT
       and not (((r ->> 'id') || chr(31) || coalesce(r ->> 'anfrageId', '')) = any (alt_storniert)
                and coalesce(r ->> 'status', '') <> 'storniert') then continue; end if;
    a_da := false; a_status := null;
    if jsonb_typeof(r) = 'object' and coalesce(r ->> 'anfrageId', '') <> '' then
      select true, a ->> 'status' into a_da, a_status
        from jsonb_array_elements(case when jsonb_typeof(neu -> 'anfragen') = 'array' then neu -> 'anfragen' else '[]'::jsonb end) a
       where jsonb_typeof(a) = 'object' and a ->> 'id' = r ->> 'anfrageId'
       limit 1;
    end if;
    if not coalesce(a_da, false) then
      raise exception using errcode = 'check_violation',
        message = 'Rückzahlung nur für eine genehmigte Anfrage (Anfrage nicht gefunden)',
        detail = coalesce(r ->> 'id', '?') || ' → ' || coalesce(r ->> 'anfrageId', '?');
    end if;
    if coalesce(a_status, '') not in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen') then
      raise exception using errcode = 'check_violation',
        message = 'Rückzahlung nur für eine genehmigte Anfrage (Status ' || coalesce(a_status, '–') || ')',
        detail = coalesce(r ->> 'id', '?') || ' → ' || coalesce(r ->> 'anfrageId', '?');
    end if;
    -- T2 (verdict C.rel-didem, S2/S4) : une Anfrage, UNE Rückforderung non storniert (D-IDEM forme (a) :
    -- l'Anfrage est l'identité de l'envoi). Toute AUTRE entrée de la valeur écrite compte, en place ou nouvelle.
    if coalesce(r ->> 'status', '') <> 'storniert' and exists (
         select 1 from jsonb_array_elements(neu -> 'rueckzahlungen') with ordinality s(e, i)
          where s.i <> n and jsonb_typeof(s.e) = 'object'
            and s.e ->> 'anfrageId' = r ->> 'anfrageId'
            and coalesce(s.e ->> 'status', '') <> 'storniert') then
      raise exception using errcode = 'check_violation',
        message = 'Rückzahlung bereits angefordert (eine Anfrage, eine Rückforderung)',
        detail = coalesce(r ->> 'id', '?') || ' → ' || coalesce(r ->> 'anfrageId', '?');
    end if;
  end loop;
  return new;
end
$$;

revoke all on function public.kraftstoff_rueckzahlung_genehmigt_pruefen() from public, anon, authenticated;
