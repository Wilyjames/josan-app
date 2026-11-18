-- =============================================================================
-- LOHN 18.11.2026 — ticket M3 (a), train suivant : le MOIS CLOS FERMÉ AU SERVEUR pour les absences (state:antraege).
-- =============================================================================
-- CAUSE (harnais d'écran 7d8db9f44d, E4 --mit-grund) : la garde de mois clos des Anträge n'existe qu'à l'ÉCRAN
--  (abwesenheitMonatsWache, App.jsx:13408 ; zeitbefund/repository.js) ; elle demande « Korrektur mit Grund » et,
--  le motif donné, l'Administrator CONFIRME une Krankmeldung d'octobre clos : state:antraege s'écrit, aucune
--  garde serveur ne la juge (la même famille que state:conf2 / state:durchfuehrung, 20261118140000).
-- DÉCISION M3 (via M6 17:30Z) : une absence d'un mois clos passe par la RÉOUVERTURE du mois, comme conf2.
-- WAS : déclencheur BEFORE INSERT OR UPDATE trg_19z_lohn_monat_antraege (tire APRÈS toutes les gardes existantes de
--  la clé : un refus d'aujourd'hui — Listen-Wache, c15_e21… — garde son code) sur public.app_state (state:antraege et
--  demo:state:antraege), fonction lohn_monat_antraege_garde(). Sessions de COMPTE seulement (claims, rôle ≠
--  service_role). Seule la DIFFÉRENCE est jugée : les Anträge sont appariés par id (ancienne et nouvelle valeur).
--  Un Antrag COMPTE pour la paie s'il est d'un type d'absence (urlaub, krank) ET « genehmigt » avant OU après
--  l'écriture ; il est jugé quand son état de paie change : status, von, bis ou typ (approbation, storno,
--  retrait, dates déplacées, suppression). Tous les jours de l'ancienne ET de la nouvelle période (von..bis)
--  sont lus ; un mois clos (lohnmonat_geschlossen) parmi eux → 42501 « Monat <m> ist abgeschlossen — zuerst
--  den Monat wieder öffnen » (le texte de l'écran et de 140000).
--  PAS jugés : une demande déposée ou refusée sans avoir été genehmigt, un commentaire, un fichier, une réécriture
--  identique, un autre type (gespraech, sonstige, tausch…), une date illisible.
-- INTERRUPTEUR NEUF : app_config.read_from["lohn:monat_zu_antraege_1118"] = "an" ; absent / autre = AUS = aujourd'hui,
--  au caractère près (la fonction rend `new` avant toute lecture).
-- AUCUN DELETE, aucune donnée touchée, aucun droit retiré par la seule pose. REJOUABLE. Sonde réalignée (jumeau probe_*).
-- ROLLBACK : drop trigger if exists trg_19z_lohn_monat_antraege on public.app_state ;
--            drop function if exists public.lohn_monat_antraege_garde(), public.lohn_monat_zu_antraege_an() ;
--            puis dokumente_probe_wachen_angleichen().
-- Banc : src/__tests__/lohn-1118/monat-zu-antraege-pglite.test.js
-- =============================================================================

create or replace function public.lohn_monat_zu_antraege_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:monat_zu_antraege_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_monat_zu_antraege_an() from public, anon;
grant execute on function public.lohn_monat_zu_antraege_an() to authenticated, service_role;
comment on function public.lohn_monat_zu_antraege_an() is
  'LOHN 20261118160000 : interrupteur read_from["lohn:monat_zu_antraege_1118"] = "an" (AUS par défaut) de la garde de mois clos sur state:antraege.';

create or replace function public.lohn_monat_antraege_garde()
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
  a        record;
begin
  if not public.lohn_monat_zu_antraege_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select x.value::jsonb from public.app_state x where x.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if coalesce(jsonb_typeof(v_neu), '') <> 'array' then v_neu := '[]'::jsonb; end if;
  if coalesce(jsonb_typeof(v_alt), '') <> 'array' then v_alt := '[]'::jsonb; end if;
  for a in
    with alt as (select e ->> 'id' id, e from jsonb_array_elements(v_alt) e
                  where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''),
         neu as (select e ->> 'id' id, e from jsonb_array_elements(v_neu) e
                  where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '')
    select alt.e ae, neu.e ne
      from alt full join neu on alt.id = neu.id
     where (coalesce(alt.e ->> 'status', '') = 'genehmigt' and alt.e ->> 'typ' in ('urlaub', 'krank'))
        or (coalesce(neu.e ->> 'status', '') = 'genehmigt' and neu.e ->> 'typ' in ('urlaub', 'krank'))
  loop
    continue when (a.ae ->> 'status', a.ae ->> 'von', a.ae ->> 'bis', a.ae ->> 'typ')
                  is not distinct from (a.ne ->> 'status', a.ne ->> 'von', a.ne ->> 'bis', a.ne ->> 'typ');
    for v_monat in
      select distinct to_char(m, 'YYYY-MM')
        from (values (a.ae), (a.ne)) p(e)
        cross join lateral (select left(p.e ->> 'von', 10) v, left(coalesce(nullif(p.e ->> 'bis', ''), p.e ->> 'von'), 10) b) d
        cross join lateral generate_series(date_trunc('month', d.v::date), date_trunc('month', greatest(d.b::date, d.v::date)), interval '1 month') m
       where p.e is not null
         and d.v ~ '^\d{4}-\d{2}-\d{2}$' and d.b ~ '^\d{4}-\d{2}-\d{2}$'
         and d.v::date > date '2000-01-01' and greatest(d.b::date, d.v::date) - d.v::date < 3700
       order by 1
    loop
      if public.lohnmonat_geschlossen(v_monat, v_vor) then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
          using errcode = '42501';
      end if;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_monat_antraege_garde() from public, anon, authenticated;

drop trigger if exists trg_19z_lohn_monat_antraege on public.app_state;
create trigger trg_19z_lohn_monat_antraege
  before insert or update on public.app_state
  for each row when (new.key in ('state:antraege', 'demo:state:antraege'))
  execute function public.lohn_monat_antraege_garde();

do $angleichen$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$angleichen$;
