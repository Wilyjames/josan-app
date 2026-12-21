-- =============================================================================
-- A2-PLAN (13.11.2026, train 37) — LE JUGE ArbZG DU SERVEUR LIT COMME LE CLIENT.
-- Audit 1113 lot plan (docs/AUDIT-1113/plan.md), FAUTE-A2-plan-02 et -04.
-- Numéro et OUI de principe : A.mig (bus 20261113T034959Z-A_mig-M2_a2-plan-ad39).
--
-- AVANT (20261112402110, non réécrit) : arbzg_tag_befund comptait la durée BRUTE
--  (ende - beginn) et tout intervalle entre deux services comme un repos.
--  Le client (src/lib/arbzg.js, regel « porte ») compte autrement → l'écran
--  disait oui, la base refusait.
-- APRÈS : la MÊME règle des deux côtés (arbzg.js `arbzgArbeitsMinuten`) :
--  ① minutes d'un service = brut moins la pause légale minimale
--     (plus de 360 min : 30 ; plus de 540 min : 45) ;
--  ② deux services qui commencent le MÊME jour sans se chevaucher = une journée
--     coupée : l'intervalle n'est pas un repos (le plafond juge le total du jour).
--     Un chevauchement reste un repos de zéro.
--  ③ FAUTE-A2-sql-02 (M2.a2-sql, portée ici sur son accord) : une Zuweisung
--     « abgelehnt » ne compte plus ; et le déclencheur des Zuweisungen juge aussi
--     un changement de STATUT (abgelehnt → offen remet la personne au plan).
-- Rien d'autre pour la fonction : même signature, SECURITY DEFINER, search_path, mêmes droits
--  (revoke public, anon, authenticated reposé à l'identique). Aucune table, aucun
--  helper neuf. Le déclencheur arbzg_zuweisung_tor est recréé dans la forme de
--  20261112402180 (WHEN arbzg_tor_faellig()), plus la colonne `status` dans `update of` ;
--  arbzg_schicht_tor n'est pas touché. Les déclencheurs (arbzg_zuweisung_tor, arbzg_schicht_tor) ne
--  jugent rien tant que read_from["planung:arbzg_streng"] n'est pas « an » (AUS).
-- ROLLBACK : rejouer la définition de 20261112402110 l.57-86 (create or replace)
--  et le déclencheur arbzg_zuweisung_tor de 20261112402180 l.84-89.
-- Rejouable : create or replace.
-- Banc : src/__tests__/audit-a2-plan-1113/arbzg-client-serveur-pglite.rouge.test.js
-- =============================================================================

create or replace function public.arbzg_tag_befund(p_ma uuid, p_datum date)
returns text[]
language sql stable security definer
set search_path = public, pg_temp
as $$
  with s as (
    select distinct sc.id, sc.datum,
           (sc.datum + sc.von) as beginn,
           (sc.datum + sc.bis + case when sc.bis <= sc.von then interval '1 day' else interval '0' end) as ende
      from public.zuweisungen z
      join public.schichten sc on sc.id = z.schicht_id
     where z.mitarbeiter_id = p_ma
       and z.status <> 'abgelehnt'
       and sc.von is not null and sc.bis is not null
       and sc.status in ('geplant', 'bestaetigt', 'abgeschlossen')
       and sc.datum between p_datum - 2 and p_datum + 2
  ), m as (
    select s.*, extract(epoch from (ende - beginn)) / 60 as brutto from s
  ), f as (
    select m.*, lag(m.ende) over (order by m.beginn, m.id) as vorher_ende,
                lag(m.datum) over (order by m.beginn, m.id) as vorher_datum
      from m
  )
  select array_remove(array[
    case when (select coalesce(sum(case when brutto > 540 then brutto - 45
                                         when brutto > 360 then brutto - 30
                                         else brutto end), 0) from m where datum = p_datum) > 600
         then 'tag_plafond' end,
    case when exists (select 1 from f
                       where f.vorher_ende is not null
                         and (f.datum = p_datum or f.vorher_datum = p_datum)
                         and not (f.vorher_datum = f.datum and f.beginn >= f.vorher_ende)
                         and extract(epoch from (f.beginn - f.vorher_ende)) / 60 < 660)
         then 'ruhe' end
  ], null);
$$;
revoke all on function public.arbzg_tag_befund(uuid, date) from public, anon, authenticated;

-- Le déclencheur garde EXACTEMENT la forme de 20261112402180 (train 35, en prod),
-- clause WHEN (arbzg_tor_faellig()) comprise ; seule la colonne `status` s'ajoute.
-- Sans 402110 / 402180 (base qui ne les a pas encore jouées) : rien n'est reposé.
do $do$
begin
  if to_regprocedure('public.arbzg_zuweisung_tor()') is null or to_regprocedure('public.arbzg_tor_faellig()') is null then return; end if;
  execute $t$ drop trigger if exists arbzg_zuweisung_tor on public.zuweisungen $t$;
  execute $t$ create constraint trigger arbzg_zuweisung_tor
    after insert or update of schicht_id, mitarbeiter_id, status on public.zuweisungen
    deferrable initially deferred
    for each row
    when (public.arbzg_tor_faellig())
    execute function public.arbzg_zuweisung_tor() $t$;
end
$do$;
