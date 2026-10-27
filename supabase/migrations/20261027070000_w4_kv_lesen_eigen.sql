-- =============================================================================
-- W4 « LESE-UMSTELLUNG », Release 3.2 (27.10.2026) — LA PORTE REND AUSSI LA
-- PART D'UNE CLÉ REFUSÉE
-- =============================================================================
-- POURQUOI. 20261027060000 laissait une clé refusée hors de la réponse : le
-- navigateur relisait alors app_state (zéro ligne), puis la part du compte
-- (app_state_eigen_lesen, 20261027040100 / 040400). Pour le Mitarbeiter, trois
-- requêtes au lieu d'une sur state:fuelreq, state:fuhrpark, state:notation —
-- la raison de leur gel dans src/data/kvLeseQuellen.js. Décision de la
-- coordination (27.10.2026) : la porte appelle la part elle-même.
--
-- CE QUI CHANGE (kv_tabellen_lesen seulement, même signature) :
--   · lisible (app_state_lesbar)      : inchangé (kv | dual | tables) ;
--   · refusée, avec une part          : une ligne quelle = 'eigen', la part et
--     la version de la ligne — exactement ce que rend app_state_eigen_lesen ;
--   · refusée, sans part              : une ligne da = false, quelle = 'verweigert'
--     (ce que app_state rendait : rien) ;
--   · la part lève                    : aucune ligne — le client relit par
--     son chemin ordinaire, qui remonte l'erreur.
-- Les droits ne bougent pas : la part est celle que le Mitarbeiter obtient
-- déjà par sa propre RPC ; rien d'autre ne sort pour une clé refusée.
--
-- ROLLBACK : rejouer la définition de kv_tabellen_lesen de 20261027060000.
-- =============================================================================
create or replace function public.kv_tabellen_lesen(p_keys text[])
returns table (key text, value text, version bigint, da boolean, quelle text, abweichung text)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k       text;
  d       text;
  q       public.kv_lese_quellen;
  a       record;
  f       public.kv_lese_form;
  modus   text;
  grund   text;
  rek     jsonb;
  art     text;
  v_da    boolean;
  teil    jsonb;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    -- LA décision de la RLS du KV, clé par clé. Refusée : la PART du compte
    -- (app_state_eigen_lesen, lot RLS-Lesen) dans la même requête, quelle =
    -- 'eigen' — le client écrit alors sur la part (kvEigen). Clé sans part :
    -- da faux, comme app_state rend zéro ligne. Erreur de la part : aucune
    -- ligne, le client prend son chemin ordinaire.
    if not public.app_state_lesbar(k) then
      begin
        teil := public.app_state_eigen_lesen(k);
        key := k; version := null; abweichung := null;
        if teil is not null and teil ->> 'value' is not null then
          value := teil ->> 'value'; version := (teil ->> 'version')::bigint; da := true; quelle := 'eigen';
        else
          value := null; da := false; quelle := 'verweigert';
        end if;
        return next;
      exception when others then
        null;   -- pas de ligne : le chemin ordinaire du client relit (et dit l'erreur)
      end;
      continue;
    end if;
    select s.value, s.version into a from public.app_state s where s.key = k;
    v_da := found;
    -- clé absente mais lisible : une ligne da = false. Le client n'a pas à relire
    -- app_state ; une clé REFUSÉE ne rend rien, et le client prend son chemin
    -- ordinaire (app_state, puis app_state_eigen_lesen du lot RLS-Lesen).
    if not v_da then
      key := k; value := null; version := null; da := false; quelle := 'kv'; abweichung := null; return next;
      continue;
    end if;
    d := public.kvl_domaene(k);
    modus := case when d is null then 'kv'
                  else coalesce((select c.value ->> ('kvs:' || d) from public.app_config c where c.key = 'read_from'), 'kv') end;
    grund := null;
    if modus in ('dual', 'tables') then
      select * into q from public.kv_lese_quellen where domaene = d;
      select * into f from public.kv_lese_form where schluessel = k;
      -- repli sur le KV, dans la même requête : miroir éteint, erreur de miroir
      -- depuis la quittance, forme absente ou d'une autre version
      if not public.kv_spiegel_an(q.spiegel) then grund := 'spiegel_aus';
      elsif exists (select 1 from public.kv_spiegel_fehler e
                     where e.domaene in (q.spiegel, 'lese_' || d) and e.schluessel = k
                       and e.am > coalesce(q.quittiert_am, '-infinity'::timestamptz)) then grund := 'spiegel_fehler';
      elsif f.schluessel is null or f.kv_version is distinct from a.version then grund := 'form';
      end if;
    end if;
    if modus not in ('dual', 'tables') or (modus = 'tables' and grund is not null) or a.value is null then
      key := k; value := a.value; version := a.version; da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    if modus = 'dual' and grund is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, a.version, case when grund = 'form' then 'form' else 'spiegel' end) on conflict do nothing;
      key := k; value := a.value; version := a.version; da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    rek := public.kvl_zusammensetzen(q.spec, public.kvl_zeilen(d, k), true, f.form);
    if modus = 'tables' then
      key := k; value := rek::text; version := a.version; da := true; quelle := 'tabellen'; abweichung := null; return next;
      continue;
    end if;
    -- dual : le KV fait foi, la recomposition se mesure
    begin
      art := case when rek is distinct from a.value::jsonb then 'spiegel' end;
    exception when others then
      art := 'unlesbar';
    end;
    if art is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, a.version, art) on conflict do nothing;
    end if;
    key := k; value := a.value; version := a.version; da := true; quelle := 'kv';
    abweichung := coalesce(art, 'keine'); return next;
  end loop;
end;
$$;
revoke all on function public.kv_tabellen_lesen(text[]) from public, anon;
grant execute on function public.kv_tabellen_lesen(text[]) to authenticated;
