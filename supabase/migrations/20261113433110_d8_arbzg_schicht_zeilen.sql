-- =============================================================================
-- 20261113433110 · D8 (A.mig, 14.11.2026) — ArbZG serveur RELU sur schicht_zeilen.gemeldet_mitarbeiter_id,
-- SOUS SON PROPRE interrupteur read_from["d8:arbzg_zeilen"] = "an" (AUS = aujourd'hui).
-- =============================================================================
-- DÉCISION (propriétaire, M4 …cxft 04:00Z, point 4) : colonne « affecté » = schicht_zeilen.gemeldet_mitarbeiter_id ;
--   MAIS l'ArbZG reste désactivé : planung:arbzg_streng reste « aus », personne ne l'allume ;
--   relecture de l'ArbZG serveur sur cette colonne, sous son propre interrupteur AUS.
-- CONSTAT (D8-ETAPE1.md ⚠1) : arbzg_tag_befund et arbzg_schicht_tor ne lisent que zuweisungen (0 ligne en prod) :
--   même sous planung:arbzg_streng = an, le contrôle « plafond du jour / repos 11 h » ne voit aucune Schicht.
-- DEUX VERROUS pour un refus : planung:arbzg_streng = an (aus, décision propriétaire) ET d8:arbzg_zeilen = an.
--   Tant que planung:arbzg_streng est aus, d8:arbzg_zeilen ne change RIEN (les portes rendent null avant toute lecture).
-- CE QUE CE FICHIER POSE (rejouable ; aucune ligne touchée ; aucun droit retiré) :
--   ① public.d8_arbzg_zeilen() : vrai si read_from["d8:arbzg_zeilen"] = "an". REVOKE public, anon, authenticated.
--   ② arbzg_tag_befund(uuid, date) — corps de départ = dernière définition prod 20261113432660
--      (md5(prosrc sans chr(13)) f70b6369be52ddfb0ed50b09d3636237) : la liste des Schichten du MA (CTE s) =
--      zuweisungen (inchangé, sauf sous d8:ohne_zuweisungen = an, comme 433070)
--      ∪ sous d8:arbzg_zeilen = an : les Schichten où schicht_zeilen.gemeldet_mitarbeiter_id = le MA (mêmes filtres de Schicht).
--      Le calcul (plafond, pauses, repos) est INCHANGÉ.
--   ③ arbzg_schicht_tor (schichten, constraint trigger) — corps de départ prod 20261112402110
--      (md5 c911ca363d70857f5a581489e45ae073) : les MA à juger = zuweisungen (sauf ohne = an)
--      ∪ sous d8:arbzg_zeilen = an : les gemeldet_mitarbeiter_id des lignes de la Schicht.
--   ④ NEUF : public.arbzg_zeile_tor() + constraint trigger arbzg_zeile_tor sur schicht_zeilen
--      (AFTER INSERT OR UPDATE OF schicht_id, gemeldet_mitarbeiter_id, DEFERRABLE INITIALLY DEFERRED,
--       WHEN arbzg_tor_faellig() — même porte que arbzg_zuweisung_tor : ni josan.intern, ni déclencheur, ni service_role) :
--      rend null sauf si planung:arbzg_streng = an ET d8:arbzg_zeilen = an ; alors arbzg_tag_pruefen(gemeldet, datum).
--      Fonction exécutable par personne (REVOKE public, anon, authenticated, service_role).
-- LIMITE CONNUE (comme aujourd'hui pour zuweisungen) : une écriture sous josan.intern = on (miroir KV du plan) n'est pas jugée.
-- AUS (clés absentes) : comportement d'aujourd'hui, ligne pour ligne.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'd8:arbzg_zeilen' where key = 'read_from';
--   complet : drop trigger if exists arbzg_zeile_tor on public.schicht_zeilen; drop function if exists public.arbzg_zeile_tor();
--             rejouer les corps de 20261113432660 (arbzg_tag_befund) et 20261112402110 (arbzg_schicht_tor) ;
--             drop function if exists public.d8_arbzg_zeilen();
-- Banc : src/__tests__/d8-1114/d8-arbzg-zeilen-pglite.test.js.
-- =============================================================================

-- ① l'interrupteur ---------------------------------------------------------------
create or replace function public.d8_arbzg_zeilen()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'd8:arbzg_zeilen' = 'an' from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.d8_arbzg_zeilen() from public, anon, authenticated;
comment on function public.d8_arbzg_zeilen() is
  'D8 (14.11.2026) : vrai si read_from["d8:arbzg_zeilen"] = "an" — l''ArbZG serveur lit aussi schicht_zeilen.gemeldet_mitarbeiter_id. Sans effet tant que planung:arbzg_streng est aus. AUS = aujourd''hui.';

-- garde d'ordre : d8_ohne_zuweisungen() vient de 433070
do $do$
begin
  if to_regprocedure('public.d8_ohne_zuweisungen()') is null then
    raise exception '433110 : 20261113433070 (d8_ohne_zuweisungen) doit être posée avant' using errcode = 'P0001';
  end if;
end
$do$;

-- ② arbzg_tag_befund -----------------------------------------------------------------
create or replace function public.arbzg_tag_befund(p_ma uuid, p_datum date)
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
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
       and not public.d8_ohne_zuweisungen()
    union
    -- D8 433110 : sous d8:arbzg_zeilen = an, la ligne de plan (gemeldet) compte aussi.
    select sc.id, sc.datum,
           (sc.datum + sc.von) as beginn,
           (sc.datum + sc.bis + case when sc.bis <= sc.von then interval '1 day' else interval '0' end) as ende
      from public.schicht_zeilen sz
      join public.schichten sc on sc.id = sz.schicht_id
     where sz.gemeldet_mitarbeiter_id = p_ma
       and sc.von is not null and sc.bis is not null
       and sc.status in ('geplant', 'bestaetigt', 'abgeschlossen')
       and sc.datum between p_datum - 2 and p_datum + 2
       and public.d8_arbzg_zeilen()
  ), m as (
    select s.*, extract(epoch from (ende - beginn)) / 60 as brutto from s
  ), f as (
    select m.*, lag(m.ende) over (order by m.beginn, m.id) as vorher_ende,
                lag(m.datum) over (order by m.beginn, m.id) as vorher_datum
      from m
  )
  select array_remove(array[
    case when (select coalesce(sum(case when brutto >= 600 then brutto - 60
                                         when brutto > 540 then brutto - 45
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
$function$;

-- ③ arbzg_schicht_tor ----------------------------------------------------------------
create or replace function public.arbzg_schicht_tor()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare z record;
begin
  if not public.arbzg_streng_an() then return null; end if;
  for z in
    select mitarbeiter_id from public.zuweisungen where schicht_id = new.id and not public.d8_ohne_zuweisungen()
    union
    -- D8 433110 : sous d8:arbzg_zeilen = an, les MA inscrits (gemeldet) sur la Schicht sont jugés aussi.
    select gemeldet_mitarbeiter_id from public.schicht_zeilen
     where schicht_id = new.id and gemeldet_mitarbeiter_id is not null and public.d8_arbzg_zeilen()
  loop
    perform public.arbzg_tag_pruefen(z.mitarbeiter_id, new.datum);
  end loop;
  return null;
end $function$;

-- ④ arbzg_zeile_tor (NEUF) ------------------------------------------------------------
create or replace function public.arbzg_zeile_tor()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
begin
  if not public.arbzg_streng_an() or not public.d8_arbzg_zeilen() then return null; end if;
  if new.gemeldet_mitarbeiter_id is null then return null; end if;
  perform public.arbzg_tag_pruefen(new.gemeldet_mitarbeiter_id, (select sc.datum from public.schichten sc where sc.id = new.schicht_id));
  return null;
end $function$;
revoke all on function public.arbzg_zeile_tor() from public, anon, authenticated, service_role;
comment on function public.arbzg_zeile_tor() is
  'D8 433110 (14.11.2026) : ArbZG sur schicht_zeilen.gemeldet_mitarbeiter_id ; n''agit que sous planung:arbzg_streng = an ET d8:arbzg_zeilen = an.';

drop trigger if exists arbzg_zeile_tor on public.schicht_zeilen;
create constraint trigger arbzg_zeile_tor
  after insert or update of schicht_id, gemeldet_mitarbeiter_id on public.schicht_zeilen
  deferrable initially deferred
  for each row when (public.arbzg_tor_faellig())
  execute function public.arbzg_zeile_tor();
