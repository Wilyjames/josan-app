-- =============================================================================
-- 20261029160500 · HOTFIX 3.3.2 — LE MIROIR DES DOCUMENTS EST INCRÉMENTIEL.
--
-- LA CAUSE. Toute écriture de `state:dokumente` qui ne passe pas par le
-- raccourci de dokument_setzen (une fiche nommée) — le PATCH entier du client,
-- une réécriture de la garde du Mitarbeiter, un `set` de repli — fait passer
-- le déclencheur trg_95 (kv_spiegel_trg → kvs_dokumente) par la comparaison
-- GÉNÉRIQUE `kv_aenderungen(alt, neu, 'liste')` : chaque côté est déplié en
-- lignes LARGES (le document entier), trié en entier pour le `distinct on`
-- (documents compris), puis joint et comparé document contre document. Sur
-- la Production (550 documents, 4,4 Mo) et le Staging (9,7 Mo), c'est ce tri
-- et cette jointure de lignes larges qui pèsent à chaque écriture.
--
-- CE QUI CHANGE (serveur seul ; le client ne bouge pas) :
--   · kvs_dokumente_aenderungen(alt, neu) : MÊME RÉSULTAT que
--     kv_aenderungen(alt, neu, 'liste') — mêmes ids, même « première
--     occurrence » par id, même « changé » (égalité jsonb), mêmes retraits,
--     même erreur sur une valeur
--     qui n'est pas une liste — mais chaque côté ne donne que des lignes
--     ÉTROITES (id lu par chemin, position), sans recopier ni sérialiser les
--     fiches ; chaque fiche n'est recopiée qu'une fois, pour l'égalité jsonb
--     exacte avec son ancienne, et rendue seulement si elle a changé ou est
--     née. Mesuré (PGlite, en base) : 550 fiches / 4,3 Mo 170 → 65 ms ;
--     1200 fiches / 9,3 Mo 438 → 171 ms.
--   · kvs_dokumente : corps de 20261029160410 mot pour mot, sauf l'appel
--     `kv_aenderungen(p_alt, p_neu, 'liste')` remplacé par celui-ci. La
--     sémantique du miroir (raccourci de dokument_setzen après la garde, ordre
--     des versions, retraits, journal des fautes) et la parité
--     (kvs_dokumente_paritaet) sont inchangées.
--
-- Rejouable : create or replace ; revoke idempotents.
-- ROLLBACK : rejouer kvs_dokumente de 20261029160410 ;
--            drop function if exists public.kvs_dokumente_aenderungen(text, text);
-- =============================================================================

create or replace function public.kvs_dokumente_aenderungen(p_alt text, p_neu text)
returns table (eintrag_id text, daten jsonb, weg boolean)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  a  jsonb;
  n  jsonb;
  la int := 0;
  ln int := 0;
