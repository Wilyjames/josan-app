-- =============================================================================
-- 20261113433710 · A19 (A.mig, 14.11.2026, train 42) — FIL ARCHIVÉ ET MESSAGE RETIRÉ : VERROU AUSSI AU SERVEUR
-- (aujourd'hui seulement à l'écran). SOUS AUS.
-- =============================================================================
-- CONSTAT :
--   ① Le fil d'une Schicht / Baustelle passée est « archiviert » à l'écran (logic.js konvArchiviert, nachtGnade :
--     J + 1 < aujourd'hui ; repository.js fassadeSenden refuse l'envoi). Au serveur, rien : T11 (418440,
--     trg_15c_chat_nach_abschluss) ne juge que sous read_from["chat:nach_abschluss"] = "ein", et seulement après J + N.
--     Interrupteur T11 AUS (aujourd'hui), un appel direct ajoute un message dans un fil archivé.
--   ② Un message retiré (zurueckgezogen: true, texte vidé) ne se corrige plus à l'écran (logic.js darfBearbeiten,
--     motif « zurueckgezogen »). Au serveur, la règle MA de chat:konv:* (035900) juge l'auteur, pas la marque :
--     l'auteur peut remettre un texte, une pièce jointe, ou retirer la marque.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun déclencheur neuf) :
--   ⓐ public.chat_archiv_verrou_pruefen(text, text, text, jsonb) — fonction NEUVE, exécutable par PERSONNE
--     (appelée depuis le déclencheur T11). Pour une session Mitarbeiter (app_state_ma_sitzung) seulement :
--       • message retiré : si un message marqué zurueckgezogen = true dans l'ancienne valeur (messages ou archiv)
--         revient avec la marque ôtée, ou un autre text / dateiId / dateiName / zurueckgezogenAm → 42501.
--         Quittances (gelesenVon), réactions et autres champs : non jugés.
--       • fil archivé : J lu dans l'id comme konvArchiviert / T11 ; si aujourd'hui (Europe/Berlin) > J + 1
--         et que l'écriture AJOUTE un message (id absent de messages et archiv) → 42501. Si T11 est « ein »,
--         ce point ne juge pas (T11 laisse écrire jusqu'à J + N, comme l'écran : nachAbschlussOffen).
--         Id non daté : rien.
--   ⓑ une GREFFE de public.chat_nach_abschluss_garde() (corps T11 418440) : en tête, AVANT la sortie AUS de T11,
--     l'appel de ⓐ si read_from["chat:archiv_verrou"] = "an". Motif d'ancrage unique sinon exception ; fonction
--     absente → NOTICE et rien ; marqueur « 433710 A19 » (rejeu : rien).
--   La Disposition n'est pas jugée (déplacements de fils, Leitstand), comme T11.
-- INTERRUPTEUR : app_config.read_from["chat:archiv_verrou"] = "an". Clé absente (aujourd'hui) : la greffe ne fait rien,
--   la garde T11 continue octet pour octet comme avant. AN ferme un droit (écrire dans un fil passé) : AUS d'abord.
-- ALLUMAGE (train 43) : staging d'abord.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'chat:archiv_verrou' where key = 'read_from';
--   complet : rejouer 20261112418440_t11_chat_nach_abschluss.sql (corps sans greffe), puis
--   drop function if exists public.chat_archiv_verrou_pruefen(text, text, text, jsonb);
-- BANC : src/__tests__/t42-sql/a19-chat-archiv-verrou-pglite.test.js.
-- =============================================================================

create or replace function public.chat_archiv_verrou_pruefen(p_key text, p_neu text, p_alt text, p_rf jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_neu   jsonb;
  v_alt   jsonb;
  v_id    text;
  v_basis text;
  v_slug  text;
  v_t     int;
  v_m     text[];
  v_mo    date;
  v_j     date;
begin
  if not public.app_state_ma_sitzung() then return; end if;
  v_neu := public.app_state_ma_json(p_neu);
  v_alt := public.app_state_ma_json(p_alt);
  -- ① message retiré : la marque et le contenu restent
  if exists (
    with alt as (
      select e from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'messages') = 'array' then v_alt -> 'messages' else '[]'::jsonb end) x(e)
      union all
      select e from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'archiv') = 'array' then v_alt -> 'archiv' else '[]'::jsonb end) x(e)
    ), neu as (
      select e from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'messages') = 'array' then v_neu -> 'messages' else '[]'::jsonb end) x(e)
      union all
      select e from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'archiv') = 'array' then v_neu -> 'archiv' else '[]'::jsonb end) x(e)
    )
    select 1 from alt a join neu b on jsonb_typeof(a.e) = 'object' and jsonb_typeof(b.e) = 'object' and a.e ->> 'id' = b.e ->> 'id'
     where a.e ->> 'zurueckgezogen' = 'true'
       and (coalesce(b.e ->> 'zurueckgezogen', '') <> 'true'
            or b.e -> 'text' is distinct from a.e -> 'text'
            or b.e -> 'dateiId' is distinct from a.e -> 'dateiId'
            or b.e -> 'dateiName' is distinct from a.e -> 'dateiName'
            or b.e -> 'zurueckgezogenAm' is distinct from a.e -> 'zurueckgezogenAm')) then
    raise exception 'Nachricht zurückgezogen — nicht mehr änderbar' using errcode = '42501';
  end if;
  -- ② fil archivé (T11 « ein » : T11 juge, pas ici)
  if coalesce(p_rf ->> 'chat:nach_abschluss', '') = 'ein' then return; end if;
  v_id := regexp_replace(p_key, '^(demo:)?chat:konv:', '');
  if v_id = p_key then return; end if;
  v_basis := coalesce(substring(v_id from '^d_([bs]_[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{2}_b[0-9]+(?:_t[0-9]+)?)_.+$'), v_id);
  v_m := regexp_match(v_basis, '^s_([0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{2})_b[0-9]+_t([0-9]+)$');
  if v_m is not null then
    v_slug := v_m[1]; v_t := v_m[2]::int;
  else
    v_slug := substring(v_basis from '^b_([0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{2})_b[0-9]+$'); v_t := 6;
  end if;
  if v_slug is null then return; end if;
  v_m := string_to_array(v_slug, '-');
  begin
    v_mo := make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end,
                      v_m[2]::int, v_m[1]::int);
  exception when others then return;
  end;
  v_j := v_mo + v_t;
  if (now() at time zone 'Europe/Berlin')::date <= v_j + 1 then return; end if;   -- nachtGnade : le lendemain écrit encore
  if exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'messages') = 'array' then v_neu -> 'messages' else '[]'::jsonb end) b(e)
     where jsonb_typeof(b.e) = 'object'
       and not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'messages') = 'array' then v_alt -> 'messages' else '[]'::jsonb end) a(e)
          where a.e ->> 'id' = b.e ->> 'id')
       and not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'archiv') = 'array' then v_alt -> 'archiv' else '[]'::jsonb end) a(e)
          where a.e ->> 'id' = b.e ->> 'id')) then
    raise exception 'Der Chat ist archiviert (nur lesen) seit %', (v_j + 2) using errcode = '42501';
  end if;
