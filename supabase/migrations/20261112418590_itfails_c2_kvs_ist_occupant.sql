-- =============================================================================
-- M1.ba-04 · 12.11.2026 — it.fails C · r1 (audit-remontee, constat B.r1 du 06.11) :
-- ist_zeiten NE GARDE PLUS LE NOM (NI L'ID) DE L'ANCIEN OCCUPANT D'UNE RANGÉE.
-- =============================================================================
-- CONSTAT (banc src/__tests__/audit-remontee/r1-ist-spiegel-folgt-pglite.test.js) :
--  Après « Zeile löschen », l'app réécrit state:ist réindexé : l'entrée de la
--  rangée 1 passe en rangée 0. kvs_ist met à jour ist_zeiten sur la clé
--  naturelle (woche_tag, block_idx, tag_idx, pos_idx), avec
--  `ma_name = coalesce(excluded.ma_name, t.ma_name)` (idem mitarbeiter_id).
--  Une entrée SANS maId/name, dont la semaine n'est pas lisible au serveur
--  (kvs_ist_person ne trouve personne), garde donc le nom ET l'id de l'homme
--  qui occupait la rangée avant elle : un lien faux.
--
-- QUOI : `create or replace` de kvs_ist, texte de 20261104080000 (dernière
--  définition ; ni 20261107137600 ni 20261111420200 ne la redéfinissent), avec
--  UNE ligne changée : mitarbeiter_id = excluded.mitarbeiter_id, ma_name =
--  excluded.ma_name. Inconnu = NULL, comme le dit déjà kvs_ist_person
--  (« le doute ne fabrique pas de lien »).
--
-- DROITS : aucun. ACL inchangée (revoke rejoué, identique). Pas d'interrupteur.
-- PAIE : aucun calcul ne lit ist_zeiten (la paie lit le KV, constat r1).
--  Seul le miroir dit désormais « personne » là où il disait « l'ancien ».
-- VERROU : create or replace function, bref. Aucune donnée réécrite : les
--  lignes existantes changent à la prochaine écriture de leur semaine.
-- REJOUABLE : oui.
-- ROLLBACK : rejouer le bloc ③ de 20261104080000 (texte inchangé dans ce fichier).
-- =============================================================================

create or replace function public.kvs_ist(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt"}]';
  r        record;
  e        jsonb;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, c_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, c_spec))
    select n.eintrag_id, n.daten, false as weg
      from n left join a on a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.eintrag_id, null::jsonb, true
      from a where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
  loop
    if r.weg then
      delete from public.ist_zeiten
       where source_key = 'state:ist|' || r.eintrag_id and daten is not null
         and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      insert into public.ist_zeiten as t
        (woche_tag, block_idx, tag_idx, pos_idx, mitarbeiter_id, ma_name, von, bis, status, motiv, plan_minuten, gemeldet_am, schicht_id, kv_rest, source_key, daten, kv_version)
      values
        ((regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1], (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int, (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int, (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int,
         (public.kvs_ist_person(r.eintrag_id, e)).mid, (public.kvs_ist_person(r.eintrag_id, e)).mname,
         nullif(e ->> 'von', ''), nullif(e ->> 'bis', ''),
         coalesce(nullif(e ->> 'st', ''), 'offen')::public.ist_status, nullif(e ->> 'motiv', ''),
         case when (e ->> 'plan') ~ '^-?[0-9]+$' then (e ->> 'plan')::int end,
         coalesce(public.kv_ts(e ->> 'ts'), now()),
         (select s.id from public.schichten s
           where s.source_key = 'plan:' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1] || ':b' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2] || ':t' || (regexp_match(r.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]),
         case when jsonb_typeof(e) = 'object' then e - array['von','bis','st','motiv','plan','ts'] else '{}'::jsonb end, 'state:ist|' || r.eintrag_id, e, p_version)
      on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
        von = excluded.von, bis = excluded.bis, status = excluded.status, motiv = excluded.motiv,
        mitarbeiter_id = excluded.mitarbeiter_id, ma_name = excluded.ma_name,   -- r1 (12.11) : l'occupant d'AUJOURD'HUI, ou personne ; plus jamais celui d'avant
        plan_minuten = excluded.plan_minuten, gemeldet_am = excluded.gemeldet_am,
        schicht_id = excluded.schicht_id, kv_rest = excluded.kv_rest, updated_at = now(), source_key = excluded.source_key, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('ist', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.ist_zeiten t
     where left(t.source_key, 10) = 'state:ist|' and t.daten is not null
       and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n where 'state:ist|' || n.eintrag_id = t.source_key);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_ist(text, text, bigint, text) from public, anon, authenticated;
