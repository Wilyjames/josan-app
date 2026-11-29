-- =============================================================================
-- 20261129900200 · NETZ D2 — HU/TÜV (PROCHAIN STEP de M3, bus t26p, 29.11 : « un groupe D2 HU/TÜV, avec une clé
-- propre (tagesbericht:netz_tuev), AUS »). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- CE QUE CE FICHIER FAIT : il REDÉFINIT tagesbericht_netz_ereignisse_fuhrpark() (20261128900400) et y ajoute UN cas.
-- Le type commence par « fuhrpark: » : le passage (netzLauf.js, ereignisseSammeln) exige ce préfixe pour le groupe
-- fuhrpark ; une fonction à part demanderait un autre préfixe et un nouveau déploiement de la fonction edge. Ici,
-- RIEN n'est redéployé : la même RPC rend un fait de plus.
--   fuhrpark:tuev_faellig   l'échéance HU/TÜV d'un véhicule présent et non stillgelegt (state:fuhrpark,
--                           fahrzeuge[].tuevBis — la seule échéance HU de la maison ; l'Ereignis « tuev » note un
--                           TÜV FAIT, pas une échéance) tombe dans les 30 jours, ou est dépassée depuis 30 jours au plus ;
--                           objet = « <id du véhicule>.<AAAAMMJJ> » (le jour d'échéance : un nouveau cycle HU = un
--                           nouvel Anlass ; l'index unique de 900300 garde UNE proposition par cycle).
-- Lien qui le lit (drahtVorschlaege.js) : S96 → Ablauf « fahrzeug ». S96 est postérieur au fichier D1 (NACH_D1) : sans
-- la décision de M3 (tagesbericht_draht_entscheiden : ja, stufe 1), il reste « offen » et ne produit RIEN.
-- Les trois cas de 900400 (Wartung, Versicherung, Bußgeld) sont repris À L'OCTET.
--
-- CLÉS (absentes = AUS, à l'octet ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET read_from["tagesbericht:netz_tuev"].
-- JAMAIS LU : Kennzeichen, Marke, Modell, conducteur (mitarbeiterId, fahrerMaId), notiz, montants, fichiers. Aucune
-- table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel.
-- Rejouable ; aucune donnée touchée ; aucun DELETE ; aucune table neuve ; aucun droit neuf (mêmes revoke/grant).
-- Inverse : supabase/rollback/20261129900200_netz_d2_tuev_inverse.sql (le corps de 900400). Banc : src/lib/zwilling/__tests__/netz-d2-tuev-pglite.test.js.
-- =============================================================================

do $d2t$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_fuhrpark()') is null then
    raise exception '20261129900200 : 20261128900400 (Netz D2 Fuhrpark) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2t$;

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
     and coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') <> 'an' then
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
           case when left(coalesce(f.v ->> 'tuevBis', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(f.v ->> 'tuevBis', 10) end tuev
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), er as (     -- Ereignisse : id, type, véhicule, jour
    select e.v ->> 'id' id, e.v ->> 'typ' typ, e.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(e.v ->> 'datum', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(e.v ->> 'datum', 10) end tag
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) e(v)
     where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), vs as (     -- polices : id, véhicule, statut, fin
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, coalesce(nullif(p.v ->> 'status', ''), 'aktiv') status,
           case when left(coalesce(p.v ->> 'bis', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$' then left(p.v ->> 'bis', 10) end bis
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'versicherungen') = 'array' then v_fp -> 'versicherungen' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), fakten as (
    select 'fuhrpark:wartung_faellig' typ, er.id objekt
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') = 'an'
       and er.typ = 'wartung' and fz.status <> 'stillgelegt' and er.tag is not null
       and er.tag::date > v_heute and er.tag::date <= v_heute + 30
    union
    select 'fuhrpark:versicherung_faellig', vs.id
      from vs join fz on fz.id = vs.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') = 'an'
       and vs.status = 'aktiv' and vs.bis is not null
       and vs.bis::date <= v_heute + 60 and vs.bis::date >= v_heute - 30
       and not exists (select 1 from vs w where w.fz_id = vs.fz_id and w.id <> vs.id and w.status = 'aktiv'
                                             and w.bis is not null and w.bis::date > vs.bis::date)
    union
    select 'fuhrpark:bussgeld', er.id
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') = 'an'
       and er.typ = 'bussgeld' and er.tag is not null
       and er.tag::date <= v_heute and er.tag::date >= v_heute - 30
    union
    -- HU/TÜV (20261129900200) : échéance dans les 30 jours, ou dépassée depuis 30 jours au plus ; objet = id du véhicule
    -- et jour d'échéance (« <id>.<AAAAMMJJ> ») : un nouveau cycle HU est un nouvel Anlass, proposé une fois.
    select 'fuhrpark:tuev_faellig', fz.id || '.' || replace(fz.tuev, '-', '')
      from fz
     where coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') = 'an'
       and fz.status <> 'stillgelegt' and fz.tuev is not null and length(fz.id) <= 71
       and fz.tuev <= to_char(v_heute + 30, 'YYYY-MM-DD') and fz.tuev >= to_char(v_heute - 30, 'YYYY-MM-DD')   -- en texte ISO : un jour impossible n'interrompt rien
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuhrpark() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuhrpark() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuhrpark() is
  'Netz D2 (Fuhrpark): Fakten Wartung / Versicherung / Bußgeld / HU-TÜV als { typ, objekt } (nur Typ und Objekt-Id). Jeder Schalter read_from tagesbericht:netz_* fehlt = AUS.';