begin
  if p_alt is not null then
    a := p_alt::jsonb;
    if jsonb_typeof(a) <> 'array' then
      raise exception 'kv_eintraege : liste attendue, % lue', jsonb_typeof(a) using errcode = '22023';
    end if;
    la := jsonb_array_length(a);
  end if;
  if p_neu is not null then
    n := p_neu::jsonb;
    if jsonb_typeof(n) <> 'array' then
      raise exception 'kv_eintraege : liste attendue, % lue', jsonb_typeof(n) using errcode = '22023';
    end if;
    ln := jsonb_array_length(n);
  end if;
  -- L'id par CHEMIN (`#>>`) : lu dans la fiche sans la recopier ; NULL pour
  -- une entrée qui n'est pas un objet (comme le filtre de kv_eintraege). Les
  -- lignes ne portent que (id, position) ; la première occurrence d'un id
  -- gagne. La fiche n'est recopiée que pour la comparer à son ancienne
  -- (égalité jsonb exacte) et, changée ou née, pour la rendre.
  return query
    with ak as materialized (
      select distinct on (x.i) x.i, x.k
        from (select a #>> array[k::text, 'id'] as i, k from generate_series(0, la - 1) k) x
       where coalesce(x.i, '') <> ''
       order by x.i, x.k),
    nk as materialized (
      select distinct on (x.i) x.i, x.k
        from (select n #>> array[k::text, 'id'] as i, k from generate_series(0, ln - 1) k) x
       where coalesce(x.i, '') <> ''
       order by x.i, x.k)
    select nk.i, n -> nk.k, false
      from nk left join ak on ak.i = nk.i
     where ak.k is null or (a -> ak.k) is distinct from (n -> nk.k)
    union all
    select ak.i, null::jsonb, true
      from ak
     where not exists (select 1 from nk where nk.i = ak.i);
end;
$$;

revoke all on function public.kvs_dokumente_aenderungen(text, text) from public, anon, authenticated;

create or replace function public.kvs_dokumente(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  e        jsonb;
  v_sids   text[];
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
  v_teil   text := nullif(current_setting('josan.dokument_teil', true), '');
  v_daten  jsonb;
begin
  -- R3.4 : le raccourci seulement si la ligne écrite est EXACTEMENT celle que
  -- dokument_setzen a composée (même empreinte) ; sinon un déclencheur AVANT
  -- l'a réécrite, et le miroir rapproche les deux listes réellement écrites.
  if v_teil is not null and p_alt is not null and p_neu is not null
     and md5(p_neu) = nullif(current_setting('josan.dokument_teil_md5', true), '') then
    v_daten := nullif(current_setting('josan.dokument_teil_daten', true), '')::jsonb;
  else
    v_teil := null;
  end if;
  for r in
    -- 3.3.2 : la comparaison étroite (kvs_dokumente_aenderungen), même résultat
    select x.eintrag_id, x.daten, x.weg from public.kvs_dokumente_aenderungen(p_alt, p_neu) x where v_teil is null
    union all
    select v_teil, v_daten, false where v_teil is not null and v_daten is not null
  loop
    if r.weg then
      delete from public.ausgangsdokumente
       where id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      v_sids := case when jsonb_typeof(e -> 'sids') = 'array'
                     then array(select jsonb_array_elements_text(e -> 'sids')) end;
      insert into public.ausgangsdokumente as t
        (id, wurzel, vorgaenger, version, modell_version, vorlage, vorlage_version, akte, baustelle,
         sids, zeitraum, felder, tabellen, zu_ergaenzen, zustand, erstellt_am, erstellt_von,
         geaendert_am, ausgabe, rueckgabe, verlauf, daten, kv_version, updated_at)
      values
        (r.eintrag_id, coalesce(e ->> 'wurzel', r.eintrag_id), e ->> 'vorgaenger',
         coalesce((e ->> 'version')::int, 1), coalesce((e ->> 'modellVersion')::int, 1),
         e ->> 'vorlage', e ->> 'vorlageVersion', e ->> 'akte', e ->> 'baustelle',
         v_sids, nullif(e -> 'zeitraum', 'null'), nullif(e -> 'felder', 'null'),
         nullif(e -> 'tabellen', 'null'), nullif(e -> 'zuErgaenzen', 'null'),
         coalesce(e ->> 'zustand', 'Entwurf'), public.kv_ts(e ->> 'erstelltAm'), e ->> 'erstelltVon',
         public.kv_ts(e ->> 'geaendertAm'), nullif(e -> 'ausgabe', 'null'), nullif(e -> 'rueckgabe', 'null'),
         coalesce(case when jsonb_typeof(e -> 'verlauf') = 'array' then e -> 'verlauf' end, '[]'::jsonb),
         e, p_version, now())
      on conflict (id) do update set
        wurzel = excluded.wurzel, vorgaenger = excluded.vorgaenger, version = excluded.version,
        modell_version = excluded.modell_version, vorlage = excluded.vorlage,
        vorlage_version = excluded.vorlage_version, akte = excluded.akte, baustelle = excluded.baustelle,
        sids = excluded.sids, zeitraum = excluded.zeitraum, felder = excluded.felder,
        tabellen = excluded.tabellen, zu_ergaenzen = excluded.zu_ergaenzen, zustand = excluded.zustand,
        erstellt_am = excluded.erstellt_am, erstellt_von = excluded.erstellt_von,
        geaendert_am = excluded.geaendert_am, ausgabe = excluded.ausgabe, rueckgabe = excluded.rueckgabe,
        verlauf = excluded.verlauf, daten = excluded.daten, kv_version = excluded.kv_version,
        updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dokumente', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;

  -- alt NULL = tout aligner : ce que le KV ne porte plus quitte la table.
  if p_alt is null then
    delete from public.ausgangsdokumente t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'liste') n where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler,
    'teil', v_teil is not null);
end;
$$;

revoke all on function public.kvs_dokumente(text, text, bigint, text) from public, anon, authenticated;
