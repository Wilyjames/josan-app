-- =============================================================================
-- 20261129960200 · HOTFIX 30.11.2026 — B6bis (3/4) : LE MIROIR kvs_wa (state:wa → wochenplan_versand) IGNORE
--   LES CLÉS « <tag>#<maId> ». M9, sur décision de la coordination (lot B6bis-2, ①).
-- =============================================================================
-- CONSTAT (banc src/__tests__/hf-ma-sicht-1129/b6bis-kvs-wa-ohne-maid-pglite.test.js, rouge sur 71ac4810df) :
--   « Plan senden » écrit depuis B6bis (β) EN PLUS « <tag>#<maId> » → { am, s: [sid] } (planSenden.js waMaIdKey).
--   kvs_wa découpe chaque clé au premier « _ » : une clé « # » n'en porte pas → « kvs_wa : clé sans « _ » »,
--   une ligne kv_spiegel_fehler (domaene 'wa') à CHAQUE envoi sous kv_spiegel.wa = « an » (prod, 20261113432940),
--   que l'alarme g42 (20261113433230) compte. Une maId qui porterait « _ » ferait pire : une ligne
--   wochenplan_versand fausse (woche_tag « <tag>#… »).
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; signature, SECURITY
--   DEFINER, search_path et droits inchangés) :
--   public.kvs_wa(text, text, bigint, text) : sa DERNIÈRE définition (20261027010700, la seule) À L'IDENTIQUE,
--   plus UNE ligne en tête de boucle (marquée « 960200 B6bis ») : une entrée dont l'id commence par « <tag>#… »
--   (^[^_#]+#) est passée — ni ligne, ni retrait, ni erreur. Le tag ne porte ni « _ » ni « # » ; une clé par nom
--   porte « _ » juste après le tag : aucune clé par nom ne tombe sous le filtre.
--   Le corps recopié garde ses « delete from public.wochenplan_versand » d'origine (le miroir retire les lignes
--   qu'il a posées) ; ce fichier n'en EXÉCUTE aucun.
-- CE QUI NE CHANGE PAS : les clés par nom (lignes, versions, retraits, reconstruction p_alt/p_neu null) ; une
--   clé sans « _ » qui n'est pas « <tag>#… » reste une erreur notée ; l'application ; les droits.
-- PAIRE : 20261129960300 (kvs_wa_paritaet ne compte plus ces clés).
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261129960200_hf_b6bis_kvs_wa_ohne_maid_inverse.sql
--   (le corps de 20261027010700, octet pour octet).
-- =============================================================================

create or replace function public.kvs_wa(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_spec   constant jsonb := '[{"teil": "", "pfad": [], "form": "objekt"}]';
  r        record;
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
    continue when r.eintrag_id ~ '^[^_#]+#';   -- 960200 B6bis : « <tag>#<maId> » (planSenden.js waMaIdKey) n'est pas un envoi par nom : ni ligne, ni erreur
    if r.weg then
      delete from public.wochenplan_versand
       where woche_tag || '_' || name_schluessel = r.eintrag_id and daten is not null and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      if position('_' in r.eintrag_id) = 0 then
        raise exception 'kvs_wa : clé sans « _ », ni semaine ni nom' using errcode = '22023';
      end if;
      insert into public.wochenplan_versand as t (woche_tag, name_schluessel, gesendet_am, daten, kv_version)
      values (split_part(r.eintrag_id, '_', 1), substr(r.eintrag_id, position('_' in r.eintrag_id) + 1),
              coalesce(public.kv_ts(r.daten #>> '{}'), now()), r.daten, p_version)
      on conflict (woche_tag, name_schluessel) do update set
        gesendet_am = excluded.gesendet_am, daten = excluded.daten, kv_version = excluded.kv_version
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('wa', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_neu is null or p_alt is null then
    delete from public.wochenplan_versand t
     where t.daten is not null and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv4_teile(p_neu, c_spec) n
                        where n.eintrag_id = t.woche_tag || '_' || t.name_schluessel);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_wa(text, text, bigint, text) from public, anon, authenticated;

