-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 — AUDIT-1111 Lohn L23 (MAJEURE, lohn.md:44) :
-- « AZK Vormonat (h) » (NachweisTab.jsx:137-177) écrit state:nachweis dans un
-- mois de paie CLOS, sans garde ni client ni serveur (les trois autres portes
-- AZK refusent : azk.js#korrigieren, azkEinstellungen.js#setzen/#entscheiden).
-- DERRIÈRE L'INTERRUPTEUR read_from["lohn.monat_geschlossen_serveur"] = "ein",
-- STANDARD AUS (= mot pour mot aujourd'hui : la garde rend `new` d'entrée).
-- =============================================================================
-- MOIS CLOS : la même source que la retenue (L-D6, 20261107152900) et le
-- logement (20261111421600) : public.lohnmonat_geschlossen(monat, préfixe) —
-- state:monatsabschluss[monat].status = geschlossen, ou la ligne
-- monatsabschluesse (kanal baustelle). Aucune seconde vérité.
--
-- LE MAGASIN (client, NachweisTab.jsx:28, nachweis.js:761 azkMerkKey) :
--   { "<maId>|<JJJJ-MM>": { azkVormonat, autor, datum, grund },
--     "<maId>|buero|<JJJJ-MM>": { … } }
--   le mois touché = les 7 derniers caractères de la clé (après le dernier « | »).
--   Le compte Büro de l'AZK suit la clôture de la PAIE, comme azk.js#monatZu
--   (abschlussRepository.istGeschlossen, sans distinction de Bereich).
--
-- RÈGLE (interrupteur EIN, session d'un compte : claims présents, rôle ≠
-- service_role) : une clé de state:nachweis (ou demo:state:nachweis, jugée par
-- demo:state:monatsabschluss) dont le mois est clos ne naît pas, ne disparaît
-- pas, ne change pas de valeur. Refus : SQLSTATE 42501,
--   « Monat JJJJ-MM ist abgeschlossen — zuerst den Monat wieder öffnen »
-- (mot pour mot le refus de trg_17_lohndroits_lohnabzug_monat).
-- Les clés des mois ouverts, et les clés inchangées d'un mois clos, passent :
-- l'écran réécrit la carte ENTIÈRE (sSet), seule la différence est jugée.
--
-- QUI ÉCRIT LÉGITIMEMENT DANS UN MOIS CLOS : personne par l'app (même règle que
-- les trois autres portes AZK). Chemin prévu : rouvrir le mois (Abschluss),
-- écrire, refermer — le mois rouvert passe. Le serveur sans claims (migrations,
-- cron) et service_role passent toujours.
--
-- RECHTE : AUS ne change rien. EIN retire aux écrivains de state:nachweis
-- (app_state_schreibmatrix, domaine lohn) le geste « AZK Vormonat » sur un mois
-- clos — que l'app fait aujourd'hui sans garde (faute client L23, rapportée).
-- SPERRE : create trigger = SHARE ROW EXCLUSIVE bref sur app_state. Aucune donnée.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- FICHE : docs/schalter/lohn-monat-geschlossen-serveur.md
-- BANC  : src/__tests__/zero-mois-clos-1111/mois-clos-serveur-pglite.test.js
-- ROLLBACK : drop trigger if exists trg_17_lohn_monat_nachweis on public.app_state ;
--   select public.dokumente_probe_wachen_angleichen() ;
--   drop function if exists public.lohn_monat_nachweis_garde() ;
--   (après 20261111429820 seulement) drop function if exists public.lohn_monat_geschlossen_serveur_an().
-- =============================================================================

create or replace function public.lohn_monat_geschlossen_serveur_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn.monat_geschlossen_serveur' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_monat_geschlossen_serveur_an() from public, anon;
grant execute on function public.lohn_monat_geschlossen_serveur_an() to authenticated, service_role;
comment on function public.lohn_monat_geschlossen_serveur_an() is
  'M2 20261111429810 : interrupteur read_from["lohn.monat_geschlossen_serveur"] = "ein" (AUS par défaut) des gardes serveur du mois de paie clos (nachweis, azkkorrektur, azkeinstellungen, buero, lohnsonderfall).';

create or replace function public.lohn_monat_nachweis_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_monat  text;
  r        record;
begin
  if not public.lohn_monat_geschlossen_serveur_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:nachweis' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if coalesce(jsonb_typeof(v_neu), '') <> 'object' then v_neu := '{}'::jsonb; end if;
  if coalesce(jsonb_typeof(v_alt), '') <> 'object' then v_alt := '{}'::jsonb; end if;
  for r in
    select coalesce(a.key, n.key) k
      from jsonb_each(v_alt) a full join jsonb_each(v_neu) n on a.key = n.key
     where a.value is distinct from n.value
  loop
    v_monat := substring(r.k from '\|([0-9]{4}-[0-9]{2})$');
    if public.lohnmonat_geschlossen(v_monat, v_vor) then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
        using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_monat_nachweis_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohn_monat_nachweis on public.app_state;
create trigger trg_17_lohn_monat_nachweis
  before insert or update on public.app_state
  for each row when (new.key in ('state:nachweis', 'demo:state:nachweis'))
  execute function public.lohn_monat_nachweis_garde();

-- Sonde : chaque garde BEFORE INSERT/UPDATE d'app_state a son jumeau sur
-- dokumente_wache_probe (même motif que 20261111421600).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
