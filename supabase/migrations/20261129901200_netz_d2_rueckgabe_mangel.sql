-- =============================================================================
-- 20261129901200 · NETZ D2 — RÜCKGABE MIT MANGEL : la source serveur de S62 (« Rückgabe-Protokoll mit Mangel », que le
-- serveur ne peut pas juger sur la Glocke fz_protokoll : elle ne dit pas s'il y a un Mangel). BROUILLON M9 — POSÉ PAR M3
-- SEULEMENT, après son GO. Proposé pendant l'attente de la réponse de M3 (bus w7a9) : rien n'est posé sans lui.
--
-- CE QUE CE FICHIER FAIT : il REDÉFINIT tagesbericht_netz_ereignisse_fuhrpark() (corps de 20261129900800, à poser AVANT)
-- et y ajoute UN cas, sous une clé propre AUS :
--   fuhrpark:rueckgabe_mangel   un Rückgabe-Protokoll (state:fuhrpark, protokolle[], art « rueckgabe ») non révoqué
--                               (widerrufen ≠ true), saisi dans les 30 derniers jours (ts, jour en texte ISO), dont le
--                               champ Mängel est REMPLI — « keine », « kein Mangel », « nein », « ok », « - » comptent pour
--                               vide ; véhicule présent ; objet = id du protocole.
-- Du champ Mängel, la fonction ne garde qu'un BOOLÉEN (rempli ou non) : le texte ne sort JAMAIS. Ni Kennzeichen, ni
-- conducteur (maId, maName, wer), ni km, ni signature, ni photo.
-- Lien qui le lit (drahtVorschlaege.js) : S97 → Ablauf « fahrzeug_schaden », stufe 1, NACH_D1 : sans la décision de M3
-- (ja, stufe 1), il reste « offen » et ne produit RIEN. La fonction edge doit être REDÉPLOYÉE pour lire S97 (elle embarque
-- drahtVorschlaege.js ; LAUF_VERSION 2026-11-29.3). Les autres cas de 900800 sont repris À L'OCTET.
--
-- CLÉS (absentes = AUS, à l'octet ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["tagesbericht:netz_rueckgabe_mangel"].
-- Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel.
-- Rejouable ; aucune donnée touchée ; aucun DELETE ; aucune table neuve ; aucun droit neuf (mêmes revoke/grant).
-- Inverse : supabase/rollback/20261129901200_netz_d2_rueckgabe_mangel_inverse.sql (le corps de 900800, à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-d2-mangel-pglite.test.js.
-- =============================================================================

do $d2m$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_fuhrpark()') is null then
    raise exception '20261129901200 : 20261129900800 (fuhrpark, [0-9]) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2m$;

create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_fp jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') <> 'an'
     and coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') <> 'an'
     and coalesce(v_rf ->> 'tagesbericht:netz_rueckgabe_mangel', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_fp := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:fuhrpark'), ''), '{}')::jsonb;
  exception when others then
    v_fp := '{}'::jsonb;
  end;
  if jsonb_typeof(v_fp) is distinct from 'object' then return '[]'::jsonb; end if;

  with fz as (   -- véhicules présents : id, statut et (HU/TÜV) le jour d'échéance seulement
    select f.v ->> 'id' id, coalesce(f.v ->> 'status', '') status,
           case when left(coalesce(f.v ->> 'tuevBis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(f.v ->> 'tuevBis', 10) end tuev
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), er as (     -- Ereignisse : id, type, véhicule, jour
    select e.v ->> 'id' id, e.v ->> 'typ' typ, e.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(e.v ->> 'datum', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(e.v ->> 'datum', 10) end tag
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) e(v)
     where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), vs as (     -- polices : id, véhicule, statut, fin
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, coalesce(nullif(p.v ->> 'status', ''), 'aktiv') status,
           case when left(coalesce(p.v ->> 'bis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(p.v ->> 'bis', 10) end bis
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'versicherungen') = 'array' then v_fp -> 'versicherungen' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), pk as (     -- Rückgabe-Protokolle (20261129901200) : id, véhicule, jour ; du champ Mängel, SEULEMENT « rempli ou non »
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(p.v ->> 'ts', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(p.v ->> 'ts', 10) end tag,
           lower(btrim(regexp_replace(coalesce(p.v ->> 'maengel', ''), '[[:space:][:punct:]]+', ' ', 'g')))
             not in ('', 'keine', 'kein', 'keiner', 'keine maengel', 'keine mängel', 'kein mangel', 'nein', 'ok', 'none', 'n a', 'na', '0') mangel
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'protokolle') = 'array' then v_fp -> 'protokolle' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
       and p.v ->> 'art' = 'rueckgabe' and coalesce(p.v ->> 'widerrufen', 'false') <> 'true'
  ), fakten as (
    select 'fuhrpark:wartung_faellig' typ, er.id objekt
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') = 'an'
       and er.typ = 'wartung' and fz.status <> 'stillgelegt' and er.tag is not null
       and er.tag > to_char(v_heute, 'YYYY-MM-DD') and er.tag <= to_char(v_heute + 30, 'YYYY-MM-DD')
    union
    select 'fuhrpark:versicherung_faellig', vs.id
      from vs join fz on fz.id = vs.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') = 'an'
       and vs.status = 'aktiv' and vs.bis is not null
       and vs.bis <= to_char(v_heute + 60, 'YYYY-MM-DD') and vs.bis >= to_char(v_heute - 30, 'YYYY-MM-DD')
       and not exists (select 1 from vs w where w.fz_id = vs.fz_id and w.id <> vs.id and w.status = 'aktiv'
                                             and w.bis is not null and w.bis > vs.bis)
    union
    select 'fuhrpark:bussgeld', er.id
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') = 'an'
       and er.typ = 'bussgeld' and er.tag is not null
       and er.tag <= to_char(v_heute, 'YYYY-MM-DD') and er.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- HU/TÜV (20261129900200) : échéance dans les 30 jours, ou dépassée depuis 30 jours au plus ; objet = id du véhicule
    -- et jour d'échéance (« <id>.<AAAAMMJJ> ») : un nouveau cycle HU est un nouvel Anlass, proposé une fois.
    select 'fuhrpark:tuev_faellig', fz.id || '.' || replace(fz.tuev, '-', '')
      from fz
     where coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') = 'an'
       and fz.status <> 'stillgelegt' and fz.tuev is not null and length(fz.id) <= 71
       and fz.tuev <= to_char(v_heute + 30, 'YYYY-MM-DD') and fz.tuev >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- Rückgabe mit Mangel (20261129901200) : restitution non révoquée, des 30 derniers jours, Mängel rempli ; objet = id du protocole
    select 'fuhrpark:rueckgabe_mangel', pk.id
      from pk join fz on fz.id = pk.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_rueckgabe_mangel', '') = 'an'
       and pk.mangel and pk.tag is not null
       and pk.tag <= to_char(v_heute, 'YYYY-MM-DD') and pk.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuhrpark() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuhrpark() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuhrpark() is
  'Netz D2 (Fuhrpark): Fakten Wartung / Versicherung / Bußgeld / HU-TÜV / Rückgabe mit Mangel als { typ, objekt } (nur Typ und Objekt-Id). Jeder Schalter read_from tagesbericht:netz_* fehlt = AUS.';
