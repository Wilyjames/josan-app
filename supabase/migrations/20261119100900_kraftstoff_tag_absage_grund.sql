-- =============================================================================
-- 20261119100900 (attribué par M6, travail/NUMEROS.md, réservé 18.11 23:48Z ; ex-provisoire 20261119900000) — la DERNIÈRE du train 45
-- T45.2 · HF3.c — Tank-Anfrage : le REFUS D'UN JOUR porte son MOTIF.
-- Demande du propriétaire (16.11, 16:20Z), fiche travail/M3/fiches/44/HF3b.md
-- (« L'option n'est PAS faite — pour plus tard »).
-- SOUS INTERRUPTEUR AUS read_from["kraftstoff:tag_absage_grund_1119"] = "an"
--   (lu par public.app_state_schalter_an, 20261112418580). AUS (défaut, clé
--   absente ou autre valeur) : le déclencheur rend NEW tout de suite, rien ne
--   change. Le client lit la même clé (kraftstoff/tagAbsage.js tagAbsageAn).
-- =============================================================================
-- CONSTAT
--   Depuis le 09.11 (cs4n) le Kraftstoff-Manager n'accorde qu'une partie d'une
--   Tank-Anfrage multi-jours : `annehmen` écrit `fahrtenFreigegeben`
--   ([{schichtId, wege}], les jours ACCORDÉS). Le jour non accordé tombait en
--   silence : aucun champ ne le disait, aucun motif, et le Mitarbeiter ne lisait
--   que « Freigegeben für : … ».
--
-- LE CHAMP NEUF : state:fuelreq.anfragen[].fahrtenAbgesagt = [{schichtId, grund}],
--   un élément par jour DEMANDÉ (anfragen[].fahrten) et NON accordé.
--
-- LE SEUL CHEMIN D'ÉCRITURE : anfragen vit dans app_state, clé 'state:fuelreq',
--   écrite en blob entier par le CAS de la clé (umzug U5, 20261031190300 : la
--   part « anfragen » n'a pas de ligne KV). Toutes les portes aboutissent à
--   cette ligne — comme pour trg_12_fuelreq_rueckzahlung_genehmigt (432930).
--
-- LA RÈGLE (la même que le client, kraftstoff/tagAbsage.js tagAbsageFehler) :
--   jugée pour chaque Anfrage dont la DÉCISION change dans cette écriture :
--   elle entre dans un statut accordé (angenommen, ausgezahlt, beleg_erhalten,
--   abgeschlossen) depuis un autre statut ou depuis rien, ou ses
--   fahrtenFreigegeben / fahrtenAbgesagt changent. Une Anfrage d'avant, inchangée,
--   n'est jamais rejugée (une Freigabe partielle muette du 09.11 au jour de
--   l'allumage reste écrivable : passer à ausgezahlt ne la bloque pas).
--   Seule une Anfrage multi-jours avec liste d'accord (fahrten non vide,
--   fahrtenFreigegeben tableau) est jugée ; les autres passent.
--   ① un motif ne vise qu'un jour de l'Anfrage ;
--   ② jamais un jour accordé ;
--   ③ un jour au plus une fois ;
--   ④ un motif non vide (blancs retirés), de 300 signes au plus ;
--   ⑤ chaque jour demandé et non accordé a son motif ;
--   ⑥ des jours refusés sans Freigabe : refusé (le refus total, c'est
--      « Ablehnen » avec son Grund — la porte client fahrtenFreigabeFehler).
--
-- Refus : SQLSTATE 23514 (check_violation, comme trg_10/trg_12), le message que
--   le client dit aussi. Tous les écrivains : la règle porte sur la décision,
--   pas sur un rôle ; aucun droit, aucune donnée, aucune ligne de matrice
--   touchés. Fonction et déclencheur NOUVEAUX. 0 DELETE.
-- La valeur en place est lue dans la table et non dans OLD : l'upsert du client
--   (« insert … on conflict do update ») passe d'abord par BEFORE INSERT.
-- WHEN sur la clé : aucune autre clé ne paie ce déclencheur.
--
-- Banc : src/__tests__/t45-tank-tagesabsage/tag-absage-pglite.test.js (rouges
--   sans ce fichier sous AN ; AUS = tout passe ; donnée d'avant non rejugée ;
--   anon/authenticated sans EXECUTE sur la fonction).
-- Rejouable.
-- ROLLBACK :
--   drop trigger if exists trg_12_fuelreq_tag_absage on public.app_state;
--   drop function if exists public.kraftstoff_tag_absage_pruefen();
--   puis select public.dokumente_probe_wachen_angleichen();  (retire le jumeau probe_*)
-- =============================================================================

create or replace function public.kraftstoff_tag_absage_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  a jsonb; o jsonb; x jsonb;
  genehmigt constant text[] := array['angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen'];
  verlangt text[]; frei text[]; gesehen text[]; sid text; g text; n_frei int;
