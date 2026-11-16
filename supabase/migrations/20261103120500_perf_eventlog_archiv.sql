-- =============================================================================
-- PERF 03.11.2026 (audit d'amplification d'écriture, Prod) —
-- LE VERLAUF EN TABLES SEULES, L'INDEX DES ARCHIVES INCRÉMENTAL,
-- LES GARDES QUI NE JUGENT PAS LE JOURNAL NE S'Y ARRÊTENT PLUS.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, lecture seule, 03.11.) :
--  · state:eventlog_archiv_tag_* de 4–5,5 Mo réécrits jusqu'à 2 975 fois
--    (~12 Go écrits), state:eventlog_archiv 6 391 versions × 1,6 Mo,
--    state:eventlog 73 167 versions, state:eventlog_stand 62 136.
--    Les grosses tranches se sont arrêtées le 30.10 (dernière : …_2026-10-30__12,
--    18:57Z) ; depuis read_from["verlauf:kv"] = "aus" (31.10, 23:50Z) des
--    petites tranches sont ENCORE écrites (01.11 16:12Z, 01.11 21:26Z,
--    02.11 17:53Z) et state:eventlog le 03.11 09:27Z — par des CLIENTS
--    (PATCH PostgREST, updated_at du client) : avant la première réponse de
--    app_config, src/data/backendFlag.js modusFuer rend « kv », et
--    src/lib/verlauf.js logEreignis partait au KV entier. Corrigé côté client
--    dans la même branche (perf/eventlog-dateien).
--  · read_from.verlauf = "dual" : la clé KV reste un chemin d'écriture ;
--    l'audit collisions la compte 1re source (378 + 1 930 + 864 traces,
--    9 appareils). verlauf_uebernahme_aus_kv(false) = 82 971 lues,
--    82 846 déjà en table, 125 au KV SEULEMENT (prod ; staging : 44), 0 sans id,
--    0 tranche illisible. Ces 125 manquent à la lecture « tables ».
--  · eventlog_archiv_marken : 5 328 233 insertions / 5 260 270 suppressions
--    pour 67 963 lignes vives — archiv_marken_trg supprime puis réinsère
--    toutes les marques d'une tranche à chaque écriture.
--  · Pour une clé state:eventlog*, sept gardes BEFORE/AFTER sans WHEN sont
--    appelées et rendent NEW dès leur première ligne (preuve en ②).
--
-- WAS :
--  ① archiv_marken_trg INCRÉMENTAL. Même résultat que la reconstruction
--    (archiv_marken_aus(new.value)), écrit en différence :
--      · tranche ALLONGÉE (old = « [a…] », new = « [a…,b…] », le cas de toute
--        écriture d'archive) : seules les marques de la QUEUE sont lues et
--        insérées ; rien n'est supprimé ;
--      · tout autre changement : marques de new.value, on supprime celles qui
--        n'y sont plus, on insère celles qui manquent (on conflict do nothing).
--    Jamais bloquant, comme avant (erreur → '' et '*', la clé reste candidate).
--  ② WHEN (la clé n'est pas du journal) sur sept déclencheurs dont la fonction
--    ne juge QUE d'autres clés — seulement si leur définition est celle relevée
--    le 03.11 (sinon : NOTICE, rien ne change). PREUVE : app_state_grundschluessel
--    (k) = k sans « demo: » ; pour k ~~ 'state:eventlog%' ou
--    'demo:state:eventlog%', gk(k) commence par 'state:eventlog', donc diffère de
--    'app:stammdaten', 'state:sonstige_antraege', 'state:ist', 'state:material'.
--    Les fonctions (aucune initialisation à effet dans DECLARE) :
--      app_state_override_uebernehmen  1re ligne : gk <> 'app:stammdaten' → new
--      app_state_schreibrechte_garde   1re ligne : gk <> 'app:stammdaten' → new
--      app_state_dokumentregel_wache   1re ligne : key <> 'app:stammdaten' → new
--      app_state_ma_tausch_garde       1re ligne : gk <> 'state:sonstige_antraege' → new
--      app_state_ist_pruefung_garde    1re ligne : gk <> 'state:ist' → new
--      app_state_vorschuss_garde       l.1 claims → new ; l.2 gk <> sonstige_antraege → new
--      app_state_material_code_garde   1re ligne : gk <> 'state:material' → new
--    Elles ne jugent donc RIEN pour le journal ; le WHEN ne retire aucun refus.
--    NE SONT PAS TOUCHÉES (elles jugent ou peuvent juger le journal) :
--    trg_15_app_state_ma_eigene (session Mitarbeiter, toutes clés),
--    trg_16_app_state_teilrecht, trg_17_app_state_feldprojektion,
--    trg_19_app_state_listen_wache, trg_93_app_state_listen_papierkorb
--    (registres), c15_e18/e21, lohnklaerung (INSERT OR DELETE : un WHEN sur NEW
--    n'y est pas posable), ni signal, kv_*, realtime, notifications, quittung,
--    eventlog_stand (autres lots).
--  ③ La reprise des 125 entrées du KV dans event_log
--    (verlauf_uebernahme_aus_kv(true), 20261026200700 : même clé
--    d'idempotence 'verlauf:<id>', rejouable sans doublon), PUIS
--  ③ et ④ ne courent que si read_from.verlauf vaut "dual" (Prod et Staging au
--    03.11) ; un monde en 'kv' n'est pas basculé d'ici.
--  ④ read_from.verlauf = "tables" — SEULEMENT si la reprise a tout lu
--    (0 tranche illisible, 0 entrée sans id) ; sinon NOTICE, le drapeau reste.
--    En 'tables' : le client écrit par verlauf_anhaengen seul (src/lib/verlauf.js,
--    KV seulement si la porte MANQUE), lit la table seule ; le serveur ne tire
--    plus de copie KV (eventlog_schreib_zeile_an exige verlauf = 'dual') ;
--    trg_39_eventlog_stand_* ne se déclenche plus (aucune tranche vive écrite).
--    verlauf:kv reste "aus" (inchangé).
--
-- Rechte : aucune policy, aucun GRANT, aucune ligne de role_permissions.
-- Données : RIEN n'est supprimé ni réécrit au KV ; event_log reçoit au plus les
-- entrées absentes (append-only) ; app_config.read_from reçoit une valeur.
-- REJOUABLE : create or replace ; ② compare la définition avant de poser ;
-- ③ idempotent ; rejouée en 'tables', ③ ④ ne font rien.
-- ROLLBACK :
--   ④ update public.app_config set value = jsonb_set(value, '{verlauf}', '"dual"')
--        where key = 'read_from';     -- le client relit la carte en 5 min
--   ③ (les lignes reprises restent : append-only, elles ne gênent rien)
--   ② pour chacun des sept : drop trigger … ; create trigger … (définition
--      d'origine, citée dans v_def ci-dessous, colonne « vorher »)
--   ① archiv_marken_trg de 20261029150000 wieder einspielen
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.archiv_marken_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_lo  integer;
  v_m   text[];
begin
  if tg_op = 'DELETE' then
    delete from public.eventlog_archiv_marken where quelle = old.key;
    return null;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return null;
  end if;
  begin
    -- La tranche ALLONGÉE : old « [x,…] » est le début de new « [x,…,y,…] ».
    -- Après un élément complet d'un tableau JSON valide vient « , » ou « ] » :
    -- si new porte « , » là où old fermait, new = les éléments de old + la queue.
    -- Les marques déjà posées pour old restent justes ; seule la queue se lit.
    if tg_op = 'UPDATE' and old.value is not null and new.value is not null then
      v_lo := length(old.value);
      if v_lo > 2 and right(old.value, 1) = ']' and length(new.value) > v_lo
         and substr(new.value, v_lo, 1) = ','
         and left(new.value, v_lo - 1) = left(old.value, v_lo - 1)
         and exists (select 1 from public.eventlog_archiv_marken x where x.quelle = new.key and x.marke = '')
         and not exists (select 1 from public.eventlog_archiv_marken x where x.quelle = new.key and x.marke = '*') then
        v_m := public.archiv_marken_aus('[' || substr(new.value, v_lo + 1));
        if not ('*' = any (v_m)) then
          insert into public.eventlog_archiv_marken (quelle, marke)
          select new.key, m from unnest(v_m) m
          on conflict do nothing;
          return null;
        end if;
      end if;
    end if;
    -- Tout autre cas : la différence avec l'ensemble reconstruit.
    v_m := public.archiv_marken_aus(new.value);
    delete from public.eventlog_archiv_marken
     where quelle = new.key and not (marke = any (v_m));
    insert into public.eventlog_archiv_marken (quelle, marke)
    select new.key, m from unnest(v_m) m
    on conflict do nothing;
  exception when others then
    -- jamais d'écriture du KV refusée pour l'index : la clé reste candidate
    insert into public.eventlog_archiv_marken (quelle, marke) values (new.key, ''), (new.key, '*')
    on conflict do nothing;
  end;
  return null;
end;
$$;
revoke all on function public.archiv_marken_trg() from public, anon, authenticated;
comment on function public.archiv_marken_trg() is
  'perf 03.11.2026 : index des marques de l''archive du Verlauf tenu en DIFFÉRENCE (queue seule pour une tranche allongée) ; même ensemble que archiv_marken_aus(new.value).';

-- ② ---------------------------------------------------------------------------
do $$
declare
  v_def  record;
  v_ist  text;
  v_when constant text := $w$WHEN (((new.key !~~ 'state:eventlog%'::text) AND (new.key !~~ 'demo:state:eventlog%'::text)))$w$;
begin
  for v_def in
    select * from (values
      ('app_state_override_trg',            'AFTER INSERT OR UPDATE',  'app_state_override_uebernehmen'),
      ('app_state_schreibrechte_garde_trg', 'BEFORE INSERT OR UPDATE', 'app_state_schreibrechte_garde'),
      ('trg_10_dokumentregel_wache',        'BEFORE INSERT OR UPDATE', 'app_state_dokumentregel_wache'),
      ('trg_15_app_state_ma_tausch',        'BEFORE INSERT OR UPDATE', 'app_state_ma_tausch_garde'),
      ('trg_15z_app_state_ist_pruefung',    'BEFORE INSERT OR UPDATE', 'app_state_ist_pruefung_garde'),
      ('trg_17_app_state_vorschuss',        'BEFORE INSERT OR UPDATE', 'app_state_vorschuss_garde'),
      ('trg_18_app_state_material_code',    'BEFORE INSERT OR UPDATE', 'app_state_material_code_garde')
    ) t(name, wann, fn)
  loop
    select pg_get_triggerdef(t.oid) into v_ist
      from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and t.tgname = v_def.name;
    -- vorher (03.11.2026, Prod = Staging) :
    if v_ist = format('CREATE TRIGGER %s %s ON public.app_state FOR EACH ROW EXECUTE FUNCTION %s()', v_def.name, v_def.wann, v_def.fn) then
      execute format('drop trigger %I on public.app_state', v_def.name);
      execute format('create trigger %I %s on public.app_state for each row %s execute function public.%I()',
                     v_def.name, v_def.wann, v_when, v_def.fn);
    elsif v_ist is not null and position('state:eventlog' in v_ist) > 0 then
      null;   -- déjà posé (rejeu)
    else
      raise notice 'perf_eventlog_archiv ② : % non modifié (définition inattendue : %)', v_def.name, coalesce(v_ist, 'absent');
    end if;
  end loop;
end;
$$;

-- ③ ④ ---------------------------------------------------------------------------
do $$
declare
  r jsonb;
begin
  -- La bascule part de l'état de Prod et de Staging au 03.11 (dual) ; un monde
  -- en 'kv' (ou déjà en 'tables') n'est pas basculé d'ici.
  if coalesce((select c.value ->> 'verlauf' from public.app_config c where c.key = 'read_from'), '') <> 'dual' then
    raise notice 'perf_eventlog_archiv ③ ④ : read_from.verlauf n''est pas « dual » — rien à basculer';
    return;
  end if;
  if to_regprocedure('public.verlauf_uebernahme_aus_kv(boolean)') is null
     or to_regprocedure('public.verlauf_anhaengen(jsonb)') is null then
    raise notice 'perf_eventlog_archiv ③ : porte du journal absente — read_from.verlauf inchangé';
    return;
  end if;
  r := public.verlauf_uebernahme_aus_kv(true);
  raise notice 'perf_eventlog_archiv ③ : reprise %', r;
  if coalesce((r ->> 'unlesbare_zeilen')::int, 1) <> 0 or coalesce((r ->> 'ohne_id')::int, 1) <> 0 then
    raise notice 'perf_eventlog_archiv ④ : reprise incomplète — read_from.verlauf inchangé';
    return;
  end if;
  update public.app_config
     set value = jsonb_set(coalesce(value, '{}'::jsonb), '{verlauf}', '"tables"'::jsonb)
   where key = 'read_from'
     and value ->> 'verlauf' = 'dual';
end;
$$;
