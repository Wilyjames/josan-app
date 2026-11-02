-- ============================================================
--  20261029160200 · R3.3 PERF P3 — UN DOCUMENT S'ÉCRIT SEUL.
--
--  MESURÉ (banc scripts/r33/spiegel-dokumente-bank.mjs, taille Staging :
--  982 documents, ≈ 8,6 Mo) : chaque geste sur UN document réécrit la clé
--  `state:dokumente` ENTIÈRE — 8,6 Mo montent du navigateur — et, miroir
--  allumé (kvs_dokumente), le serveur relit et compare l'ancienne et la
--  nouvelle liste entières : +670 ms par écriture sur PGlite (203 → 872 ms).
--  C'est pourquoi le miroir des documents est resté coupé.
--
--  CE QUI CHANGE.
--  · dokument_setzen(p_key, p_dok, p_version) : le navigateur envoie LE
--    document changé et la version qu'il a lue. Le serveur le pose à la
--    place de la fiche de même id (la première, comme `setze` du client),
--    ou l'ajoute en fin de liste, et monte la version d'un cran — le même
--    compare-and-swap que l'écriture de la clé (version = lue).
--    SECURITY INVOKER : la RLS de app_state juge la lecture et l'écriture
--    exactement comme pour l'écriture de la clé entière ; aucun droit de plus.
--    Rend { ok, version } ; { ok:false, grund:'kollision' } quand la ligne
--    n'a pas la version attendue OU que la RLS la cache (le client rejoue
--    alors l'écriture entière, qui nomme le cas comme aujourd'hui).
--  · kvs_dokumente : quand la transaction dit quel document a changé
--    (josan.dokument_teil, posé par dokument_setzen), le miroir ne relit
--    pas les deux listes : il range CE document. Sinon, comme avant.
--
--  CE QUI NE CHANGE PAS. La clé reste la source ; sa forme (liste de
--  fiches), sa version, son temps réel, ses déclencheurs. Le navigateur sans
--  cette porte (démo, hors ligne, clé jamais lue, porte absente) écrit la clé
--  entière comme avant.
--  Rejouable : create or replace ; revoke/grant idempotents.
--  ROLLBACK : drop function if exists public.dokument_setzen(text, text, bigint);
--             puis rejouer kvs_dokumente de 20261026230100.
-- ============================================================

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
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;
-- Rejouable : la forme jsonb d'un premier jet (jamais déployée) s'efface.
drop function if exists public.dokument_setzen(text, jsonb, bigint);
revoke all on function public.dokument_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_setzen(text, text, bigint) to authenticated, service_role;
comment on function public.dokument_setzen(text, text, bigint) is
  'R3.3 perf P3 : ein Dokument in state:dokumente setzen (CAS auf version, RLS des Aufrufers, Text zeichengenau); der Spiegel nimmt nur dieses Dokument.';

-- Le miroir : le document nommé par la transaction, sinon le rapprochement d'avant.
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
  if v_teil is not null and p_alt is not null then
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