begin
  if not public.app_state_schalter_an('kraftstoff:tag_absage_grund_1119') then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' or jsonb_typeof(neu -> 'anfragen') is distinct from 'array' then return new; end if;
  begin
    select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null;
  end;

  for a in select e from jsonb_array_elements(neu -> 'anfragen') e where jsonb_typeof(e) = 'object' loop
    o := null;
    if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'anfragen') = 'array' then
      select e into o from jsonb_array_elements(alt -> 'anfragen') e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = a ->> 'id' limit 1;
    end if;
    -- la décision change-t-elle ici ?
    if o is not null
       and not (coalesce(a ->> 'status', '') = any (genehmigt) and not (coalesce(o ->> 'status', '') = any (genehmigt)))
       and (o -> 'fahrtenFreigegeben') is not distinct from (a -> 'fahrtenFreigegeben')
       and (o -> 'fahrtenAbgesagt') is not distinct from (a -> 'fahrtenAbgesagt') then
      continue;
    end if;

    -- ⑥ des jours refusés hors Freigabe
    if not (coalesce(a ->> 'status', '') = any (genehmigt)) then
      if jsonb_typeof(a -> 'fahrtenAbgesagt') = 'array' and jsonb_array_length(a -> 'fahrtenAbgesagt') > 0 then
        raise exception using errcode = 'check_violation',
          message = 'Abgesagte Tage nur mit einer Freigabe.', detail = coalesce(a ->> 'id', '?');
      end if;
      continue;
    end if;
    if jsonb_typeof(a -> 'fahrten') is distinct from 'array' or jsonb_array_length(a -> 'fahrten') = 0
       or jsonb_typeof(a -> 'fahrtenFreigegeben') is distinct from 'array' then
      continue;
    end if;

    select coalesce(array_agg(distinct btrim(f ->> 'schichtId')), '{}') into verlangt
      from jsonb_array_elements(a -> 'fahrten') f
     where jsonb_typeof(f) = 'object' and btrim(coalesce(f ->> 'schichtId', '')) <> '';
    select coalesce(array_agg(distinct btrim(f ->> 'schichtId')), '{}'), count(*) into frei, n_frei
      from jsonb_array_elements(a -> 'fahrtenFreigegeben') f
     where jsonb_typeof(f) = 'object' and btrim(coalesce(f ->> 'schichtId', '')) <> '';

    gesehen := '{}';
    if a -> 'fahrtenAbgesagt' is not null and jsonb_typeof(a -> 'fahrtenAbgesagt') <> 'null' then
      if jsonb_typeof(a -> 'fahrtenAbgesagt') <> 'array' then
        raise exception using errcode = 'check_violation',
          message = 'Abgesagte Tage: ungültige Angabe.', detail = coalesce(a ->> 'id', '?');
      end if;
      for x in select e from jsonb_array_elements(a -> 'fahrtenAbgesagt') e loop
        sid := case when jsonb_typeof(x) = 'object' then btrim(coalesce(x ->> 'schichtId', '')) else '' end;
        if sid = '' or not (sid = any (verlangt)) then          -- ①
          raise exception using errcode = 'check_violation',
            message = 'Abgesagter Tag gehört nicht zu dieser Anfrage.', detail = coalesce(a ->> 'id', '?') || ' → ' || sid;
        end if;
        if sid = any (frei) then                                 -- ②
          raise exception using errcode = 'check_violation',
            message = 'Ein freigegebener Tag kann nicht abgesagt sein.', detail = coalesce(a ->> 'id', '?') || ' → ' || sid;
        end if;
        if sid = any (gesehen) then                              -- ③
          raise exception using errcode = 'check_violation',
            message = 'Abgesagte Tage: jeder Tag nur einmal.', detail = coalesce(a ->> 'id', '?') || ' → ' || sid;
        end if;
        gesehen := gesehen || sid;
        g := btrim(coalesce(case when jsonb_typeof(x -> 'grund') = 'string' then x ->> 'grund' end, ''));
        if g = '' then                                           -- ④
          raise exception using errcode = 'check_violation',
            message = 'Abgesagter Tag ohne Grund.', detail = coalesce(a ->> 'id', '?') || ' → ' || sid;
        end if;
        if char_length(g) > 300 then
          raise exception using errcode = 'check_violation',
            message = 'Grund zu lang (höchstens 300 Zeichen).', detail = coalesce(a ->> 'id', '?') || ' → ' || sid;
        end if;
      end loop;
    end if;
    -- ⑤ chaque jour demandé et non accordé a son motif
    if exists (select 1 from unnest(verlangt) v where not (v = any (frei)) and not (v = any (gesehen))) then
      raise exception using errcode = 'check_violation',
        message = 'Abgesagter Tag ohne Grund.', detail = coalesce(a ->> 'id', '?');
    end if;
  end loop;
  return new;
end
$$;

-- fonction trigger fermée (invariant db-test A01, comme les autres triggers W4).
revoke all on function public.kraftstoff_tag_absage_pruefen() from public, anon, authenticated;

comment on function public.kraftstoff_tag_absage_pruefen() is
  'T45.2 (HF3.c), sous read_from[kraftstoff:tag_absage_grund_1119]=an : une Anfrage multi-jours accordée en partie porte fahrtenAbgesagt, un motif non vide (≤ 300) par jour demandé et non accordé ; pas de motif sur un jour accordé ou étranger, pas de doublon, pas de jours refusés sans Freigabe. Juge seulement les décisions qui changent. Le client tient la même règle (kraftstoff/tagAbsage.js tagAbsageFehler).';

drop trigger if exists trg_12_fuelreq_tag_absage on public.app_state;
create trigger trg_12_fuelreq_tag_absage
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_tag_absage_pruefen();

-- La sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state (jumeau probe_trg_12_fuelreq_*),
-- comme 20261113432930.
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
