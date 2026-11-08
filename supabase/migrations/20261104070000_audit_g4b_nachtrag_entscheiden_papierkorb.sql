-- =============================================================================
-- AUDIT G4b · 04.11.2026 (Business-Audit, phase 6) — LE NACHTRAG SE DÉCIDE AU
-- SERVEUR, ET IL NE DISPARAÎT PLUS SANS PAPIERKORB.
-- =============================================================================
-- BEFUND
--   AUD-D14-001 (S1) : « nur die Geschäftsführung entscheidet über einen
--     Nachtrag » (src/modules/projekte/nachtrag.js nachtragUebergangFehler)
--     n'était gardé que DANS LE NAVIGATEUR : `istGf` vient de l'appelant
--     (repository.js nachtragStatus). Au serveur, state:nachtraege n'avait
--     que le droit de DOMAINE (schreiben.projekte, la matrice) : tout porteur
--     de schreiben.projekte (projektmanager, statistiker, teamleiter…) pouvait
--     poser « genehmigt » par une écriture directe — un Erlös sans décision.
--   AUD-D14-006 (S1) : supprimer un projet effaçait ses Nachträge, même
--     genehmigt/abgerechnet (n°126 : ils partent avec le projet), sans
--     Papierkorb : un avenant accordé, son montant, ne revenaient plus.
-- WAS
--   ① trg_18_app_state_nachtrag_entscheiden (BEFORE INSERT OR UPDATE sur
--     app_state, clés state:nachtraege / demo:state:nachtraege) : compare
--     l'ancienne et la nouvelle liste PAR ID. Exige
--     hat_recht('schreiben.nachtrag_entscheiden') — LE droit nommé du
--     catalogue (20261028030000, standard master/chefin) — pour :
--       a) un statut qui DEVIENT genehmigt ou abgelehnt ;
--       b) un statut qui devient abgerechnet sans venir de genehmigt
--          (NACHTRAG_UEBERGANG : on ne facture que l'accepté) ;
--       c) un statut décidé (genehmigt/abgelehnt/abgerechnet) qui change,
--          hors des pas du circuit genehmigt→abgerechnet et abgelehnt→pruefung ;
--       d) le montant (betrag) d'un Nachtrag genehmigt/abgerechnet qui change.
--     Une entrée NOUVELLE compte comme venant de « rien » (a, b s'appliquent).
--     Refus : 42501 (comme la garde des Schreibrechte). Non jugés, comme la
--     Listen-Wache : le service (claims vides / role ≠ authenticated, anon) ;
--     une valeur illisible (la garde JSON d'avant décide).
--   ② state:projekte et state:nachtraege entrent dans la Listen-Wache
--     (app_state_listen_wache, EXT-19) : une perte non annoncée est refusée
--     (P0001 schrumpfen_verboten) ; la suppression d'un projet ANNONCE ses ids
--     (repository.js loeschen → sSet(..., { entfernen, grund })) et trg_93
--     (EXT-21 Stufe 2) dépose le projet et CHAQUE Nachtrag au Papierkorb, texte
--     à l'octet ; restauration : papierkorb_wiederherstellen (master/chefin).
--   ③ la contrainte papierkorb_domaene admet 'projekte' et 'nachtraege'
--     (liste de 20261030340000 + ces deux-là).
-- NICHT GEÄNDERT
--   role_permissions (aucun droit d'accès modifié — décision du propriétaire
--   04.11) : sur staging, einsatzleiter porte schreiben.nachtrag_entscheiden
--   que le catalogue réserve à master/chefin ; la garde suit role_permissions
--   (hat_recht), l'écart est SIGNALÉ, pas corrigé ici. Ni la matrice
--   d'écriture, ni trg_16, ni trg_19, ni trg_93, ni papierkorb_wiederherstellen.
-- Rejouable : create or replace / drop trigger if exists / on conflict /
-- drop constraint if exists.
-- ROLLBACK
--   drop trigger if exists trg_18_app_state_nachtrag_entscheiden on public.app_state;
--   drop function if exists public.app_state_nachtrag_entscheiden();
--   delete from public.app_state_listen_wache where grundschluessel in ('state:projekte', 'state:nachtraege');
--   (la contrainte élargie peut rester : elle ne retire rien)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_nachtrag_entscheiden()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_alt   jsonb := '[]'::jsonb;
  v_neu   jsonb;
  v_n     jsonb;
  v_a     jsonb;
  v_von   text;
  v_nach  text;
  v_grund text;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;                                   -- le service n'est pas jugé
  end if;
  begin
    v_neu := new.value::jsonb;
    if tg_op = 'UPDATE' then v_alt := coalesce(old.value::jsonb, '[]'::jsonb); end if;
  exception when others then
    return new;
  end;
  if jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  for v_n in select e from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' loop
    v_a := null;
    if v_n ? 'id' then
      select e into v_a from jsonb_array_elements(v_alt) e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = v_n ->> 'id' limit 1;
    end if;
    v_von  := coalesce(v_a ->> 'status', '');
    v_nach := coalesce(v_n ->> 'status', '');
    v_grund := null;
    if v_nach is distinct from v_von then
      if v_nach in ('genehmigt', 'abgelehnt') then
        v_grund := 'entscheiden';
      elsif v_nach = 'abgerechnet' and v_von <> 'genehmigt' then
        v_grund := 'abrechnen_ohne_genehmigung';
      elsif v_von in ('genehmigt', 'abgelehnt', 'abgerechnet')
            and not (v_von = 'abgelehnt' and v_nach = 'pruefung')
            and not (v_von = 'genehmigt' and v_nach = 'abgerechnet') then
        v_grund := 'entscheidung_zuruecknehmen';
      end if;
    elsif v_von in ('genehmigt', 'abgerechnet')
          and (v_n -> 'betrag') is distinct from (v_a -> 'betrag') then
      v_grund := 'betrag_nach_entscheidung';
    end if;
    if v_grund is not null and not public.hat_recht('schreiben.nachtrag_entscheiden') then
      raise exception 'nachtrag_entscheiden_verweigert: Nur wer das Recht „Nachträge entscheiden“ hat, entscheidet über Nachtrag % (% → %, %)',
          coalesce(v_n ->> 'nr', v_n ->> 'id', '?'), nullif(v_von, ''), v_nach, v_grund
        using errcode = '42501',
              hint = 'AUD-D14-001 (04.11.2026) : die Entscheidung genehmigt/abgelehnt trifft die Geschäftsführung.';
    end if;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_nachtrag_entscheiden() from public, anon, authenticated;
comment on function public.app_state_nachtrag_entscheiden() is
  'AUD-D14-001 (04.11.2026) : la décision d''un Nachtrag (genehmigt/abgelehnt, abgerechnet hors genehmigt, retour d''une décision, montant décidé) exige hat_recht(''schreiben.nachtrag_entscheiden''). Le service n''est pas jugé.';

drop trigger if exists trg_18_app_state_nachtrag_entscheiden on public.app_state;
create trigger trg_18_app_state_nachtrag_entscheiden
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:nachtraege', 'demo:state:nachtraege'))
  execute function public.app_state_nachtrag_entscheiden();

-- ② ---------------------------------------------------------------------------
insert into public.app_state_listen_wache (grundschluessel, teil, pfad, form, id_feld) values
  ('state:projekte',   '', '{}', 'liste', 'id'),
  ('state:nachtraege', '', '{}', 'liste', 'id')
on conflict (grundschluessel, teil) do update
  set pfad = excluded.pfad, form = excluded.form, id_feld = excluded.id_feld, scharf = true;

-- ③ ---------------------------------------------------------------------------
alter table public.papierkorb drop constraint if exists papierkorb_domaene;
alter table public.papierkorb add constraint papierkorb_domaene check (domaene in
  ('dokumente', 'ln', 'zeitbefunde', 'dokumentregister', 'dokumentregister_zeiger',
   'akten', 'lnanfragen', 'antraege', 'sonstige_antraege', 'plan',
   'projekte', 'nachtraege'));
