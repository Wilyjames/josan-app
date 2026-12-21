-- =============================================================================
-- 20261112418440 (numéro donné par A, travail/NUMEROS.md) · M1.ba-12 · 12.11.2026 — T11 (concept coord/bus-1111 travail/concepts/T11.md, validé par le propriétaire) :
-- LE FIL D'UNE BAUSTELLE TERMINÉE S'ÉCRIT ENCORE N JOURS (30 par défaut), PUIS LECTURE SEULE — AUSSI AU SERVEUR.
-- Interrupteur AUS read_from["chat:nach_abschluss"] = "ein" ; délai read_from["chat:nach_abschluss_tage"].
-- =============================================================================
-- MESURÉ (33b @ed6b4c7ad0) : le chat est en KV (read_from.chat = kv) ; la règle MA de chat:konv:* (20261027035900)
--   juge l'AUTEUR (id:vonId), jamais la date. La lecture seule d'un fil terminé ne vit qu'au client
--   (logic.js konvArchiviert, repository.js fassadeSenden, TeamFil.jsx) : un appel direct écrit dans un fil fermé.
--
-- CE QUE CE FICHIER POSE (rejouable) :
--  ① public.chat_nach_abschluss_garde() — pour une session Mitarbeiter (app_state_ma_sitzung) et l'interrupteur EIN :
--     sur chat:konv:<id> (et demo:), J = le dernier jour lu dans l'id (comme konvArchiviert : jour de la Schicht
--     pour s_…_t<n>, dimanche de la semaine pour b_…, la base pour un fil privé d_…) ; si aujourd'hui (Europe/Berlin)
--     > J + N et que l'écriture AJOUTE un message (id absent de l'ancienne valeur) → 42501. Quittances de lecture,
--     réactions, archive des anciens : non jugées. Id non daté : rien (on ne juge que ce qu'on sait daté).
--     N = read_from["chat:nach_abschluss_tage"] (entier 0…365), sinon 30 — la même lecture que le client.
--  ② trg_15c_chat_nach_abschluss : BEFORE INSERT OR UPDATE sur app_state, clés chat:konv:% et demo:chat:konv:%.
--  ③ la sonde dokumente_wache_probe réalignée (comme 20261108250700).
-- AUS : la fonction rend `new` sans rien lire d'autre que l'interrupteur — le serveur d'aujourd'hui, qui ne juge pas
--   la date. La Disposition n'est pas jugée (déplacements de fils, Leitstand). AUCUN droit changé en AUS, aucune donnée
--   réécrite, aucun DELETE. SECURITY DEFINER, search_path '' ; exécutable par PERSONNE.
-- POURQUOI UN INTERRUPTEUR : EIN, le serveur REFUSE ce qu'il laissait passer (un message dans un fil fermé depuis plus
--   de N jours) ; aucun geste de l'écran ne le faisait (le client refusait déjà), mais un droit se ferme : AUS d'abord.
-- INTERRUPTEUR : app_config.read_from["chat:nach_abschluss"] = "ein". Fiche : docs/schalter/chat-nach-abschluss.md.
-- BANC : src/__tests__/t11-1112/t11-chat-nach-abschluss-pglite.test.js.
-- ROLLBACK (rejouable) :
--   drop trigger if exists trg_15c_chat_nach_abschluss on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();   -- d'abord : la sonde porte une copie du déclencheur
--   drop function if exists public.chat_nach_abschluss_garde();
-- =============================================================================

create or replace function public.chat_nach_abschluss_garde()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_rf    jsonb;
  v_id    text;
  v_basis text;
  v_slug  text;
  v_t     int;
  v_m     text[];
  v_mo    date;
  v_j     date;
  v_n     int;
  v_tage  text;
  v_alt   jsonb;
  v_neu   jsonb;
begin
  select c.value into v_rf from public.app_config c where c.key = 'read_from';
  if coalesce(v_rf ->> 'chat:nach_abschluss', '') <> 'ein' then return new; end if;   -- AUS : aujourd'hui
  if not public.app_state_ma_sitzung() then return new; end if;
  v_id := regexp_replace(new.key, '^(demo:)?chat:konv:', '');
  if v_id = new.key then return new; end if;
  -- l'id, comme konvArchiviert (logic.js) : d_<base>_<partenaires> → <base> ; s_<semaine>_b<n>_t<j> ; b_<semaine>_b<n>
  v_basis := coalesce(substring(v_id from '^d_([bs]_[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{2}_b[0-9]+(?:_t[0-9]+)?)_.+$'), v_id);
  v_m := regexp_match(v_basis, '^s_([0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{2})_b[0-9]+_t([0-9]+)$');
  if v_m is not null then
    v_slug := v_m[1]; v_t := v_m[2]::int;
  else
    v_slug := substring(v_basis from '^b_([0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{1,2}-[0-9]{2})_b[0-9]+$'); v_t := 6;
  end if;
  if v_slug is null then return new; end if;
  v_m := string_to_array(v_slug, '-');
  begin
    v_mo := make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end,
                      v_m[2]::int, v_m[1]::int);
  exception when others then return new;
  end;
  v_j := v_mo + v_t;
  v_tage := coalesce(v_rf ->> 'chat:nach_abschluss_tage', '');
  v_n := case when v_tage ~ '^\s*[0-9]{1,3}\s*$' and btrim(v_tage)::int <= 365 then btrim(v_tage)::int else 30 end;
  if (now() at time zone 'Europe/Berlin')::date <= v_j + v_n then return new; end if;
  v_neu := public.app_state_ma_json(new.value);
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value else null end);
  if exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'messages') = 'array' then v_neu -> 'messages' else '[]'::jsonb end) b(e)
     where jsonb_typeof(b.e) = 'object'
       and not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'messages') = 'array' then v_alt -> 'messages' else '[]'::jsonb end) a(e)
          where a.e ->> 'id' = b.e ->> 'id')
       and not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'archiv') = 'array' then v_alt -> 'archiv' else '[]'::jsonb end) a(e)
          where a.e ->> 'id' = b.e ->> 'id')) then
    raise exception 'Baustelle abgeschlossen — der Chat ist archiviert (nur lesen) seit %', (v_j + v_n + 1)
      using errcode = '42501';
  end if;
  return new;
end $function$;

revoke all on function public.chat_nach_abschluss_garde() from public, anon, authenticated;
comment on function public.chat_nach_abschluss_garde() is
  'T11 (12.11.2026) : read_from["chat:nach_abschluss"] = "ein" — Mitarbeiter : kein neuer Eintrag in chat:konv:<id> nach J + N Tagen (N = read_from["chat:nach_abschluss_tage"], sonst 30). AUS : nichts.';

drop trigger if exists trg_15c_chat_nach_abschluss on public.app_state;
create trigger trg_15c_chat_nach_abschluss
  before insert or update on public.app_state
  for each row
  when (new.key like 'chat:konv:%' or new.key like 'demo:chat:konv:%')
  execute function public.chat_nach_abschluss_garde();

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
