-- =============================================================================
-- 06.11.2026 · HOTFIX SCHICHT (ordre de Wilfrid) — LE SERVEUR NE CONFIRME PLUS
-- UNE SCHICHT QUE LE MITARBEITER NE VOIT PAS.
-- =============================================================================
-- ORDRE (06.11.2026) : « Un Mitarbeiter ne voit SA planification (et une Schicht
--  ajoutée) QUE lorsque l'Einsatzleiter clique Plan senden. Aucune exception. » ;
--  « ils peuvent même bestätigen des Schichten DU PASSÉ. Ça ne doit pas être le
--  cas. » Le client (coord/hotfix-schicht, planSenden.js `schichtFreigegeben`,
--  `zelleSichtbar`) ne montre et ne propose plus que les Schichten ENVOYÉES.
--
-- LE RESTE MESURÉ : « Wochenplan bestätigen » écrit le KV ET, en écriture double
--  (bestaetigung/repository.js `dualSchreiben`), appelle woche_bestaetigen.
--  Cette RPC (20260717100001) confirmait TOUTES les Zuweisungen offen/pendeln
--  du MA dans la semaine ISO — y compris celles d'une semaine jamais envoyée et
--  une Schicht ajoutée après l'envoi : la table relationnelle aurait dit
--  « bestätigt » là où l'homme n'a rien vu. (Mesure prod 05.11, audit E3 :
--  zuweisungen = 0 ligne — le défaut est latent, il se refermera avant d'agir.)
--
-- LA RÈGLE, la MÊME qu'au client (`schichtFreigegeben && zelleSichtbar`) :
--  une Schicht (source_key `plan:<tag>:b<bi>:t<d>`) est confirmable par le MA
--  SSI
--   ① son plan lui a été envoyé : une clé `<tag>_<nom>` dans state:wa (KV) OU
--     une ligne wochenplan_versand (woche_tag = tag, par mitarbeiter_id ou par
--     name_schluessel) — `<nom>` = namensSchluessel(nom de la fiche) :
--     espaces réduits, bornes ôtées, minuscules ;
--   ② ET la Schicht n'est pas datée APRÈS cet envoi (`stand.am`, index 16 du
--     jour dans plan:week:<tag>, Wortlaut 410 ①) — sauf pour un jour déjà
--     passé à Berlin (une correction après coup n'efface pas un jour envoyé).
--  Sans source_key, sans semaine KV ou sans envoi : NON (on ne prouve rien).
--  Les clés « ohne:… » de state:wa (lot ma-erreichbarkeit) ne sont jamais lues :
--  la recherche est exacte, par clé.
--
-- CE QUE POSE CE FICHIER :
--  · public.schicht_bestaetigbar_fuer_ma(source_key, mitarbeiter, heute) — le
--    juge, STABLE, SECURITY DEFINER, interne (aucun EXECUTE pour les rôles
--    clients : seule la RPC l'appelle) ;
--  · public.woche_bestaetigen(int, int, text) — RECRÉÉE À L'IDENTIQUE de
--    20260717100001, avec le seul filtre ② de plus dans sa requête.
-- NON TOUCHÉ : schicht_bestaetigen/_ablehnen/_pendeln, zuweisung_antwort_anwenden,
--  les tables, les policies, les déclencheurs. Aucune donnée écrite, AUCUN DELETE.
-- ORDRE : pose AVANT ou APRÈS le client hotfix, indifféremment (le client ne
--  propose déjà que des Schichten envoyées ; ce fichier ferme la porte serveur).
-- REJOUABLE : create or replace, grants/revokes idempotents.
-- ROLLBACK : rejouer le bloc 4) de 20260717100001 (woche_bestaetigen d'origine),
--  puis `drop function public.schicht_bestaetigbar_fuer_ma(text, uuid, date);`.
-- Banc : src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js
--  (parité JS ↔ SQL sur la même matrice, RPC rouge avant / vert après, ×2).
-- =============================================================================

create or replace function public.schicht_bestaetigbar_fuer_ma(
  p_source_key text, p_mitarbeiter uuid, p_heute date default null)
returns boolean
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  m        text[];
  v_tag    text;
  v_bi     int;
  v_d      int;
  v_nk     text;
  v_week   jsonb;
  v_wa     jsonb;
  v_kv     timestamptz;
  v_tab    timestamptz;
  v_send   timestamptz;
  v_am     timestamptz;
  v_montag date;
  v_heute  date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
begin
  if p_source_key is null or p_mitarbeiter is null then return false; end if;
  m := regexp_match(p_source_key, '^plan:(.+):b([0-9]+):t([0-6])$');
  if m is null then return false; end if;
  v_tag := m[1]; v_bi := m[2]::int; v_d := m[3]::int;

  select lower(regexp_replace(btrim(x.name), '\s+', ' ', 'g')) into v_nk
    from public.mitarbeiter x where x.id = p_mitarbeiter;
  if coalesce(v_nk, '') = '' then return false; end if;

  -- ① l'envoi : state:wa (KV) …
  begin
    select s.value::jsonb into v_wa from public.app_state s where s.key = 'state:wa';
    if jsonb_typeof(v_wa) = 'object' then
      v_kv := nullif(v_wa ->> (v_tag || '_' || v_nk), '')::timestamptz;
    end if;
  exception when others then v_kv := null;   -- une valeur illisible ne prouve rien
  end;
  -- … ou sa table (miroir kv_spiegel « wa »)
  select max(w.gesendet_am) into v_tab
    from public.wochenplan_versand w
   where w.woche_tag = v_tag
     and (w.mitarbeiter_id = p_mitarbeiter or w.name_schluessel = v_nk);
  v_send := greatest(v_kv, v_tab);
  if v_send is null then return false; end if;

  -- ② la Schicht n'est pas datée après l'envoi (jour passé excepté)
  begin
    select s.value::jsonb into v_week from public.app_state s where s.key = 'plan:week:' || v_tag;
  exception when others then return false;
  end;
  if v_week is null or jsonb_typeof(v_week -> 'blocks') <> 'array'
     or jsonb_typeof(v_week -> 'blocks' -> v_bi) <> 'object' then
    return false;
  end if;
  begin
    v_am := nullif(v_week -> 'blocks' -> v_bi -> 'd' -> v_d -> 16 ->> 'am', '')::timestamptz;
  exception when others then v_am := null;
  end;
  if v_am is null then return true; end if;
  begin
    v_montag := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
  exception when others then v_montag := null;
  end;
  if v_montag is not null and v_montag + v_d < v_heute then return true; end if;
  return v_am <= v_send;
end $$;

revoke all on function public.schicht_bestaetigbar_fuer_ma(text, uuid, date) from public, anon, authenticated;
grant execute on function public.schicht_bestaetigbar_fuer_ma(text, uuid, date) to service_role;

-- -----------------------------------------------------------------------------
-- woche_bestaetigen — À L'IDENTIQUE de 20260717100001 §4, plus UNE ligne :
--   and public.schicht_bestaetigbar_fuer_ma(s.source_key, v_ma)
-- -----------------------------------------------------------------------------
create or replace function public.woche_bestaetigen(p_jahr int, p_kw int, p_request_id text default null)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma uuid := public.eigene_mitarbeiter_id();
  r record;
  v_detail jsonb := '[]'::jsonb;
  v_n int := 0;
  v_ev bigint;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;
  if p_kw < 1 or p_kw > 53 then
    raise exception 'Ungültige Kalenderwoche: %', p_kw;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.woche_bestaetigen', null, null,
      jsonb_build_object('jahr', p_jahr, 'kw', p_kw, 'mitarbeiter_id', v_ma, 'request_id', p_request_id),
      'rpc:woche_bestaetigen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'jahr', p_jahr, 'kw', p_kw,
                                'bestaetigt_anzahl', 0, 'schichten', '[]'::jsonb);
    end if;
  else
    perform public.log_event(
      'rpc.woche_bestaetigen', null, null,
      jsonb_build_object('jahr', p_jahr, 'kw', p_kw, 'mitarbeiter_id', v_ma)
    );
  end if;

  for r in
    select z.id as zuweisung_id, z.status as vorher, s.id as schicht_id,
           s.datum, s.version, b.name as baustelle
    from public.zuweisungen z
    join public.schichten s on s.id = z.schicht_id
    join public.baustellen b on b.id = s.baustelle_id
    where z.mitarbeiter_id = v_ma
      and z.status in ('offen', 'pendeln')
      and public.schicht_zaehlt(s.status)
      and extract(isoyear from s.datum)::int = p_jahr
      and extract(week from s.datum)::int = p_kw
      -- 06.11.2026 (hotfix Schicht) : seulement ce que le MA voit — envoyé,
      -- et pas daté après l'envoi. Même règle que le client.
      and public.schicht_bestaetigbar_fuer_ma(s.source_key, v_ma)
    order by s.datum, s.von
    for update of z
  loop
    perform public.zuweisung_antwort_anwenden(r.zuweisung_id, 'bestaetigt', null, 'app', now(), null);
    v_detail := v_detail || jsonb_build_object(
      'zuweisung_id', r.zuweisung_id,
      'schicht_id', r.schicht_id,
      'datum', to_char(r.datum, 'YYYY-MM-DD'),
      'baustelle', r.baustelle,
      'bestaetigte_version', r.version,
      'vorher', r.vorher
    );
    v_n := v_n + 1;
  end loop;

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'jahr', p_jahr, 'kw', p_kw,
    'bestaetigt_anzahl', v_n,
    'schichten', v_detail
  );
end $$;

revoke all on function public.woche_bestaetigen(int, int, text) from public, anon;
grant execute on function public.woche_bestaetigen(int, int, text) to authenticated, service_role;
