-- =============================================================================
-- M1.ba-04 · 12.11.2026 — it.fails C · pd-05 · DÉCISION DU PROPRIÉTAIRE (M2, 13:48Z) :
-- QUI NE PEUT PAS ARCHIVER LES AVENANTS NE SUPPRIME PAS LE PROJET — AUSSI AU SERVEUR.
-- Derrière read_from["projekte:loeschen-nur-mit-nachtrag"], AUS par défaut. Le MÊME
-- interrupteur tient le bouton « Löschen » de l'app (ProjekteBereich.jsx l.692).
-- =============================================================================
-- CONSTAT (banc src/__tests__/m2-s-chantier/pd-projekte-rechte-pglite.test.js) :
--  projekteRepository.loeschen fait deux pas. ① state:projekte sans le projet
--  (droit « projekte ») ; ② state:nachtraege : les décidés sont MARQUÉS archiviert.
--  Le pas ② passe par pj02 (trg_18_pj02_nachtrag_schreiben, 20261108209810), qui
--  exige schreiben.nachtrag. Le statistiker (schreiben.projekte sans
--  schreiben.nachtrag) réussit donc ① et échoue ② : le projet part, ses 4 avenants
--  restent vifs, aucun n'est archivé, rien au Verlauf. C'est la demi-suppression.
-- DÉCISION : on ne lui ouvre PAS pj02. On lui RETIRE la suppression (geste retiré
--  → interrupteur AUS). Côté app, le bouton (banc
--  src/modules/projekte/__tests__/itfails-c2-pd05-loeschen-nur-mit-nachtrag.test.jsx).
--  Côté serveur, ce fichier : un appel REST ne contourne pas le bouton.
--
-- QUOI : trg_18c_pd05_projekt_loeschen (BEFORE UPDATE sur app_state, clés
--  state:projekte / demo:state:projekte). Interrupteur AN, session authenticated/anon
--  sans hat_recht('schreiben.nachtrag'), un projet RETIRÉ de la liste (id d'avant
--  absent d'après) qui porte encore un avenant non archivé dans state:nachtraege
--  (même préfixe demo:) → 42501. Ce qui passe :
--  · un projet sans avenant vif ;
--  · le service (pas de claims « authenticated »/« anon ») ;
--  · une valeur illisible ;
--  · tout ce qui n'est pas un retrait.
-- DROITS : sous AUS, RIEN ne change (banc témoin). Sous AN, un geste est retiré
--  aux profils sans schreiben.nachtrag : aujourd'hui le statistiker seul (prod et
--  roles.js standard). Aucun droit ajouté ; pj02 n'est pas touchée.
-- PROBE : un BEFORE de plus sur app_state, donc dokumente_probe_wachen_angleichen()
--  à la fin (règle de 20261103171100).
-- VERROU : create function / trigger, bref. Aucune donnée touchée. REJOUABLE : oui.
-- FICHE : docs/schalter/projekte-loeschen-nur-mit-nachtrag.md (client + serveur).
-- ROLLBACK ganz :
--   drop trigger if exists trg_18c_pd05_projekt_loeschen on public.app_state;
--   drop function if exists public.app_state_pd05_projekt_loeschen();
--   select public.dokumente_probe_wachen_angleichen();
-- =============================================================================

create or replace function public.app_state_pd05_projekt_loeschen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_alt   jsonb;
  v_neu   jsonb;
  v_nt    jsonb;
  v_weg   text;
begin
  if new.value is not distinct from old.value then return new; end if;
  if not coalesce((select c.value ->> 'projekte:loeschen-nur-mit-nachtrag' = 'an'
                     from public.app_config c where c.key = 'read_from'), false) then
    return new;                                   -- AUS : comme avant
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then return new; end if;   -- le service n'est pas jugé
  if public.hat_recht('schreiben.nachtrag') then return new; end if;
  begin
    v_alt := old.value::jsonb; v_neu := new.value::jsonb;
  exception when others then
    return new;
  end;
  if jsonb_typeof(v_alt) <> 'array' then return new; end if;
  if jsonb_typeof(v_neu) <> 'array' then v_neu := '[]'::jsonb; end if;
  begin
    select s.value::jsonb into v_nt from public.app_state s
     where s.key = replace(new.key, 'state:projekte', 'state:nachtraege');
  exception when others then
    v_nt := null;
  end;
  if v_nt is null or jsonb_typeof(v_nt) <> 'array' then return new; end if;
  select a.e ->> 'id' into v_weg
    from jsonb_array_elements(v_alt) a(e)
   where jsonb_typeof(a.e) = 'object' and coalesce(a.e ->> 'id', '') <> ''
     and not exists (select 1 from jsonb_array_elements(v_neu) n(e)
                      where jsonb_typeof(n.e) = 'object' and n.e ->> 'id' = a.e ->> 'id')
     and exists (select 1 from jsonb_array_elements(v_nt) t(e)
                  where jsonb_typeof(t.e) = 'object' and t.e ->> 'projektId' = a.e ->> 'id'
                    and coalesce(t.e ->> 'archiviert', 'false') <> 'true')
   limit 1;
  if v_weg is not null then
    raise exception 'projekt_loeschen_verweigert: Nur wer Nachträge einreichen darf, löscht ein Projekt mit Nachträgen (%)', v_weg
      using errcode = '42501', hint = 'projekte:loeschen-nur-mit-nachtrag';
  end if;
  return new;
end
$function$;
revoke all on function public.app_state_pd05_projekt_loeschen() from public, anon, authenticated;
comment on function public.app_state_pd05_projekt_loeschen() is
  'pd-05 (12.11.2026, décision du propriétaire) : sous read_from["projekte:loeschen-nur-mit-nachtrag"] = an, un profil sans schreiben.nachtrag ne retire pas de state:projekte un projet qui porte un avenant non archivé (42501). AUS = rien.';

drop trigger if exists trg_18c_pd05_projekt_loeschen on public.app_state;
create trigger trg_18c_pd05_projekt_loeschen
  before update on public.app_state
  for each row
  when (old.key in ('state:projekte', 'demo:state:projekte'))
  execute function public.app_state_pd05_projekt_loeschen();

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
