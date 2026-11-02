-- =============================================================================
-- 20261029160410 · R3.4 — dokument_setzen : LE MIROIR SUIT LA LIGNE ÉCRITE.
--
-- TROUVÉ en relisant 20261029160200 (R3.3 P3, en production depuis 3.3) :
-- dokument_setzen passait au miroir (kvs_dokumente, SECURITY DEFINER, appelé
-- par trg_95_kv_spiegel APRÈS l'écriture) le document REÇU du navigateur
-- (`josan.dokument_teil_daten`). Or la garde du Mitarbeiter
-- (trg_15_app_state_ma_eigene, AVANT) réécrit `new.value` et n'y garde que ce
-- que le MA a le droit d'y mettre (app_state_ma_dokumente). Le raccourci du
-- miroir ignorait cette réécriture : `ausgangsdokumente` — ce que la porte
-- des tables lit en mode « tables » — recevait le document NON FILTRÉ
-- (banc r34-dokument-setzen-spiegel-nach-wache-pglite : un MA posait
-- « gesendet » et des champs au miroir, la clé gardait « Entwurf »).
--
-- CE QUI CHANGE. dokument_setzen pose aussi l'empreinte (md5) du texte QU'IL
-- écrit ; kvs_dokumente ne prend le raccourci que si la ligne réellement
-- écrite porte cette même empreinte. Sinon (un déclencheur AVANT l'a
-- réécrite), il rapproche les deux listes réellement écrites, comme avant
-- R3.3. La Disposition (aucune réécriture) garde le raccourci.
-- Aucun droit de plus ; signatures inchangées. Rejouable : create or replace.
-- ROLLBACK : rejouer les deux fonctions de 20261029160200_r33_dokument_setzen.sql.
--
-- À VÉRIFIER EN PRODUCTION après déploiement : select public.kvs_dokumente_paritaet()
-- (abweichend), puis, si > 0, kv_spiegel_angleichen('dokumente', true) — les
-- lignes que le raccourci aurait mal reprises depuis 3.3 se réalignent sur la clé.
-- =============================================================================

create or replace function public.dokument_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
-- LE TEXTE, PAS jsonb. `jsonb` range les clés d'un objet à sa façon : une
-- fiche relue n'aurait plus le texte que le navigateur a écrit, et le client
-- compare des contenus par JSON.stringify (ablage.js, `inhalt`) — chaque
-- démarrage aurait vu « changé » et réécrit (mesuré au banc de démarrage).
-- La liste est donc recousue en TEXTE : les autres fiches gardent leur texte
-- à l'octet, la fiche posée est le texte reçu. jsonb ne sert qu'à vérifier.
declare
  v_dok   jsonb;
  v_id    text;
  v_alt   text;
  v_pos   bigint;
  v_neu   text;
  v_ver   bigint;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  begin
    v_dok := p_dok::jsonb;
  exception when others then
    raise exception 'dokument_setzen : document sans id (JSON illisible)' using errcode = '22023';
  end;
  v_id := v_dok ->> 'id';
  if v_dok is null or jsonb_typeof(v_dok) <> 'object' or coalesce(v_id, '') = '' then
    raise exception 'dokument_setzen : document sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_setzen : version attendue manquante' using errcode = '22023';
  end if;

  -- La ligne telle que la RLS la montre, à la version lue par le navigateur.
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokument_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;

  -- `json` (et non jsonb) rend chaque élément dans son texte d'origine.
  select min(o) into v_pos from json_array_elements(v_alt::json) with ordinality t(e, o)
   where json_typeof(e) = 'object' and e ->> 'id' = v_id;
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select case when o = v_pos then p_dok else e::text end as t, o
            from json_array_elements(v_alt::json) with ordinality t(e, o)
          union all
          select p_dok, 9223372036854775807 where v_pos is null) x;

  -- Le miroir (kvs_dokumente) apprend QUEL document a changé : il ne relira
  -- pas les deux listes. Local à la transaction ; effacé juste après.
  perform set_config('josan.dokument_teil', v_id, true);
  perform set_config('josan.dokument_teil_daten', p_dok, true);
  -- R3.4 : l'empreinte de la ligne QUE CETTE PORTE écrit. Un déclencheur AVANT
  -- qui la réécrit (la garde du Mitarbeiter) change l'empreinte : le miroir
  -- reprend alors la ligne réellement écrite, pas la demande du navigateur.
  perform set_config('josan.dokument_teil_md5', md5(v_neu), true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;
-- Rejouable : la forme jsonb d'un premier jet (jamais déployée) s'efface.
revoke all on function public.dokument_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_setzen(text, text, bigint) to authenticated, service_role;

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
    select x.eintrag_id, x.daten, x.weg from public.kv_aenderungen(p_alt, p_neu, 'liste') x where v_teil is null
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
