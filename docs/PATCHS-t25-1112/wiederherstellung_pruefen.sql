-- =============================================================================
--  T25 · 431310 v3 — PARTIE SQL proposée à chef-lib-a (M2.t-serveur, 12.11.2026). PAS une migration :
--  chef-lib-a la place dans 431310 v3 (ou A.mig donne un numéro). Décision du propriétaire (M2 13:56Z) :
--  CONFIRMATION — l'écran montre ce que la restauration changerait aux verrous de paie, puis restaure
--  seulement après un OUI.
--
--  wiederherstellung_pruefen(p_sicherung_id) : LECTURE SEULE (stable, aucune écriture). Compare l'état
--  ACTUEL des tables-verrous à celui de la photo et rend :
--    monate_wieder_offen    : mois « geschlossen » aujourd'hui, pas « geschlossen » dans la photo
--                             (la restauration les ROUVRIRAIT) ;
--    monate_neu_geschlossen : mois « geschlossen » dans la photo, pas aujourd'hui (elle les FERMERAIT) ;
--    freigaben_weg          : Freigaben « freigegeben » aujourd'hui, absentes ou pas « freigegeben » dans la
--                             photo (la restauration les RETIRERAIT) : [{monat, mitarbeiter_ref}] ;
--    freigaben_neu          : l'inverse (elle les REMETTRAIT) ;
--    bestaetigung_noetig    : true si l'une des quatre listes n'est pas vide.
--  Aucun nom, aucun montant : monat et mitarbeiter_ref (identifiant) seulement.
--  Une table-verrou ABSENTE de la photo = vide dans la photo (sicherung_tabellen_schreiben saute les tables
--  vides), exactement ce que ① + ② de la restauration produiraient.
--  Mêmes droits que wiederherstellung_tabellen : authorize('config.write') ; authenticated, service_role.
-- =============================================================================
create or replace function public.wiederherstellung_pruefen(p_sicherung_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_ab jsonb; v_fr jsonb;
  v_offen jsonb; v_zu jsonb; v_weg jsonb; v_neu jsonb;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;
  select coalesce((select zeilen from public.sicherung_tabellen
                    where sicherung_id = p_sicherung_id and tabelle = 'buero_monatsabschluss'), '[]'::jsonb) into v_ab;
  select coalesce((select zeilen from public.sicherung_tabellen
                    where sicherung_id = p_sicherung_id and tabelle = 'lohn_freigaben'), '[]'::jsonb) into v_fr;

  with jetzt as (select monat from public.buero_monatsabschluss where status = 'geschlossen'),
       foto  as (select e ->> 'monat' monat from jsonb_array_elements(v_ab) e where e ->> 'status' = 'geschlossen')
  select coalesce((select jsonb_agg(monat order by monat) from (select monat from jetzt except select monat from foto) x), '[]'::jsonb),
         coalesce((select jsonb_agg(monat order by monat) from (select monat from foto except select monat from jetzt) x), '[]'::jsonb)
    into v_offen, v_zu;

  with jetzt as (select monat, mitarbeiter_ref from public.lohn_freigaben where status = 'freigegeben'),
       foto  as (select e ->> 'monat' monat, e ->> 'mitarbeiter_ref' mitarbeiter_ref
                   from jsonb_array_elements(v_fr) e where e ->> 'status' = 'freigegeben')
  select coalesce((select jsonb_agg(jsonb_build_object('monat', monat, 'mitarbeiter_ref', mitarbeiter_ref) order by monat, mitarbeiter_ref)
                     from (select * from jetzt except select * from foto) x), '[]'::jsonb),
         coalesce((select jsonb_agg(jsonb_build_object('monat', monat, 'mitarbeiter_ref', mitarbeiter_ref) order by monat, mitarbeiter_ref)
                     from (select * from foto except select * from jetzt) x), '[]'::jsonb)
    into v_weg, v_neu;

  return jsonb_build_object(
    'sicherung_id', p_sicherung_id,
    'monate_wieder_offen', v_offen, 'monate_neu_geschlossen', v_zu,
    'freigaben_weg', v_weg, 'freigaben_neu', v_neu,
    'bestaetigung_noetig', (jsonb_array_length(v_offen) + jsonb_array_length(v_zu)
                            + jsonb_array_length(v_weg) + jsonb_array_length(v_neu)) > 0);
end $$;

revoke all on function public.wiederherstellung_pruefen(uuid) from public, anon;
grant execute on function public.wiederherstellung_pruefen(uuid) to authenticated, service_role;
