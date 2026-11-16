-- =============================================================================
-- PLAN KV, ÉTAPE 10 — state:verwaltung → urlaub_konto (la seule partie sans décision)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:verwaltung 188 Ko,
-- v1 055 ; read_from.verwaltung = tables ne couvre QUE les fiches
-- (app:stammdaten) : ce document-ci est lu et écrit au KV seulement
-- (quellenRegister.verwaltung.verwaltungDokument). Toutes ses tables sont
-- vides (psa_artikel, psa_bestellungen, urlaub_konto, urlaub_freigaben,
-- ma_funktionen, ma_dokumente, dokument_typen : 0 ligne).
-- Ce que porte la clé : maDokumente 553 (188 Ko), dokumentTypen 26,
-- maFunktionen 103, urlaubKonto 14 (tous l'année 2026, les 14 hommes
-- retrouvés), tout le reste vide.
--
-- CE QUI EST MIROITÉ : urlaubKonto → urlaub_konto, une ligne par (homme,
-- année), le compte tel que l'écran le tient (`genommen` → verbraucht, comme
-- uebernahme_verwaltung), l'entrée entière dans `daten`. Personne ne lit
-- encore cette table : le miroir ne change rien à ce qui s'affiche.
--
-- CE QUI NE L'EST PAS, ET POURQUOI (mesuré, détaillé dans KV-PLAN.md) :
--  · maDokumente / dokumentTypen → ma_dokumente / dokument_typen : chaque
--    écriture de ma_dokumente déclenche trg_60_planbar, qui met
--    mitarbeiter.planbar à false si une pièce Voraussetzung est expirée,
--    prévient Einsatzleiter et Verwaltung (« kritisch ») et pose un todo. Les
--    tables étant vides, cette règle ne joue aujourd'hui NULLE PART. La
--    remplir, c'est l'allumer — une décision du Inhaber, pas un miroir
--    (mesuré aujourd'hui : 0 homme concerné, mais la règle jouerait à la
--    première échéance) ;
--  · maFunktionen → ma_funktionen : la table a déjà un AUTRE écrivain prévu
--    (stammdatenTabellen.js pose les `funktionen` de la fiche) ; mesuré,
--    21 des 83 entrées diffèrent de la fiche et 20 n'ont pas de fiche. Deux
--    sources pour une table : la correspondance est à décider ;
--  · gebuchteAntraege → urlaub_buchungen (10 jours) : le retrait d'un jour
--    (storno) n'a pas de règle écrite ; non construit.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'verwaltung';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_verwaltung_paritaet();
--   drop function if exists public.kvs_verwaltung(text, text, bigint, text);
--   alter table public.urlaub_konto drop column if exists kv_version, drop column if exists daten;
-- =============================================================================

alter table public.urlaub_konto
  add column if not exists daten      jsonb,
  add column if not exists kv_version bigint;

create or replace function public.kvs_verwaltung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu    jsonb;
  r        record;
  v_ma     uuid;
  v_jahr   int;
  v_schr   int := 0;
  v_ohne   int := 0;
  v_fehler int := 0;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_neu := p_neu::jsonb;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_verwaltung : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;

  for r in
    select e.key as ref, e.value as k from jsonb_each(public.als_objekt(v_neu -> 'urlaubKonto')) e
     where jsonb_typeof(e.value) = 'object'
       and (v_alt is null or (public.als_objekt(v_alt -> 'urlaubKonto') -> e.key) is distinct from e.value)
  loop
    begin
      v_ma := public.ma_von_source(r.ref);
      if v_ma is null then v_ohne := v_ohne + 1; continue; end if;
      v_jahr := coalesce(nullif(r.k ->> 'jahr', '')::int, extract(year from current_date)::int);
      insert into public.urlaub_konto as u
        (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht,
         basis_anspruch, basis_genommen, basis_uebertrag, source_key, daten, kv_version)
      values (v_ma, v_jahr,
              coalesce(nullif(r.k ->> 'anspruch', '')::numeric, 0),
              coalesce(nullif(r.k ->> 'uebertrag', '')::numeric, 0),
              coalesce(nullif(r.k ->> 'genommen', '')::numeric, 0),
              nullif(r.k -> 'basis' ->> 'anspruch', '')::numeric,
              nullif(r.k -> 'basis' ->> 'genommen', '')::numeric,
              nullif(r.k -> 'basis' ->> 'uebertrag', '')::numeric,
              'vw:urlaubkonto:' || r.ref || ':' || v_jahr, r.k, p_version)
      on conflict (mitarbeiter_id, jahr) do update set
        anspruch = excluded.anspruch, uebertrag = excluded.uebertrag, verbraucht = excluded.verbraucht,
        basis_anspruch = excluded.basis_anspruch, basis_genommen = excluded.basis_genommen,
        basis_uebertrag = excluded.basis_uebertrag, daten = excluded.daten, kv_version = excluded.kv_version
      where (u.kv_version is null or u.kv_version <= excluded.kv_version)
        and u.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(r.ref), 12), sqlstate,
              'compte refusé (message non gardé : donnée personnelle)');
    end;
  end loop;
  return jsonb_build_object('geschrieben', v_schr, 'ohne_mitarbeiter', v_ohne, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_verwaltung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_verwaltung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:verwaltung' and public.kv_lesbar(a.value, 'objekt')),
  kv as (select e.key ref, e.value k, public.ma_von_source(e.key) ma,
                coalesce(nullif(e.value ->> 'jahr', '')::int, extract(year from current_date)::int) jahr
           from v, jsonb_each(public.als_objekt(v.v -> 'urlaubKonto')) e where jsonb_typeof(e.value) = 'object')
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:verwaltung' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from public.urlaub_konto),
    'ohne_mitarbeiter', (select count(*) from kv where kv.ma is null),
    'fehlt', (select count(*) from kv where kv.ma is not null
               and not exists (select 1 from public.urlaub_konto u where u.mitarbeiter_id = kv.ma and u.jahr = kv.jahr)),
    'abweichend', (select count(*) from kv join public.urlaub_konto u on u.mitarbeiter_id = kv.ma and u.jahr = kv.jahr
                    where u.daten is distinct from kv.k),
    'nicht_gespiegelt', (select jsonb_build_object(
        'maDokumente', jsonb_array_length(public.als_array(v.v -> 'maDokumente')),
        'dokumentTypen', jsonb_array_length(public.als_array(v.v -> 'dokumentTypen')),
        'maFunktionen', (select count(*) from jsonb_object_keys(public.als_objekt(v.v -> 'maFunktionen')))) from v),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler e
                    where e.domaene = 'verwaltung' and e.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_verwaltung_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('verwaltung', 'state:verwaltung', false, 'kvs_verwaltung', 'kvs_verwaltung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