end $function$;

revoke all on function public.chat_archiv_verrou_pruefen(text, text, text, jsonb) from public, anon, authenticated;
comment on function public.chat_archiv_verrou_pruefen(text, text, text, jsonb) is
  'A19 (14.11.2026) : read_from["chat:archiv_verrou"] = "an" — Mitarbeiter : kein neuer Eintrag in einem archivierten Faden (J + 1 vorbei, T11 aus), keine Änderung einer zurückgezogenen Nachricht. Aufgerufen von chat_nach_abschluss_garde.';

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.chat_nach_abschluss_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$  if coalesce(v_rf ->> 'chat:nach_abschluss', '') <> 'ein' then return new; end if;$a$;
  v_neu text := $n$  -- 433710 A19 (14.11.2026) : fil archivé / message retiré, verrou serveur sous read_from["chat:archiv_verrou"] = "an"
  if coalesce(v_rf ->> 'chat:archiv_verrou', '') = 'an' then
    perform public.chat_archiv_verrou_pruefen(new.key, new.value, case when tg_op = 'UPDATE' then old.value end, v_rf);
  end if;
$n$;
  v_n int;
begin
  if v_def is null then raise notice '433710 : chat_nach_abschluss_garde absente — rien'; return; end if;
  if position('433710 A19' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '433710 : motif d''ancrage trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu || v_alt);
end
$do$;
revoke all on function public.chat_nach_abschluss_garde() from public, anon, authenticated;
