-- ============================================================
--  20261111418400 · BA-05 (M1.ba-05) · BLOQUANT TERRAIN R-01 (M2.audit-flotte)
--  « Fahrzeug löschen » d'un véhicule qui a des coûts.
--
--  Le client (fuhrpark/repository.js loeschen, choix F1-2 du 06.11 « l'argent
--  d'hier reste ») ARCHIVE le véhicule dans `fahrzeugeArchiv` et GARDE ses
--  versicherungen / kfzKosten / ereignisse chiffrés. La règle D5 R-F2
--  (20261031500200) ne connaissait que `fahrzeuge` : l'archivage ressortait
--  comme « Eintrag in versicherungen nennt ein Fahrzeug, das es nicht (mehr)
--  gibt » et rien ne s'écrivait.
--
--  Changement UNIQUE : pour R-F2, un véhicule ARCHIVÉ (`fahrzeugeArchiv`, de
--  part et d'autre : avant et après) est un véhicule qui existe. R-F1, R-V1,
--  R-V2, R-V3 recopiées mot pour mot. Aucun droit retiré, aucune lecture
--  réduite, pas de paie : pas d'interrupteur (la règle reste derrière le
--  schreib_zeile.fuhrpark existant). Rejouable (create or replace).
-- ============================================================
create or replace function public.d5_regeln_pruefen(p_key text, p_alt jsonb, p_neu jsonb)
returns text
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_treffer text;
  k text;
begin
  if p_neu is null or jsonb_typeof(p_neu) <> 'object' then return null; end if;
  if jsonb_typeof(p_alt) is distinct from 'object' then p_alt := '{}'::jsonb; end if;

  if p_key = 'state:fuhrpark' then
    -- R-F1 : je Kennzeichen nicht mehr Fahrzeuge als vorher (höchstens 1)
    with n as (select upper(btrim(e ->> 'kennzeichen')) kz, count(*) c
                 from jsonb_array_elements(public.als_array(p_neu -> 'fahrzeuge')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'kennzeichen', '')) <> '' group by 1),
         a as (select upper(btrim(e ->> 'kennzeichen')) kz, count(*) c
                 from jsonb_array_elements(public.als_array(p_alt -> 'fahrzeuge')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'kennzeichen', '')) <> '' group by 1)
    select n.kz into v_treffer from n left join a on a.kz = n.kz where n.c > greatest(1, coalesce(a.c, 0)) limit 1;
    if v_treffer is not null then return 'R-F1 : Kennzeichen bereits vergeben (' || v_treffer || ')'; end if;
    -- R-F2 : keine NEUEN Kinder ohne Fahrzeug
    -- BA-05 / R-01 : un véhicule archivé (fahrzeugeArchiv) existe encore pour ses enfants (F1-2, « l'argent d'hier reste »)
    with fz_n as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_neu -> 'fahrzeuge') || public.als_array(p_neu -> 'fahrzeugeArchiv')) e),
         fz_a as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_alt -> 'fahrzeuge') || public.als_array(p_alt -> 'fahrzeugeArchiv')) e),
         t(teil) as (values ('ereignisse'), ('kfzKosten'), ('versicherungen'), ('dokumente'), ('protokolle'), ('fahrzeugAnfragen')),
         wn as (select t.teil, e ->> 'id' id from t, jsonb_array_elements(public.als_array(p_neu -> t.teil)) e
                 where jsonb_typeof(e) = 'object' and coalesce(e ->> 'fahrzeugId', '') <> ''
                   and (t.teil <> 'fahrzeugAnfragen' or coalesce(e ->> 'status', '') = 'offen')
                   and not exists (select 1 from fz_n where fz_n.id = e ->> 'fahrzeugId')),
         wa as (select t.teil, e ->> 'id' id from t, jsonb_array_elements(public.als_array(p_alt -> t.teil)) e
                 where jsonb_typeof(e) = 'object' and coalesce(e ->> 'fahrzeugId', '') <> ''
                   and (t.teil <> 'fahrzeugAnfragen' or coalesce(e ->> 'status', '') = 'offen')
                   and not exists (select 1 from fz_a where fz_a.id = e ->> 'fahrzeugId'))
    select wn.teil into v_treffer from wn
     where not exists (select 1 from wa where wa.teil = wn.teil and wa.id is not distinct from wn.id) limit 1;
    if v_treffer is not null then return 'R-F2 : Eintrag in ' || v_treffer || ' nennt ein Fahrzeug, das es nicht (mehr) gibt'; end if;
    return null;
  end if;

  if p_key = 'state:verwaltung' then
    -- R-V1 : Typname eindeutig
    with n as (select lower(btrim(e ->> 'name')) nm, count(*) c, min(btrim(e ->> 'name')) roh
                 from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'name', '')) <> '' group by 1),
         a as (select lower(btrim(e ->> 'name')) nm, count(*) c
                 from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'name', '')) <> '' group by 1)
    select n.roh into v_treffer from n left join a on a.nm = n.nm where n.c > greatest(1, coalesce(a.c, 0)) limit 1;
    if v_treffer is not null then return 'R-V1 : Dokumenttyp-Name bereits vergeben (' || v_treffer || ')'; end if;
    -- R-V2 / R-V3 : neue Dokumente ohne (aktiven) Typ
    for k in select x from unnest(array['R-V2', 'R-V3']) x loop
      with tn as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')
                    || case when k = 'R-V3' then public.als_array(p_neu -> 'dokumentTypenPapierkorb') else '[]'::jsonb end) e),
           ta as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')
                    || case when k = 'R-V3' then public.als_array(p_alt -> 'dokumentTypenPapierkorb') else '[]'::jsonb end) e),
           wn as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) e
                   where jsonb_typeof(e) = 'object' and (k = 'R-V3' or coalesce(e ->> 'deletedAt', '') = '')
                     and not exists (select 1 from tn where tn.id = e ->> 'typId')),
           wa as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e
                   where jsonb_typeof(e) = 'object' and (k = 'R-V3' or coalesce(e ->> 'deletedAt', '') = '')
                     and not exists (select 1 from ta where ta.id = e ->> 'typId'))
      select coalesce(wn.id, '?') into v_treffer from wn
       where not exists (select 1 from wa where wa.id is not distinct from wn.id) limit 1;
      if v_treffer is not null then
        return k || case when k = 'R-V2' then ' : lebendes Dokument ohne aktiven Dokumenttyp'
                         else ' : Dokument ohne Dokumenttyp' end;
      end if;
    end loop;
    return null;
  end if;
  return null;
end;
$$;
revoke all on function public.d5_regeln_pruefen(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.d5_regeln_pruefen(text, jsonb, jsonb) to service_role;

