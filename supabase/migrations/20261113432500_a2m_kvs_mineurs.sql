-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURES de l'audit SQL, annexe A (miroirs kvs_) :
-- FAUTE-A2-sql-23 (F1), -25 (F3), -27 (F5), -28 (F6). Aucune donnée effacée, aucun droit touché.
-- (F2 → décision demandée à M1 ; F4 → déjà fermé en prod, banc gardien seul.)
--
-- GREFFES (pg_get_functiondef + motifs exacts, chacun une fois ; même façon que 20261111429530) :
-- les corps servis ne sont pas recopiés. Une greffe ne s'applique que si la fonction porte la
-- marque de la version attendue (dernière définition) ; sinon (monde de banc « sans » une
-- migration plus ancienne) : NOTICE, rien. Marque « 20261113432500 F… » : rejouable.
--  F1 kvs_ist (20261112418590) : après « Zeile löschen », une rangée renumérotée au JSON
--     IDENTIQUE gardait l'occupant d'avant (le miroir ne réécrivait que les JSON changés) →
--     quand une rangée disparaît dans une case (woche, bloc, jour), les rangées restantes de cette
--     case sont relues, et l'upsert écrit aussi si l'occupant change. Coût : seulement alors.
--  F3 kvs_kaskaden (20261031020000) et kvs_verwaltung (20261111400100, urlaub_konto) : clé
--     supprimée puis recréée → les lignes gardaient leur kv_version (ex. 1055), toute écriture
--     suivante échouait en silence sur « kv_version <= excluded » → à la disparition de la clé,
--     kv_version des lignes du miroir (daten is not null) est remise à NULL ; rien n'est effacé.
--  F5 kvs_notifstatus_eintraege (20261027010800) : un même id sous « global » imbriqué ET en
--     clé plate sortait deux fois (gagnant au hasard de l'union all) → le plat cède à l'imbriqué.
--  F6 kvs_kaskaden : le compteur « geschlossen » était écrasé à chaque tour → additionné.
-- Signatures, volatilité, security definer, search_path, droits : inchangés.
-- ROLLBACK : rejouer les quatre fonctions de leurs fichiers source nommés ci-dessus.
-- =============================================================================

-- F1 · public.kvs_ist(text,text,bigint,text)
do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.kvs_ist(text,text,bigint,text)'));
  v_alt text[] := array[
    $g$     where a.daten is distinct from n.daten
    union all$g$,
    $g$      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;$g$];
  v_neu text[] := array[
    $g$     where a.daten is distinct from n.daten
        -- 20261113432500 F1 (FAUTE-A2-sql-23) : une rangée a disparu dans la MÊME case (woche, bloc,
        -- jour) : les rangées restantes ont pu être renumérotées au JSON identique ; leur occupant
        -- est relu (kvs_ist_person) même si leur JSON n'a pas changé.
        or exists (select 1 from a a2
                    where not exists (select 1 from n n2 where n2.eintrag_id = a2.eintrag_id)
                      and regexp_replace(a2.eintrag_id, '_\d+$', '') = regexp_replace(n.eintrag_id, '_\d+$', ''))
    union all$g$,
    $g$      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and (t.daten is distinct from excluded.daten
             or (t.mitarbeiter_id, t.ma_name) is distinct from (excluded.mitarbeiter_id, excluded.ma_name));   -- 20261113432500 F1$g$];
  i int;
begin
  if v_def is null then raise notice 'greffe F1 : public.kvs_ist(text,text,bigint,text) absente — rien'; return; end if;
  if position('20261113432500 F1' in v_def) > 0 then return; end if;          -- rejouable
  if position($m$r1 (12.11) : l'occupant d'AUJOURD'HUI$m$ in v_def) = 0 then                                     -- pas la version attendue
    raise notice 'greffe F1 : public.kvs_ist(text,text,bigint,text) n''est pas la version attendue — rien greffé'; return;
  end if;
  for i in 1 .. array_length(v_alt, 1) loop
    if (length(v_def) - length(replace(v_def, v_alt[i], ''))) / length(v_alt[i]) <> 1 then
      raise exception 'greffe F1 (public.kvs_ist(text,text,bigint,text)) : motif % absent ou multiple', i;
    end if;
    v_def := replace(v_def, v_alt[i], v_neu[i]);
  end loop;
  execute v_def;
end
$do$;

-- F3 · public.kvs_verwaltung(text,text,bigint,text)
do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.kvs_verwaltung(text,text,bigint,text)'));
  v_alt text[] := array[
    $g$  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;$g$];
  v_neu text[] := array[
    $g$  if p_neu is null then
    -- 20261113432500 F3 (FAUTE-A2-sql-25) : la clé a disparu. Rien n'est effacé, mais la version KV
    -- des comptes posés par le miroir est oubliée : une clé recréée (version 1) se reflète de nouveau.
    update public.urlaub_konto u set kv_version = null
     where u.daten is not null and u.kv_version is not null;
    return jsonb_build_object('geschrieben', 0);
  end if;$g$];
  i int;
begin
  if v_def is null then raise notice 'greffe F3 : public.kvs_verwaltung(text,text,bigint,text) absente — rien'; return; end if;
  if position('20261113432500 F3' in v_def) > 0 then return; end if;          -- rejouable
  if position($m$W2 27.10.2026 : les pièces et leurs types$m$ in v_def) = 0 then                                     -- pas la version attendue
    raise notice 'greffe F3 : public.kvs_verwaltung(text,text,bigint,text) n''est pas la version attendue — rien greffé'; return;
  end if;
  for i in 1 .. array_length(v_alt, 1) loop
    if (length(v_def) - length(replace(v_def, v_alt[i], ''))) / length(v_alt[i]) <> 1 then
      raise exception 'greffe F3 (public.kvs_verwaltung(text,text,bigint,text)) : motif % absent ou multiple', i;
    end if;
    v_def := replace(v_def, v_alt[i], v_neu[i]);
  end loop;
  execute v_def;
end
$do$;

-- F3/F6 · public.kvs_kaskaden(text,text,bigint,text)
do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.kvs_kaskaden(text,text,bigint,text)'));
  v_alt text[] := array[
    $g$  v_fehler int := 0;
begin
  if p_neu is null then
    return jsonb_build_object('geschrieben', 0, 'geschlossen', 0, 'entfernt', 0, 'fehler', 0);
  end if;$g$,
    $g$        get diagnostics v_zu = row_count;$g$];
  v_neu text[] := array[
    $g$  v_fehler int := 0;
  v_n      int;   -- 20261113432500 F6
begin
  if p_neu is null then
    -- 20261113432500 F3 (FAUTE-A2-sql-25) : la clé a disparu. Rien n'est effacé, mais la version KV
    -- des lignes du miroir est oubliée : une clé recréée (version repartie de 0/1) se reflète de nouveau.
    update public.kaskaden k set kv_version = null, updated_at = now()
     where k.daten is not null and k.kv_version is not null;
    return jsonb_build_object('geschrieben', 0, 'geschlossen', 0, 'entfernt', 0, 'fehler', 0);
  end if;$g$,
    $g$        get diagnostics v_n = row_count;
        v_zu := v_zu + v_n;   -- 20261113432500 F6 (FAUTE-A2-sql-28) : additionné, plus écrasé$g$];
  i int;
begin
  if v_def is null then raise notice 'greffe F3/F6 : public.kvs_kaskaden(text,text,bigint,text) absente — rien'; return; end if;
  if position('20261113432500 F3' in v_def) > 0 then return; end if;          -- rejouable
  if position($m$select distinct on (sk) t.e, t.o,$m$ in v_def) = 0 then                                     -- pas la version attendue
    raise notice 'greffe F3/F6 : public.kvs_kaskaden(text,text,bigint,text) n''est pas la version attendue — rien greffé'; return;
  end if;
  for i in 1 .. array_length(v_alt, 1) loop
    if (length(v_def) - length(replace(v_def, v_alt[i], ''))) / length(v_alt[i]) <> 1 then
      raise exception 'greffe F3/F6 (public.kvs_kaskaden(text,text,bigint,text)) : motif % absent ou multiple', i;
    end if;
    v_def := replace(v_def, v_alt[i], v_neu[i]);
  end loop;
  execute v_def;
end
$do$;

-- F5 · public.kvs_notifstatus_eintraege(text)
do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.kvs_notifstatus_eintraege(text)'));
  v_alt text[] := array[
    $g$     where e.key !~ '^(ma:|dispo:|global$)';$g$];
  v_neu text[] := array[
    $g$     where e.key !~ '^(ma:|dispo:|global$)'
       -- 20261113432500 F5 (FAUTE-A2-sql-27) : un id déjà présent sous « global » imbriqué n'est
       -- pas rendu une seconde fois par l'ancien format plat : un seul (global, id), toujours le même.
       and not coalesce(jsonb_typeof(j -> 'global') = 'object' and (j -> 'global') ? e.key, false);$g$];
  i int;
begin
  if v_def is null then raise notice 'greffe F5 : public.kvs_notifstatus_eintraege(text) absente — rien'; return; end if;
  if position('20261113432500 F5' in v_def) > 0 then return; end if;          -- rejouable
  if position($m$kvs_notifstatus : objet attendu$m$ in v_def) = 0 then                                     -- pas la version attendue
    raise notice 'greffe F5 : public.kvs_notifstatus_eintraege(text) n''est pas la version attendue — rien greffé'; return;
  end if;
  for i in 1 .. array_length(v_alt, 1) loop
    if (length(v_def) - length(replace(v_def, v_alt[i], ''))) / length(v_alt[i]) <> 1 then
      raise exception 'greffe F5 (public.kvs_notifstatus_eintraege(text)) : motif % absent ou multiple', i;
    end if;
    v_def := replace(v_def, v_alt[i], v_neu[i]);
  end loop;
  execute v_def;
end
$do$;
